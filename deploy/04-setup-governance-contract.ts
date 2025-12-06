import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { ethers } from "hardhat";

const setupContract: DeployFunction = async function (
  hre: HardhatRuntimeEnvironment
) {
  const { getNamedAccounts, deployments } = hre;
  const { log, get } = deployments;
  const { deployer } = await getNamedAccounts();

  const timeLockDeployment = await get("TimeLock");
  const governorDeployment = await get("GovernorContract");

  const timeLock = await ethers.getContractAt(
    "TimeLock",
    timeLockDeployment.address
  );
  const governor = await ethers.getContractAt(
    "GovernorContract",
    governorDeployment.address
  );

  log("Setting up roles...");

  const proposerRole = await timeLock.PROPOSER_ROLE();
  const executorRole = await timeLock.EXECUTOR_ROLE();
  const adminRole = await timeLock.TIMELOCK_ADMIN_ROLE();

  log("Granting proposer role to governor...");
  const proposerTx = await timeLock.grantRole(proposerRole, governor.address);
  await proposerTx.wait(1);

  log("Granting executor role to everyone (ADDRESS_ZERO)...");
  const executorTx = await timeLock.grantRole(
    executorRole,
    ethers.constants.AddressZero
  );
  await executorTx.wait(1);

  log("Revoking admin role from deployer...");
  const revokeTx = await timeLock.revokeRole(adminRole, deployer);
  await revokeTx.wait(1);

  log("Roles setup complete!");
};

export default setupContract;