// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract RewardToken is ERC20, Ownable, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    uint256 public immutable CAP;
    uint256 public immutable MINT_CAP;
    
    error ExceedsCap(uint256 requested, uint256 remaining);
    error ExceedsMintCap(uint256 requested, uint256 mintCap);

    constructor() ERC20("RewardToken", "RWT") Ownable(msg.sender) {
        CAP = 1000000000 * 10**decimals(); // 1 billion tokens max
        MINT_CAP = 1000000 * 10**decimals(); // Max 1 million tokens per mint
        _mint(msg.sender, 1000000 * 10**decimals()); // 1 million initial tokens
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    function mint(address to, uint256 amount) public onlyRole(MINTER_ROLE) {
        if (amount > MINT_CAP) revert ExceedsMintCap(amount, MINT_CAP);
        if (totalSupply() + amount > CAP) revert ExceedsCap(amount, CAP - totalSupply());
        _mint(to, amount);
    }

    function grantMinterRole(address account) public onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(MINTER_ROLE, account);
    }

    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}

