// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract FirmwareRegistry {

    struct Firmware {
        string version;
        string hash;
        uint256 timestamp;
    }

    struct Device {
        string deviceId;
        string publicKey;
        uint256 registeredAt;
    }

    struct DeviceLog {
        string deviceId;
        string logHash;
        uint256 timestamp;
    }

    mapping(string => Firmware) public firmwareVersions;
    mapping(string => Device) public devices;
    mapping(string => DeviceLog) public deviceLogs;

    event FirmwareAdded(string version, string hash);
    event DeviceRegistered(string deviceId, string publicKey);
    event LogStored(string deviceId, string logHash);

    function addFirmware(string memory version, string memory hash) public {

        firmwareVersions[version] = Firmware({
            version: version,
            hash: hash,
            timestamp: block.timestamp
        });

        emit FirmwareAdded(version, hash);
    }

    function verifyFirmware(string memory version, string memory hash)
        public
        view
        returns (bool)
    {
        return keccak256(bytes(firmwareVersions[version].hash))
            == keccak256(bytes(hash));
    }

    function registerDevice(string memory deviceId, string memory publicKey) public {

        devices[deviceId] = Device({
            deviceId: deviceId,
            publicKey: publicKey,
            registeredAt: block.timestamp
        });

        emit DeviceRegistered(deviceId, publicKey);
    }

    // NEW FUNCTION
    function storeLogHash(string memory deviceId, string memory logHash) public {

        deviceLogs[deviceId] = DeviceLog({
            deviceId: deviceId,
            logHash: logHash,
            timestamp: block.timestamp
        });

        emit LogStored(deviceId, logHash);
    }

}