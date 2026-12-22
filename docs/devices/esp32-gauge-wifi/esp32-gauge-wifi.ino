// Reference sketch for GSSK Studio over Wi-Fi (issue #105, ADR 0033). Not built in CI.
//
// The esp32-gauge sketch, also joining your Wi-Fi, announcing gauge.local by
// mDNS and sending each reading line to every connected WebSocket client on
// port 81. Needs the "WebSockets" library by Markus Sattler (arduinoWebSockets).
// Wiring as esp32-gauge.

#include <WiFi.h>
#include <ESPmDNS.h>
#include <WebSocketsServer.h>

#define FIRMWARE_VERSION "1.0.0"
const char *SSID = "your-network";     // your Wi-Fi's name
const char *PASSWORD = "your-password";
const char *NAME = "gauge";            // reached as gauge.local

const int TRIG = 5;
const int ECHO = 18;
const unsigned long PERIOD_MS = 1000;

WebSocketsServer ws(81);
unsigned long start;

float distanceMm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);
  if (us == 0) return NAN;
  return us * 0.343f / 2.0f;
}

void onEvent(uint8_t client, WStype_t type, uint8_t *payload, size_t length) {
  if (type == WStype_CONNECTED) ws.sendTXT(client, "# gssk-device esp32-gauge-wifi " FIRMWARE_VERSION "\n");
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  MDNS.begin(NAME);
  MDNS.addService("ws", "tcp", 81);
  ws.begin();
  ws.onEvent(onEvent);
  start = millis();
  Serial.printf("# gssk-device on ws://%s.local:81/ (%s)\n", NAME, WiFi.localIP().toString().c_str());
}

void loop() {
  ws.loop();
  static unsigned long next = 0;
  unsigned long now = millis();
  if (now < next) return;
  next = now + PERIOD_MS;
  float mm = distanceMm();
  if (isnan(mm)) return;
  char line[48];
  snprintf(line, sizeof line, "%.3f,%.1f,mm\n", (now - start) / 1000.0, mm);
  Serial.print(line);
  ws.broadcastTXT(line);  // one message, whole lines
}
