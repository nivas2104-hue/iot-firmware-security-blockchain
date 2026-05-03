const axios = require("axios");
const fs = require("fs");
const crypto = require("crypto");

async function hashFile(path) {
  const data = fs.readFileSync(path);
  return crypto.createHash("sha256").update(data).digest("hex");
}

async function verify(deviceId, filePath, version) {
  const data = fs.readFileSync(filePath);

  const hash = crypto.createHash("sha256").update(data).digest("hex");

  console.log("-----");
  console.log("DEVICE:", deviceId);
  console.log("FILE:", filePath);
  console.log("FILE HASH:", hash);
  console.log("SENDING:", {
    version: version,
    hash: hash,
  });
  const res = await axios.post("http://localhost:3000/verify-from-device", {
    version: version,
    hash: hash,
  });

  console.log("RESULT:", res.data.status);
}

async function run() {
  console.log("=== NORMAL UPDATE ===");
  await verify("device_001", "./firmware_v1.bin", "v1");

  console.log("\n=== ATTACK (TAMPERED) ===");
  await verify("device_001", "./firmware_v1_hacked.bin", "v1");
}
run();
