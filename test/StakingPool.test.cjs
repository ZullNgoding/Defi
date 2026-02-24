const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("StakingPool", function () {
  let stakingPool, rewardToken, owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy RewardToken
    const RewardToken = await ethers.getContractFactory("RewardToken");
    rewardToken = await RewardToken.deploy();

    // Deploy StakingPool
    const StakingPool = await ethers.getContractFactory("StakingPool");
    stakingPool = await StakingPool.deploy(await rewardToken.getAddress());

    // Grant minter role to staking pool directly from owner (who has DEFAULT_ADMIN_ROLE)
    await rewardToken.grantMinterRole(await stakingPool.getAddress());

    // Add a pool
    await stakingPool.addPool(await rewardToken.getAddress(), ethers.parseEther("0.01"));

    // Transfer some tokens to users
    await rewardToken.transfer(user1.address, ethers.parseEther("1000"));
    await rewardToken.transfer(user2.address, ethers.parseEther("1000"));
  });

  describe("Pool Management", function () {
    it("Should add a new pool", async function () {
      const initialCount = await stakingPool.getPoolCount();
      await stakingPool.addPool(await rewardToken.getAddress(), ethers.parseEther("0.02"));
      const finalCount = await stakingPool.getPoolCount();
      expect(finalCount).to.equal(initialCount + BigInt(1));
    });

    it("Should not allow adding pool with zero address", async function () {
      await expect(
        stakingPool.addPool(ethers.ZeroAddress, ethers.parseEther("0.01"))
      ).to.be.revertedWithCustomError(stakingPool, "ZeroAddress");
    });

    it("Should get correct pool count", async function () {
      const count = await stakingPool.getPoolCount();
      expect(count).to.equal(1);
    });
  });

  describe("Staking", function () {
    it("Should allow users to stake tokens", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      const userInfo = await stakingPool.userInfo(0, user1.address);
      expect(userInfo.amount).to.equal(ethers.parseEther("100"));
    });

    it("Should update total staked amount", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      const pool = await stakingPool.pools(0);
      expect(pool.totalStaked).to.equal(ethers.parseEther("100"));
    });

    it("Should not allow staking zero amount", async function () {
      await expect(
        stakingPool.connect(user1).stake(0, 0)
      ).to.be.revertedWithCustomError(stakingPool, "ZeroAmount");
    });

    it("Should not allow staking to non-existent pool", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      // Contract reverts with panic code when accessing out-of-bounds array
      await expect(
        stakingPool.connect(user1).stake(999, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("Should accumulate rewards after staking", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      // Wait for some time
      await ethers.provider.send("evm_increaseTime", [3600]); // 1 hour
      await ethers.provider.send("evm_mine");

      const pendingRewards = await stakingPool.pendingRewards(0, user1.address);
      expect(pendingRewards).to.be.gt(0);
    });
  });

  describe("Withdrawal", function () {
    beforeEach(async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));
    });

    it("Should allow users to withdraw staked tokens", async function () {
      await stakingPool.connect(user1).withdraw(0, ethers.parseEther("50"));

      const userInfo = await stakingPool.userInfo(0, user1.address);
      expect(userInfo.amount).to.equal(ethers.parseEther("50"));
    });

    it("Should not allow withdrawing more than staked", async function () {
      await expect(
        stakingPool.connect(user1).withdraw(0, ethers.parseEther("200"))
      ).to.be.revertedWithCustomError(stakingPool, "InsufficientStakedAmount");
    });

    it("Should not allow withdrawing zero amount", async function () {
      await expect(
        stakingPool.connect(user1).withdraw(0, 0)
      ).to.be.revertedWithCustomError(stakingPool, "ZeroAmount");
    });

    it("Should update total staked after withdrawal", async function () {
      await stakingPool.connect(user1).withdraw(0, ethers.parseEther("50"));

      const pool = await stakingPool.pools(0);
      expect(pool.totalStaked).to.equal(ethers.parseEther("50"));
    });
  });

  describe("Rewards", function () {
    it("Should calculate pending rewards correctly", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      // Wait for some time
      await ethers.provider.send("evm_increaseTime", [3600]); // 1 hour
      await ethers.provider.send("evm_mine");

      const pendingRewards = await stakingPool.pendingRewards(0, user1.address);
      expect(pendingRewards).to.be.gt(0);
    });

    it("Should calculate APY correctly", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      const apy = await stakingPool.getAPY(0, user1.address);
      // rewardRate = 0.01 tokens/second
      // annualReward = 0.01 * 31536000 = 315360
      // APY = (315360 / 100) * 100 = 315360%
      expect(apy).to.be.gt(0);
    });

    it("Should return 0 APY for user with no staked tokens", async function () {
      const apy = await stakingPool.getAPY(0, user2.address);
      expect(apy).to.equal(0);
    });
  });

  describe("Reward Claiming", function () {
    beforeEach(async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));
    });

    it("Should allow users to claim rewards", async function () {
      // Wait for some time
      await ethers.provider.send("evm_increaseTime", [3600]); // 1 hour
      await ethers.provider.send("evm_mine");

      const initialBalance = await rewardToken.balanceOf(user1.address);
      await stakingPool.connect(user1).claimRewards(0);
      const finalBalance = await rewardToken.balanceOf(user1.address);

      expect(finalBalance).to.be.gt(initialBalance);
    });

    it("Should allow claiming rewards immediately after staking", async function () {
      // Even with 1 second, there are pending rewards because contract calculates them at stake time
      await ethers.provider.send("evm_increaseTime", [1]);
      await ethers.provider.send("evm_mine");
      
      const initialBalance = await rewardToken.balanceOf(user1.address);
      await stakingPool.connect(user1).claimRewards(0);
      const finalBalance = await rewardToken.balanceOf(user1.address);

      expect(finalBalance).to.be.gt(initialBalance);
    });

    it("Should reset pending rewards after claiming", async function () {
      // Wait for some time
      await ethers.provider.send("evm_increaseTime", [3600]); // 1 hour
      await ethers.provider.send("evm_mine");

      await stakingPool.connect(user1).claimRewards(0);

      const userInfo = await stakingPool.userInfo(0, user1.address);
      expect(userInfo.pendingRewards).to.equal(0);
    });
  });

  describe("Emergency Withdrawal", function () {
    it("Should allow emergency withdrawal", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      await stakingPool.connect(user1).emergencyWithdraw(0);

      const userInfo = await stakingPool.userInfo(0, user1.address);
      expect(userInfo.amount).to.equal(0);
    });

    it("Should not allow emergency withdrawal with no staked amount", async function () {
      await expect(
        stakingPool.connect(user1).emergencyWithdraw(0)
      ).to.be.revertedWithCustomError(stakingPool, "NoStakedAmount");
    });

    it("Should reset all user info on emergency withdrawal", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      // Wait for some time to accumulate rewards
      await ethers.provider.send("evm_increaseTime", [3600]);
      await ethers.provider.send("evm_mine");

      await stakingPool.connect(user1).emergencyWithdraw(0);

      const userInfo = await stakingPool.userInfo(0, user1.address);
      expect(userInfo.amount).to.equal(0);
      expect(userInfo.rewardDebt).to.equal(0);
      expect(userInfo.pendingRewards).to.equal(0);
    });
  });

  describe("Pausable", function () {
    it("Should allow owner to pause", async function () {
      await stakingPool.pause();
      expect(await stakingPool.paused()).to.be.true;
    });

    it("Should allow owner to unpause", async function () {
      await stakingPool.pause();
      await stakingPool.unpause();
      expect(await stakingPool.paused()).to.be.false;
    });

    it("Should not allow staking when paused", async function () {
      await stakingPool.pause();
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      
      await expect(
        stakingPool.connect(user1).stake(0, ethers.parseEther("100"))
      ).to.be.revertedWithCustomError(stakingPool, "EnforcedPause");
    });

    it("Should allow withdrawal when paused", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));
      
      await stakingPool.pause();
      
      // Withdrawal should still work
      await stakingPool.connect(user1).withdraw(0, ethers.parseEther("50"));
      
      const userInfo = await stakingPool.userInfo(0, user1.address);
      expect(userInfo.amount).to.equal(ethers.parseEther("50"));
    });

    it("Should not allow non-owner to pause", async function () {
      await expect(
        stakingPool.connect(user1).pause()
      ).to.be.revertedWithCustomError(stakingPool, "OwnableUnauthorizedAccount");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple users staking", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("100"));
      await rewardToken.connect(user2).approve(await stakingPool.getAddress(), ethers.parseEther("50"));

      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));
      await stakingPool.connect(user2).stake(0, ethers.parseEther("50"));

      const pool = await stakingPool.pools(0);
      expect(pool.totalStaked).to.equal(ethers.parseEther("150"));
    });

    it("Should handle stake, claim, and withdraw sequence", async function () {
      await rewardToken.connect(user1).approve(await stakingPool.getAddress(), ethers.parseEther("200"));
      await stakingPool.connect(user1).stake(0, ethers.parseEther("100"));

      // Wait and claim
      await ethers.provider.send("evm_increaseTime", [3600]);
      await ethers.provider.send("evm_mine");
      await stakingPool.connect(user1).claimRewards(0);

      // Stake more (allowance already approved above)
      await stakingPool.connect(user1).stake(0, ethers.parseEther("50"));

      // Withdraw all
      await stakingPool.connect(user1).withdraw(0, ethers.parseEther("150"));

      const userInfo = await stakingPool.userInfo(0, user1.address);
      expect(userInfo.amount).to.equal(0);
    });
  });
});

