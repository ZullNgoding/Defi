const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deployer:', deployer.address);
  
  const RewardToken = await hre.ethers.getContractFactory("RewardToken");
  const rewardToken = await RewardToken.deploy();
  await rewardToken.deploymentTransaction().wait();
  const rewardTokenAddress = await rewardToken.getAddress();
  console.log('RewardToken:', rewardTokenAddress);
  
  const StakingPool = await hre.ethers.getContractFactory("StakingPool");
  const stakingPool = await StakingPool.deploy(rewardTokenAddress);
  await stakingPool.deploymentTransaction().wait();
  const stakingPoolAddress = await stakingPool.getAddress();
  console.log('StakingPool:', stakingPoolAddress);
  
  const rewardRate = hre.ethers.parseEther("0.01");
  const tx = await stakingPool.addPool(rewardTokenAddress, rewardRate);
  await tx.wait();
  
  await rewardToken.grantMinterRole(stakingPoolAddress);
  
  console.log('DONE');
}

main().catch(console.error);

