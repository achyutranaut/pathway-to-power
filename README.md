# ⚡ Pathway to Power

**An interactive browser simulation of a piezoelectric footstep energy-harvesting circuit**, built for the MDP (Multi-Disciplinary Project) course at VIT Chennai — Project BAXXX191, "Smart Pavement Piezoelectric Tiles."

The simulation walks through the full signal path of a real footstep-powered energy harvester: a piezoelectric tile generates an AC voltage on impact, a bridge rectifier and filter capacitor convert it to DC, an Arduino Uno reads the voltage through a resistive divider on an analog pin, and the result is shown on a 16×2 LCD alongside LED load indicators.

## ✨ Features

- **Press-and-hold tile** — simulates a footstep and drives the whole circuit in real time
- **Adjustable pressure** — five levels, from "Very Low" to "Max," control how much AC voltage the tile produces
- **1–3 piezo sensors in series** — more sensors, more generated voltage
- **Live AC waveform** — rendered on a `<canvas>`, updated every simulation tick
- **Bridge rectifier (D1–D4)** — diodes visually indicate when they're conducting
- **Filter capacitor** — charges while stepping, discharges when idle, shown as a live percentage bar
- **Voltage divider → Arduino A0** — scales the DC rail into the Arduino's safe 0–5V input range
- **Arduino Uno pinout diagram** — highlights the digital pins wired to the LCD and the analog pin reading the sensor
- **16×2 LCD readout** — mirrors what the physical `LiquidCrystal` library would print
- **LED load indicators** — light up at set voltage thresholds
- **Serial monitor panel** — a scrolling log of simulated `Serial.println()` output
- **Live statistics** — voltage, footstep count, instantaneous power, and accumulated energy
- **Reference Arduino sketch** — the actual `LiquidCrystal.h`-based code the simulation is modeled on

## 🗂️ Project structure

```
pathway-to-power/
├── index.html        # Page markup
├── css/
│   └── style.css      # All styling
├── js/
│   └── script.js       # Simulation logic
├── .vscode/
│   └── settings.json    # Live Server port config
├── .gitignore
└── README.md
```

## 🚀 Running it locally

No build step or dependencies are required — it's plain HTML, CSS, and JavaScript.

1. Clone or download this folder.
2. Open `index.html` directly in a browser, **or**
3. Serve it locally for the best experience (recommended so relative asset paths and any future fetches behave like a real server):
   - With [VS Code Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer): right-click `index.html` → **Open with Live Server** (the included `.vscode/settings.json` sets the port to `5501`)
   - Or with Python: `python3 -m http.server 5501` and visit `http://localhost:5501`

## 🎮 How to use

1. **Set the pressure** and **number of piezo sensors** to match the scenario you want to simulate.
2. **Press and hold** the tile button (or tap and hold on mobile) to simulate a footstep.
3. Watch the AC waveform, rectifier, capacitor charge, ADC reading, LCD, and LEDs respond live.
4. Release to see the capacitor discharge and the circuit settle back down.
5. Check the **Serial Monitor** and **Live Statistics** panels for a running log and summary numbers.

## 🔧 Tech notes

- Pure HTML/CSS/JS — no frameworks, no build tooling, no external runtime dependencies (only a Google Fonts stylesheet import for typography).
- All circuit values (voltage ranges, charge/discharge rates, ADC math) are simplified approximations meant for teaching/demo purposes, not a precise SPICE-level model.
- The waveform and all live values are redrawn on a 100ms simulation tick.

## Author 

Achyut Ranaut
Github: https://github.com/achyutranaut