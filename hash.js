// hash.js
const fs = require("fs");
const crypto = require("crypto");

const data = fs.readFileSync("firmware_v1.ino");

const hash = crypto.createHash("sha256").update(data).digest("hex");

console.log(hash);
