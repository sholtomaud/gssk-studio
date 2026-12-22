// Reference sketch for GSSK Studio devices (issue #103, ADR 0045). Not built in CI.
//
// An ESP32 with an HC-SR04 ultrasonic sensor above a tank prints, once a
// second, the distance from the sensor to the water surface in millimetres,
// in the studio's line protocol:  t,value,unit
// The studio's measurement method turns that raw distance into a depth.
//
// Wiring: HC-SR04 VCC to 5V, GND to GND, TRIG to GPIO 5, ECHO to GPIO 18
// through a 5 V to 3.3 V divider (1 kΩ over 2 kΩ).

#define FIRMWARE_VERSION "1.0.0"

const int TRIG = 5;
const int ECHO = 18;
const unsigned long PERIOD_MS = 1000;  // the device record's sample rate: 1 per second

unsigned long start;

float distanceMm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);  // time out after 30 ms (about 5 m)
  if (us == 0) return NAN;
  return us * 0.343f / 2.0f;  // speed of sound at 20 °C: 0.343 mm/µs, there and back
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  start = millis();
  // Comment lines are ignored by the studio: say who we are.
  Serial.println("# gssk-device esp32-gauge " FIRMWARE_VERSION);
  Serial.println("t,value,unit");
}

void loop() {
  static unsigned long next = 0;
  unsigned long now = millis();
  if (now < next) return;
  next = now + PERIOD_MS;
  float mm = distanceMm();
  if (isnan(mm)) {
    Serial.println("# no echo");
    return;
  }
  Serial.printf("%.3f,%.1f,mm\n", (now - start) / 1000.0, mm);
}
