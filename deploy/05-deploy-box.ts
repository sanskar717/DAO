import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { ethers } from "hardhat";

const deployBox: DeployFunction = async function (
  hre: HardhatRuntimeEnvironment
) {
  const { getNamedAccounts, deployments } = hre;
  const { deploy, log, get } = deployments;
  const { deployer } = await getNamedAccounts();

  log("Deploying Box...");
  const box = await deploy("Box", {
    from: deployer,
    args: [],
    log: true,
  });

  const timeLockDeployment = await get("TimeLock");
  const timeLock = await ethers.getContractAt(
    "TimeLock",
    timeLockDeployment.address
  );

  const boxContract = await ethers.getContractAt("Box", box.address);

  log("Transferring ownership of Box to TimeLock...");
  const transferOwnerTx = await boxContract.transferOwnership(timeLock.address);
  await transferOwnerTx.wait(1);

  log(`Box ownership transferred to TimeLock at ${timeLock.address}`);
  log("YOU DONE IT!");
};

export default deployBox;
