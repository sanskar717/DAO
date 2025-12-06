import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const deployGovernanceToken: DeployFunction = async function (
  hre: HardhatRuntimeEnvironment
) {
  const { getNamedAccounts, deployments, ethers } = hre;
  const { deploy, log } = deployments;
  const { deployer } = await getNamedAccounts();

  log("Deploying Governance Token...");
  const governanceToken = await deploy("GovernanceToken", {
    from: deployer,
    args: [],
    log: true,
  });
  log(`Deploy governance Token to address ${governanceToken.address}`);

  await delegate(governanceToken.address, deployer, ethers);
  log("Delegated!");
};

export default deployGovernanceToken;

const delegate = async (
  governanceTokenAddress: string,
  delegatedAccount: string,
  ethers: any
) => {
  const accounts = await ethers.getSigners();
  const governanceToken = await ethers.getContractAt(
    "GovernanceToken",
    governanceTokenAddress,
    accounts[0]
  );
  const tx = await governanceToken.delegate(delegatedAccount);
  await tx.wait(1);
  console.log(
    `Checkpoints: ${await governanceToken.numCheckpoints(delegatedAccount)}`
  );
};
