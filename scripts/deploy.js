const hre = require("hardhat");

async function main() {

  const FirmwareRegistry = await hre.ethers.getContractFactory("FirmwareRegistry");

  const registry = await FirmwareRegistry.deploy({
    gasLimit: 3000000
  });

  await registry.waitForDeployment();

  console.log("FirmwareRegistry deployed to:", await registry.getAddress());

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});