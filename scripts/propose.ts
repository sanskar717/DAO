import {
  NEW_STORE_VALUE,
  FUNC,
  PROPOSAL_DESCRIPTION,
  developmentChains,
  VOTING_DELAY,
  proposalsFile,
} from "../helper-hardhat-config";
import { ethers, deployments, network } from "hardhat";
import { moveBlocks } from "../utils/move-block";
import * as fs from "fs";

export async function prapose(
  args: any[],
  functionToCall: string,
  proposalDescription: string
) {
  const governorDeployment = await deployments.get("GovernorContract");
  const boxDeployment = await deployments.get("Box");

  const governor = await ethers.getContractAt(
    "GovernorContract",
    governorDeployment.address
  );
  const box = await ethers.getContractAt("Box", boxDeployment.address);
  const encodedFunctionCall = box.interface.encodeFunctionData(
    functionToCall as any,
    args as any
  );
  console.log(`Proposing ${functionToCall} on ${box.address} with ${args}`);
  console.log(`Proposal Description: \n ${proposalDescription}`);
  const proposeTx = await governor.propose(
    [box.address],
    [0],
    [encodedFunctionCall],
    proposalDescription
  );
  const proposeReceipt = await proposeTx.wait(1);

  if (developmentChains.includes(network.name)) {
    await moveBlocks(VOTING_DELAY + 1);
  }
  
  const proposalId = proposeReceipt.events[0].args.proposalId;
  console.log(`Proposal ID: ${proposalId}`);

  let proposals: any = {};
  try {
    proposals = JSON.parse(fs.readFileSync(proposalsFile, "utf8"));
  } catch (error) {
    console.log("Proposals file doesn't exist, creating new one");
  }

  const chainId = network.config.chainId!.toString();
  if (!proposals[chainId]) {
    proposals[chainId] = [];
  }
  
  proposals[chainId].push(proposalId.toString());
  fs.writeFileSync(proposalsFile, JSON.stringify(proposals, null, 2));
  console.log(`Proposal saved to ${proposalsFile}`);
}

prapose([NEW_STORE_VALUE], FUNC, PROPOSAL_DESCRIPTION)
  .then(() => process.exit(0))
  .catch((error) => {
    console.log(error);
    process.exit(1);
  });