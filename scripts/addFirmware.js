const hre = require("hardhat");

async function main() {

  const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  const FirmwareRegistry = await hre.ethers.getContractFactory("FirmwareRegistry");

  const registry = await FirmwareRegistry.attach(contractAddress);

  const tx = await registry.addFirmware(
    "v1.0",
    "6931b7a9c8b6ae8307dec46ac21805b39e3509cbf4910fd797b5cd6d799ad406",
    { gasLimit: 3000000 }
  );

  await tx.wait();

  console.log("Firmware v1.0 stored on blockchain");

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});