const { ethers } = require("hardhat");

// Test token configurations
const TEST_TOKENS = [
  { name: "USD Coin", symbol: "USDC", decimals: 6, address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" },
  { name: "Tether USD", symbol: "USDT", decimals: 6, address: "0xdAC17F958D2ee523a2206206994597C13D831ec7" },
  { name: "Wrapped Ether", symbol: "WETH", decimals: 18, address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2" },
];

async function main() {
  console.log("===========================================");
  console.log("  DeFi Staking Platform Deployment");
  console.log("===========================================\n");

  try {
    // Get signers
    console.log("Getting signers...");
    const signers = await ethers.getSigners();
    const deployer = signers[0];
    console.log(`Deploying with account: ${deployer.address}`);

    // Deploy TestToken contract
    console.log("\n📄 Deploying TestToken contract...");
    const TestToken = await ethers.getContractFactory("TestToken");
    const testToken = await TestToken.deploy("Test Token", "TEST", 18);
    await testToken.deploymentTransaction().wait();
    const testTokenAddress = await testToken.getAddress();
    console.log(`✅ TestToken deployed to: ${testTokenAddress}`);

    // Deploy RewardToken
    console.log("\n📄 Deploying RewardToken...");
    const RewardToken = await ethers.getContractFactory("RewardToken");
    const rewardToken = await RewardToken.deploy();
    await rewardToken.deploymentTransaction().wait();
    const rewardTokenAddress = await rewardToken.getAddress();
    console.log(`✅ RewardToken deployed to: ${rewardTokenAddress}`);

    // Deploy StakingPool
    console.log("\n📄 Deploying StakingPool...");
    const StakingPool = await ethers.getContractFactory("StakingPool");
    const stakingPool = await StakingPool.deploy(rewardTokenAddress);
    await stakingPool.deploymentTransaction().wait();
    const stakingPoolAddress = await stakingPool.getAddress();
    console.log(`✅ StakingPool deployed to: ${stakingPoolAddress}`);

    // Mint test tokens to deployer
    console.log("\n📄 Minting test tokens...");
    const mintAmount = ethers.parseEther("1000000"); // 1 million tokens
    const mintTx = await testToken.mint(deployer.address, mintAmount);
    await mintTx.wait();
    console.log(`✅ Minted ${ethers.formatEther(mintAmount)} TEST tokens to ${deployer.address}`);

    // Add pools for different tokens
    console.log("\n📄 Adding pools to StakingPool...");

    // Pool 1: USDC-like token (with 6 decimals, but we handle it)
    const pool1Tx = await stakingPool.addPool(testTokenAddress, ethers.parseEther("0.001"));
    await pool1Tx.wait();
    console.log(`✅ Pool 1 added: TEST token with reward rate 0.001/sec`);

    // Add more test token pools (using the same test token with different reward rates)
    const pool2Tx = await stakingPool.addPool(testTokenAddress, ethers.parseEther("0.002"));
    await pool2Tx.wait();
    console.log(`✅ Pool 2 added: TEST token with reward rate 0.002/sec`);

    const pool3Tx = await stakingPool.addPool(testTokenAddress, ethers.parseEther("0.005"));
    await pool3Tx.wait();
    console.log(`✅ Pool 3 added: TEST token with reward rate 0.005/sec`);

    // Grant minter role
    console.log("\n📄 Granting minter role to StakingPool...");
    const grantMinterTx = await rewardToken.grantMinterRole(stakingPoolAddress);
    await grantMinterTx.wait();
    console.log("✅ Minter role granted");

    // Print configuration
    console.log("\n===========================================");
    console.log("  Configuration");
    console.log("===========================================");
    console.log(`TEST_TOKEN_ADDRESS="${testTokenAddress}"`);
    console.log(`REWARD_TOKEN_ADDRESS="${rewardTokenAddress}"`);
    console.log(`STAKING_POOL_ADDRESS="${stakingPoolAddress}"`);
    console.log("===========================================\n");

    console.log("🎉 Deployment completed successfully!");
    console.log("\n📋 Pool Details:");
    console.log("- Pool 0: TEST (0.001/sec reward rate)");
    console.log("- Pool 1: TEST (0.002/sec reward rate)");
    console.log("- Pool 2: TEST (0.005/sec reward rate)");
  } catch (error) {
    console.error("Error details:", error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
