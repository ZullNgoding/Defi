// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

interface IRewardToken is IERC20 {
    function mint(address to, uint256 amount) external;
    function cap() external view returns (uint256);
    function grantMinterRole(address account) external;
}

contract StakingPool is ReentrancyGuard, Ownable, Pausable {
    struct Pool {
        IERC20 stakingToken;
        uint256 rewardRate;
        uint256 totalStaked;
        uint256 lastUpdateTime;
        uint256 rewardPerTokenStored;
    }

    struct UserInfo {
        uint256 amount;
        uint256 rewardDebt;
        uint256 pendingRewards;
    }

    Pool[] public pools;
    mapping(uint256 => mapping(address => UserInfo)) public userInfo;
    IRewardToken public rewardToken;

    error ZeroAddress();
    error PoolDoesNotExist(uint256 poolId);
    error PoolAlreadyExists();
    error ZeroAmount();
    error InsufficientStakedAmount();
    error NoRewardsToClaim();
    error NoStakedAmount();

    event PoolAdded(uint256 indexed poolId, address indexed stakingToken, uint256 rewardRate);
    event Staked(address indexed user, uint256 indexed poolId, uint256 amount);
    event Withdrawn(address indexed user, uint256 indexed poolId, uint256 amount);
    event RewardClaimed(address indexed user, uint256 indexed poolId, uint256 amount);
    event EmergencyWithdrawn(address indexed user, uint256 indexed poolId, uint256 amount);

    constructor(address _rewardToken) Ownable(msg.sender) {
        if (_rewardToken == address(0)) revert ZeroAddress();
        rewardToken = IRewardToken(_rewardToken);
    }

    // Grant minter role to this contract so it can mint rewards
    // Must be called by owner after deployment
    function grantMinterRole() external onlyOwner {
        rewardToken.grantMinterRole(address(this));
    }

    modifier poolExists(uint256 _poolId) {
        if (_poolId >= pools.length) revert PoolDoesNotExist(_poolId);
        _;
    }

    function addPool(IERC20 _stakingToken, uint256 _rewardRate) external {
        if (address(_stakingToken) == address(0)) revert ZeroAddress();
        if (_rewardRate == 0) revert ZeroAmount();
        
        pools.push(Pool({
            stakingToken: _stakingToken,
            rewardRate: _rewardRate,
            totalStaked: 0,
            lastUpdateTime: block.timestamp,
            rewardPerTokenStored: 0
        }));

        emit PoolAdded(pools.length - 1, address(_stakingToken), _rewardRate);
    }

    function updatePool(uint256 _poolId) internal poolExists(_poolId) {
        Pool storage pool = pools[_poolId];
        if (block.timestamp > pool.lastUpdateTime) {
            if (pool.totalStaked > 0) {
                uint256 timeElapsed = block.timestamp - pool.lastUpdateTime;
                pool.rewardPerTokenStored += (timeElapsed * pool.rewardRate * 1e18) / pool.totalStaked;
            }
            pool.lastUpdateTime = block.timestamp;
        }
    }

    function pendingRewards(uint256 _poolId, address _user) external view poolExists(_poolId) returns (uint256) {
        Pool storage pool = pools[_poolId];
        UserInfo storage user = userInfo[_poolId][_user];
        uint256 rewardPerToken = pool.rewardPerTokenStored;
        
        if (block.timestamp > pool.lastUpdateTime && pool.totalStaked > 0) {
            uint256 timeElapsed = block.timestamp - pool.lastUpdateTime;
            rewardPerToken += (timeElapsed * pool.rewardRate * 1e18) / pool.totalStaked;
        }
        
        return user.pendingRewards + (user.amount * rewardPerToken / 1e18) - user.rewardDebt;
    }

    function stake(uint256 _poolId, uint256 _amount) external nonReentrant whenNotPaused {
        if (_amount == 0) revert ZeroAmount();
        
        Pool storage pool = pools[_poolId];
        if (_poolId >= pools.length) revert PoolDoesNotExist(_poolId);
        
        UserInfo storage user = userInfo[_poolId][msg.sender];

        updatePool(_poolId);

        // Claim pending rewards
        uint256 pending = (user.amount * pool.rewardPerTokenStored / 1e18) - user.rewardDebt;
        if (pending > 0) {
            user.pendingRewards += pending;
        }

        // Update user info
        user.amount += _amount;
        user.rewardDebt = user.amount * pool.rewardPerTokenStored / 1e18;
        pool.totalStaked += _amount;

        // Transfer tokens
        require(pool.stakingToken.transferFrom(msg.sender, address(this), _amount), "Transfer failed");

        emit Staked(msg.sender, _poolId, _amount);
    }

    function withdraw(uint256 _poolId, uint256 _amount) external nonReentrant {
        if (_amount == 0) revert ZeroAmount();
        
        Pool storage pool = pools[_poolId];
        if (_poolId >= pools.length) revert PoolDoesNotExist(_poolId);
        
        UserInfo storage user = userInfo[_poolId][msg.sender];
        if (user.amount < _amount) revert InsufficientStakedAmount();

        updatePool(_poolId);

        // Claim pending rewards
        uint256 pending = (user.amount * pool.rewardPerTokenStored / 1e18) - user.rewardDebt;
        if (pending > 0) {
            user.pendingRewards += pending;
        }

        // Update user info
        user.amount -= _amount;
        user.rewardDebt = user.amount * pool.rewardPerTokenStored / 1e18;
        pool.totalStaked -= _amount;

        // Transfer tokens
        require(pool.stakingToken.transfer(msg.sender, _amount), "Transfer failed");

        emit Withdrawn(msg.sender, _poolId, _amount);
    }

    function claimRewards(uint256 _poolId) external nonReentrant whenNotPaused {
        Pool storage pool = pools[_poolId];
        if (_poolId >= pools.length) revert PoolDoesNotExist(_poolId);
        
        UserInfo storage user = userInfo[_poolId][msg.sender];

        updatePool(_poolId);

        uint256 pending = (user.amount * pool.rewardPerTokenStored / 1e18) - user.rewardDebt + user.pendingRewards;
        if (pending == 0) revert NoRewardsToClaim();

        user.rewardDebt = user.amount * pool.rewardPerTokenStored / 1e18;
        user.pendingRewards = 0;

        // Mint and transfer rewards
        rewardToken.mint(msg.sender, pending);

        emit RewardClaimed(msg.sender, _poolId, pending);
    }

    function emergencyWithdraw(uint256 _poolId) external nonReentrant {
        Pool storage pool = pools[_poolId];
        if (_poolId >= pools.length) revert PoolDoesNotExist(_poolId);
        
        UserInfo storage user = userInfo[_poolId][msg.sender];
        if (user.amount == 0) revert NoStakedAmount();

        uint256 amount = user.amount;
        user.amount = 0;
        user.rewardDebt = 0;
        user.pendingRewards = 0;
        pool.totalStaked -= amount;

        require(pool.stakingToken.transfer(msg.sender, amount), "Transfer failed");

        emit EmergencyWithdrawn(msg.sender, _poolId, amount);
    }

    function getPoolCount() external view returns (uint256) {
        return pools.length;
    }

    function getAPY(uint256 _poolId, address _user) external view poolExists(_poolId) returns (uint256) {
        Pool storage pool = pools[_poolId];
        UserInfo storage user = userInfo[_poolId][_user];
        
        if (user.amount == 0) return 0;
        
        // APY calculation based on user's staked amount
        // Annual reward = rewardRate * 31536000 (seconds in a year)
        // APY = (annualReward / userStaked) * 100
        uint256 annualReward = pool.rewardRate * 31536000;
        return (annualReward * 100) / user.amount;
    }

    // Pause functions - only owner can pause/unpause
    function pause() external onlyOwner whenNotPaused {
        _pause();
    }

    function unpause() external onlyOwner whenPaused {
        _unpause();
    }
}

