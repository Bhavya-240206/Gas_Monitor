# ClearFlow Systems - Gas Monitor Dashboard

A responsive, real-time Gas Monitor web dashboard simulation. This project visualizes gas concentration levels (PPM) using a dynamic chart, and simulates automated safety systems that trigger when gas levels exceed a predefined limit.

## Features

* **Real-time Data Visualization:** Uses [Chart.js](https://www.chartjs.org/) to draw a continuous real-time graph of simulated gas concentration.
* **Threshold Alerts:** When the gas concentration crosses the safe threshold (e.g., 400 PPM), the UI dynamically changes from a clean blue-cyan to a stark red "Critical Alert" state.
* **Simulated Automated Safety System:**
   * **Exhaust Fan:** Activates and spins to indicate clearing the gas.
   * **Gas Valve:** Visually shuts off the supply line.
   * **Siren Notification:** Triggers an alarm animation.
* **Modern UI/UX:** Styled using pure CSS with a modern, clean dashboard layout featuring dynamic coloring, gradients, and custom web fonts (`Orbitron` & `Inter`).

## Technologies Used

* **HTML5 & CSS3** (Custom styling, modern CSS Variables, Flexbox/Grid)
* **Vanilla JavaScript** (Simulation loop and DOM manipulation)
* **Chart.js v3+** (Canvas-based data graphs)
* **FontAwesome** (Icons)

## How to Run locally

Since this is a front-end purely client-side application, it doesn't require a build process, database, or backend server.

1. Clone this repository:
   ```bash
   git clone https://github.com/Bhavya-240206/Gas_Monitor.git
   ```
2. Navigate to the project directory:
   ```bash
   cd Gas_Monitor
   ```
3. Open the `index.html` file directly in your favorite web browser.
   *(Alternatively, you can use an extension like VS Code Live Server for the best developer experience!)*

## Future Enhancements
* Connect the UI to actual hardware IoT sensors (like an Arduino/ESP32).
* Log and export historical gas leakage data inside a database.
* Provide user controls to adjust the 400 PPM threshold directly from the web panel.
