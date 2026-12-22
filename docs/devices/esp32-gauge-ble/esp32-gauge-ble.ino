// Reference sketch for GSSK Studio over Bluetooth LE (issue #104, ADR 0047). Not built in CI.
//
// The esp32-gauge sketch, also advertising the GSSK service and notifying each
// reading line on its readings characteristic, split into MTU-sized chunks.
// Uses the ESP32 Arduino core's BLE library. Wiring as esp32-gauge.

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>

#define FIRMWARE_VERSION "1.0.0"
#define GSSK_SERVICE  "a7f3e2c0-5b1d-4c8e-9f2a-6d0b3e1c4a50"
#define GSSK_READINGS "a7f3e2c1-5b1d-4c8e-9f2a-6d0b3e1c4a50"
#define GSSK_INFO     "a7f3e2c2-5b1d-4c8e-9f2a-6d0b3e1c4a50"

const int TRIG = 5;
const int ECHO = 18;
const unsigned long PERIOD_MS = 1000;

BLECharacteristic *readings;
volatile bool connected = false;
uint16_t mtu = 23;
unsigned long start;

class Callbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *s) override { connected = true; }
  void onDisconnect(BLEServer *s) override {
    connected = false;
    s->startAdvertising();  // let the studio reconnect
  }
  void onMtuChanged(BLEServer *s, esp_ble_gatts_cb_param_t *p) override { mtu = p->mtu.mtu; }
};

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

// Notify a line in chunks of at most MTU - 3 bytes; the studio joins them at the newline.
void notifyLine(const char *line) {
  size_t len = strlen(line);
  size_t size = mtu > 3 ? mtu - 3 : 20;
  for (size_t i = 0; i < len; i += size) {
    size_t n = len - i < size ? len - i : size;
    readings->setValue((uint8_t *)line + i, n);
    readings->notify();
    delay(5);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  start = millis();

  BLEDevice::init("GSSK gauge");
  BLEServer *server = BLEDevice::createServer();
  server->setCallbacks(new Callbacks());
  BLEService *service = server->createService(GSSK_SERVICE);
  readings = service->createCharacteristic(GSSK_READINGS, BLECharacteristic::PROPERTY_NOTIFY);
  readings->addDescriptor(new BLE2902());
  BLECharacteristic *info = service->createCharacteristic(GSSK_INFO, BLECharacteristic::PROPERTY_READ);
  info->setValue("{\"firmware\":\"" FIRMWARE_VERSION "\",\"rate\":1}");
  service->start();
  BLEAdvertising *adv = BLEDevice::getAdvertising();
  adv->addServiceUUID(GSSK_SERVICE);
  adv->start();
  Serial.println("# gssk-device esp32-gauge-ble " FIRMWARE_VERSION);
}

void loop() {
  static unsigned long next = 0;
  unsigned long now = millis();
  if (now < next) return;
  next = now + PERIOD_MS;
  float mm = distanceMm();
  if (isnan(mm)) return;
  char line[48];
  snprintf(line, sizeof line, "%.3f,%.1f,mm\n", (now - start) / 1000.0, mm);
  Serial.print(line);           // USB as well, for the bench
  if (connected) notifyLine(line);
}
