# ClearFlow Systems - Gas Monitor Dashboard & Hardware

A responsive, real-time Gas Monitor web dashboard paired with an ESP32 microcontroller. This project reads physical gas concentration levels (PPM) from a hardware sensor using the cutting-edge **Web Serial API** and displays the data on a dynamic frontend chart. 

When gas levels exceed a predefined safe limit, the physical ESP32 triggers hardware safety responses (relays and servos), while the web UI simultaneously switches to a critical alert state!

## Core Features

* **Real-time Hardware Data:** Displays live sensor data straight from an ESP32 unit connected via USB.
* **Web Serial API Integration:** Zero-configuration instant connection! The browser talks directly to the ESP32's COM port natively. No Wi-Fi servers, IP addresses, or cloud databases required.
* **Threshold Alerts:** When the hardware gas concentration crosses the safe threshold (e.g., 400 PPM), the UI dynamically changes from a clean blue-cyan to a stark red "Critical Alert" state.
* **Physical Safety Systems:**
   * **Exhaust Fan:** The ESP32 triggers a Physical Relay (Pin 26) to turn on an exhaust fan, which is accurately mirrored in the UI.
   * **Gas Valve:** The ESP32 triggers a Servo (Pin 32) to physically shut off the gas pipe, mirrored with an icon change in the UI.
* **Modern UI/UX:** Styled using pure custom CSS with a clean dashboard layout featuring slick animations, gradients, and custom web fonts (`Orbitron` & `Inter`).

## Hardware Requirements

To run the physical integration, you will need:
* 1x **ESP32 Microcontroller**
* 1x **Gas Sensor** (e.g., MQ-2, MQ-3, MQ-9) connected to Analog Pin **34**.
* 1x **5V Relay** (for an exhaust fan) connected to Digital Pin **26**.
* 1x **Servo Motor** (for a gas valve) connected to Digital Pin **32**.

## How to Run the Project

### 1. Flash the ESP32
Flash your C++ hardware code to your ESP32 board using the Arduino IDE. Note that the Serial baud rate is set to `19200`. 
*(Important: Once it is flashed, completely close the Arduino IDE Serial Monitor so that your web browser has permission to read the USB port).*

### 2. Launch the Web Dashboard
Since this application uses the native browser Web Serial API, it doesn't require a Node.js server or build process.
1. Clone this repository:
   ```bash
   git clone https://github.com/Bhavya-240206/Gas_Monitor.git
   ```
2. Navigate into the folder:
   ```bash
   cd Gas_Monitor
   ```
3. Open the `index.html` file directly in a modern, Chromium browser like **Google Chrome, Microsoft Edge, Brave, or Opera**. 
*(Note: Safari and Mozilla Firefox do not support the Web Serial API).*

### 3. Bridge the Connection
1. Ensure your ESP32 is plugged into your computer via USB.
2. Click the glowing cyan **[ CONNECT ESP32 ]** button in the top right of the dashboard. 
3. Select your ESP32's COM Port from the browser pop-up.
4. Watch the physical hardware data stream in beautifully on the graph!

## Technologies Used
* **C++ (Arduino)**: Hardware embedded code.
* **Web Serial API**: Read/Write to USB COM ports directly in JS.
* **HTML5 & Vanilla CSS**: Custom styling with CSS Grid/Variables.
* **Vanilla JavaScript & Chart.js**: Lightning-fast data drawing logic.
