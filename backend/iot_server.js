const express = require("express");
const { ethers } = require("ethers");
const crypto = require("crypto");
console.log("🔥 NEW SERVER ACTIVE");
const app = express();
app.use(express.json());
let latestVersion = "v1";

app.post("/set-version", (req, res) => {
  latestVersion = req.body.version;
  console.log("LATEST VERSION UPDATED TO:", latestVersion);
  res.json({ status: "updated" });
});

app.get("/latest-version", (req, res) => {
  res.json({ version: latestVersion });
});
app.get("/set-version/:v", (req, res) => {
  latestVersion = req.params.v;
  console.log("LATEST VERSION:", latestVersion);
  res.send("Version updated to " + latestVersion);
});
const cors = require("cors");
app.use(cors());
const provider = new ethers.JsonRpcProvider("https://rpc.ankr.com/eth_sepolia");
const path = require("path");

// ADD THIS

const wallet = new ethers.Wallet(
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
  provider,
);

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const CONTRACT_ABI = [
  "function addFirmware(string version,string hash)",
  "function storeLogHash(string deviceId,string logHash)",
  "function registerDevice(string deviceId,string publicKey)",
  "function verifyFirmware(string version,string hash) view returns (bool)",

  // firmware
  "function firmwareVersions(string) view returns (string version,string hash,uint256 timestamp)",

  // devices
  "function devices(string) view returns (string deviceId,string publicKey,uint256 registeredAt)",
];
const nonceManager = new ethers.NonceManager(wallet);
const contract = new ethers.Contract(
  CONTRACT_ADDRESS,
  CONTRACT_ABI,
  nonceManager,
);
/* TRANSACTION QUEUE (VERY IMPORTANT) */
let txQueue = Promise.resolve();

/* HEARTBEAT STORAGE */
const deviceStatus = {};

/* ============================= */
/* HEARTBEAT */
/* ============================= */

app.post("/device/status", (req, res) => {
  const { deviceId } = req.body;

  if (!deviceId) {
    return res.status(400).json({ error: "Missing deviceId" });
  }

  deviceStatus[deviceId] = Date.now();
  console.log("Heartbeat:", deviceId);

  res.json({ status: "alive" });
});

app.get("/device/status", (req, res) => {
  const now = Date.now();
  const result = {};

  for (const device in deviceStatus) {
    const lastSeen = deviceStatus[device];
    result[device] = now - lastSeen < 10000 ? "ONLINE" : "OFFLINE";
  }

  res.json(result);
});

/* ============================= */
/* DEVICE LOG */
/* ============================= */

app.post("/device/register", async (req, res) => {
  const { deviceId, publicKey } = req.body;

  if (!deviceId || !publicKey) {
    return res.status(400).json({ error: "Missing deviceId or publicKey" });
  }

  try {
    const result = await (txQueue = txQueue.then(async () => {
      const tx = await contract.registerDevice(deviceId, publicKey);
      await tx.wait();

      console.log("Device registered:", deviceId);

      return {
        status: "device registered",
      };
    }));

    res.json(result);
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ============================= */
/* START SERVER */
/* ============================= */

app.post("/verify-from-device", async (req, res) => {
  try {
    const { deviceId, version, hash } = req.body;

    console.log("DEVICE:", deviceId);
    console.log("INPUT:", version, hash);

    if (!version || !hash) {
      return res.status(400).json({ error: "Missing version or hash" });
    }

    const fw = await contract.firmwareVersions(version);
    console.log("BLOCKCHAIN HASH:", fw.hash);
    console.log("INPUT HASH:", hash);

    const result = await contract.verifyFirmware(version, hash);

    res.json({
      status: result ? "VERIFIED" : "TAMPERED",
    });
  } catch (err) {
    console.error("VERIFY ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});
/* START SERVER */
let attackMode = false;

// toggle attack from browser
app.get("/toggle-attack", (req, res) => {
  attackMode = !attackMode;
  console.log("ATTACK MODE:", attackMode);
  res.send("Attack mode: " + attackMode);
});

// serve firmware
app.get("/files/:name", (req, res) => {
  const filePath = path.join(__dirname, req.params.name);

  if (attackMode) {
    console.log("Sending HACKED firmware");
    return res.send("hacked malicious firmware");
  }

  res.sendFile(filePath);
});

app.get("/test-add", async (req, res) => {
  try {
    const tx = await contract.addFirmware(
      "v1",
      "836bdaaef7134e769cf2c51b1494bb1602a3975412f7893e8b153ce20bbf3acd",
    );
    await tx.wait();

    res.send("Firmware added");
  } catch (err) {
    console.error(err);
    res.send("Error");
  }
});
app.listen(3000, () => {
  console.log("IoT API running on port 3000");
});
