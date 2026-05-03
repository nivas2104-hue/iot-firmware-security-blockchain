# Secure IoT Firmware Update System with Blockchain Verification

An end-to-end IoT security system that ensures firmware integrity using blockchain-based verification.
The ESP32 device automatically polls for updates, downloads firmware, computes a SHA-256 hash, and verifies it against a hash stored on a Solidity smart contract — autonomously rejecting any tampered or mismatched firmware before installation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| IoT Device | ESP32, C/C++, Arduino IDE |
| Integrity Hashing | SHA-256 via mbedTLS |
| Backend Bridge | Node.js, Express |
| Smart Contract | Solidity, Hardhat |
| Blockchain Interaction | Ethers.js |
| Network | WiFi over HTTP |

---

## How It Works

```
ESP32 polls backend every 10s → checks latest firmware version
         ↓
New version available → downloads firmware binary
         ↓
Computes SHA-256 hash of downloaded firmware (mbedTLS)
         ↓
Backend queries smart contract → retrieves stored hash + metadata
         ↓
Hash match → firmware installed via OTA
Hash mismatch → firmware rejected, device flags tamper attempt
```

---

## Key Features

- **Automated OTA Polling** — ESP32 checks for firmware updates every 10 seconds via backend API
- **Blockchain Integrity Verification** — Firmware hash, version, and timestamp stored immutably on smart contract
- **Tamper Detection** — Device computes and compares SHA-256 hash; mismatches are autonomously rejected
- **Attack Simulation** — `/toggle-attack` endpoint serves tampered firmware to validate rejection logic
- **Version Control** — Updates applied only when a newer version is available on-chain
- **Hardware Integration** — Runs on real ESP32 hardware, not just simulation

---

## Project Structure

```
/
├── contracts/
│   └── FirmwareVerification.sol
├── scripts/
│   └── deploy.js
├── backend/
│   └── iot_server.js
├── simulator/
│   └── device_firmware_simulator.js
├── esp32/
│   └── firmware_update.ino
└── hardhat.config.js
```

---

## Run Locally

### Prerequisites
- Node.js installed
- Arduino IDE with ESP32 board support
- MetaMask or any Ethereum wallet (optional for manual contract interaction)

### 1. Install dependencies

```bash
npm install
```

### 2. Start local blockchain

```bash
npx hardhat node
```

### 3. Deploy smart contract

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed contract address from terminal output.

### 4. Configure backend

In `backend/iot_server.js`, update:

```js
const CONTRACT_ADDRESS = "YOUR_DEPLOYED_CONTRACT_ADDRESS";
```

### 5. Start backend

```bash
node backend/iot_server.js
```

### 6. Register firmware hash on-chain

```
GET http://localhost:3000/test-add
```

This stores the current firmware hash and version on the smart contract.

### 7. Run device simulator (optional — no ESP32 needed)

```bash
node simulator/device_firmware_simulator.js
```

Simulates the ESP32 polling, downloading, and verifying firmware.

### 8. Run on real ESP32

- Open `esp32/firmware_update.ino` in Arduino IDE
- Flash to device
- Open Serial Monitor to observe verification logs

---

## Attack Simulation

To simulate a server compromise and validate tamper detection:

```
GET http://localhost:3000/toggle-attack
```

The server begins serving modified firmware. The ESP32 (or simulator) will compute a mismatched SHA-256 hash and reject the update — demonstrating the system's core security guarantee.

---

## Demo Scenarios

| Scenario | Result |
|---|---|
| Valid firmware | ✅ Installed |
| Tampered firmware | ❌ Rejected |
| Attack mode ON | ❌ Rejected |
| Attack mode OFF + new version | ✅ Installed |

---

## Screenshots

| Scenario | What to capture |
|---|---|
| Normal update | ESP32 Serial Monitor — `VERIFIED` |
| Tampered firmware | ESP32 Serial Monitor — `HASH MISMATCH — REJECTED` |
| Backend logs | Hash comparison output in terminal |
| Attack toggle | Server response on `/toggle-attack` |

---

## Notes

- Blockchain stores only firmware hash and metadata — not the binary itself
- Hardhat local blockchain used for development and testing
- mbedTLS SHA-256 runs natively on ESP32 hardware

