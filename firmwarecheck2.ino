#include <WiFi.h>
#include <HTTPClient.h>
#include "mbedtls/sha256.h"

const char* ssid = "SLL B7TH FLORE 2";
const char* password = "44332211";

String server = "http://192.168.88.12:3000";

#define LED 2

String currentVersion = "v0";   // device starts with no firmware
String deviceId = "device_001";

String toHex(uint8_t* hash) {
  String result = "";
  for (int i = 0; i < 32; i++) {
    if (hash[i] < 16) result += "0";
    result += String(hash[i], HEX);
  }
  return result;
}

void connectWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("Connecting...");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected!");
}

void checkFirmware() {

  Serial.println("\n======================================");
  Serial.println("🚀 DEVICE: " + deviceId);
  Serial.println("🔁 Checking for firmware update...");
  Serial.println("======================================");

  // 🔽 Step 1: get latest version
  HTTPClient http;
  http.begin(server + "/latest-version");
  int code = http.GET();

  if (code != 200) {
    Serial.println("❌ ERROR: Cannot fetch latest version");
    return;
  }

  String latestVersion = http.getString();
  latestVersion.replace("{\"version\":\"", "");
  latestVersion.replace("\"}", "");

  Serial.println("📦 Latest Version  : " + latestVersion);
  Serial.println("💾 Current Version : " + currentVersion);

  if (latestVersion == currentVersion) {
    Serial.println("✅ Status: Up-to-date\n");
    return;
  }

  Serial.println("\n⬇️  New firmware detected → downloading...");

  // 🔽 Step 2: download firmware
  String firmwareURL = "/files/firmware_" + latestVersion + ".bin";

  HTTPClient fw;
  fw.begin(server + firmwareURL);
  int fwCode = fw.GET();

  if (fwCode != 200) {
    Serial.println("❌ ERROR: Firmware download failed");
    return;
  }

  String data = fw.getString();
  Serial.println("✅ Firmware downloaded");

  // 🔽 Step 3: hash
  uint8_t hash[32];
  mbedtls_sha256((const unsigned char*)data.c_str(), data.length(), hash, 0);
  String hexHash = toHex(hash);

  Serial.println("\n🔐 Calculated Hash:");
  Serial.println(hexHash.substring(0, 16) + "..." + hexHash.substring(48)); // shortened

  // 🔽 Step 4: verify
  HTTPClient verify;
  verify.begin(server + "/verify-from-device");
  verify.addHeader("Content-Type", "application/json");

  String body = "{\"deviceId\":\"" + deviceId + "\",\"version\":\"" + latestVersion + "\",\"hash\":\"" + hexHash + "\"}";

  int res = verify.POST(body);
  String response = verify.getString();

  Serial.println("\n🌐 Server Response:");
  Serial.println(response);

  // 🔽 Step 5: decision
  if (response.indexOf("VERIFIED") != -1) {
    Serial.println("\n🛠 Installing firmware...");
    delay(1500);
    Serial.println("🎉 Update SUCCESSFUL\n");

    digitalWrite(LED, HIGH);
    currentVersion = latestVersion;

  } else {
    Serial.println("\n🚨 SECURITY ALERT: Firmware Rejected!\n");
    digitalWrite(LED, LOW);
  }
}
void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  connectWiFi();
}

void loop() {
  checkFirmware();
  delay(10000); // every 10 sec
}