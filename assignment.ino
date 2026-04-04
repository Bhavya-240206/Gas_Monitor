#include <ESP32Servo.h>

#define GAS_PIN 34
#define RELAY_PIN 26
#define SERVO_PIN 32   // servo

Servo myServo;

int threshold = 400;

void setup() {
  Serial.begin(19200);

  pinMode(RELAY_PIN, OUTPUT);

  myServo.attach(SERVO_PIN);   
}

void loop() {
  int gasValue = analogRead(GAS_PIN);
  Serial.println(gasValue);

  if (gasValue > threshold) {
    digitalWrite(RELAY_PIN, HIGH);

    myServo.write(90);   // open
    Serial.println("Valve closed");
    Serial.println("Fan ON");

  } else {
    digitalWrite(RELAY_PIN, LOW);

    myServo.write(0);   // close
    Serial.println("Valve off");
    Serial.println("Fan OFF");
  }

  delay(1000);
}