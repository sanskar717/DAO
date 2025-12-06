import * as fs from "fs";
import {
  developmentChains,
  proposalsFile,
  VOTING_PERIOD,
  VOTING_DELAY,
} from "../helper-hardhat-config";
import { ethers, network, deployments } from "hardhat";
import { moveBlocks } from "../utils/move-block";

const index = 0;

async function main(proposalIndex: number) {
  const proposals = JSON.parse(fs.readFileSync(proposalsFile, "utf8"));
  const chainId = network.config.chainId!.toString();

  if (!proposals[chainId] || proposals[chainId].length === 0) {
    console.log("No proposals found! Run propose.ts first");
    return;
  }

  const proposalId = proposals[chainId][proposalIndex];
  console.log(`Voting on proposal ${proposalId}`);

  const governorDeployment = await deployments.get("GovernorContract");
  const governor = await ethers.getContractAt(
    "GovernorContract",
    governorDeployment.address
  );

  let proposalState = await governor.state(proposalId);
  console.log(`Current Proposal State: ${proposalState}`);

  if (proposalState === 0 && developmentChains.includes(network.name)) {
    console.log("Moving blocks to activate voting...");
    await moveBlocks(VOTING_DELAY + 1);
    proposalState = await governor.state(proposalId);
    console.log(`New Proposal State: ${proposalState}`);
  }

  const voteWay = 1; 
  const reason = "I like a do da cha cha";

  console.log("Casting vote...");
  const voteTxResponse = await governor.castVoteWithReason(
    proposalId,
    voteWay,
    reason
  );
  await voteTxResponse.wait(1);
  console.log("Voted!");

  if (developmentChains.includes(network.name)) {
    await moveBlocks(VOTING_PERIOD + 1);
  }
  console.log("Voted! Ready to execute~");
}

main(index)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
