const hre = require("hardhat");

async function main() {

  const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  const registry = await hre.ethers.getContractAt(
    "FirmwareRegistry",
    contractAddress
  );

  const result = await registry.verifyFirmware(
    "v1.0",
    "2072fa7b61671b614589f13468d235afb152b610ba66fec9f1440700016c4e37"
  );

  if (result) {
    console.log("Firmware is VALID");
  } else {
    console.log("⚠ Firmware is TAMPERED!");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});