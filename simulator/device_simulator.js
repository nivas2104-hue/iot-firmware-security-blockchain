const axios = require("axios");

const devices = [
  "device_001",
  "device_002",
  "device_003",
  "device_004",
  "device_005",
];

async function sendHeartbeat(deviceId) {
  try {
    await axios.post("http://localhost:3000/device/status", {
      deviceId,
    });
  } catch (err) {
    console.error("Heartbeat failed for", deviceId);
  }
}

async function sendLog(deviceId) {
  try {
    const temperature = Math.floor(Math.random() * 10) + 25;

    const response = await axios.post("http://localhost:3000/device/log", {
      deviceId,
      log: `temperature=${temperature}C`,
    });

    console.log("Device:", deviceId);
    console.log("Status:", response.data.status);
    console.log("Hash:", response.data.hash);
    console.log("--------------------");
  } catch (err) {
    console.error("ERROR for", deviceId);
    console.error(err.response?.data || err.message);
    console.log("--------------------");
  }
}

async function sendAllDevices() {
  for (const device of devices) {
    await sendHeartbeat(device);
    await sendLog(device);
  }
}

async function startSimulation() {
  console.log("Starting IoT Device Simulation...\n");

  while (true) {
    await sendAllDevices();
    await new Promise((r) => setTimeout(r, 5000));
  }
}

startSimulation();
