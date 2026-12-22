# 🌊 FloodGuard AI – Flood Prediction & Early Warning System for Nepal

**An AI-assisted flood monitoring and early warning web application designed to help monitor rainfall, river conditions, and potential flood risks across Nepal.**

## 📌 About the Project

FloodGuard AI is a web-based flood monitoring and prediction project developed to provide information about river conditions, rainfall, and possible flood risks in different locations of Nepal.

The application collects live weather and river discharge information from public APIs and uses JavaScript-based risk assessment logic to estimate potential flood conditions.

The main goal of this project is to support flood awareness, preparedness, and early warning by presenting important information through a simple and user-friendly dashboard.

## ✨ Features

- **Flood Dashboard:** Displays an overview of flood risks and weather conditions.
- **Live Flood Monitoring:** Monitors river discharge and rainfall at selected locations.
- **Flood Risk Assessment:** Estimates flood risk levels as Low, Moderate, High, and Critical.
- **Flood Prediction:** Uses rainfall, river discharge, and trends to estimate possible flood types.
- **Live Flood Map:** Provides a geographical view of monitored locations.
- **Alert System:** Generates alerts based on estimated flood risk.
- **Historical Data:** Provides historical reference information.
- **Weather Monitoring:** Displays temperature, humidity, wind, and rainfall information.
- **Refresh Live Data:** Allows users to request updated information.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality and flood risk calculations |
| Open-Meteo Forecast API | Live weather and rainfall information |
| Open-Meteo Flood API | River discharge information |
| GloFAS | River discharge model data |
| GitHub | Source code hosting and project management |

## 🤖 AI Development Tools

The project was developed with assistance from the following AI tools:

### 1. ChatGPT
Used for:
- Generating and improving code.
- Understanding HTML, CSS, and JavaScript.
- Debugging and troubleshooting.
- Developing project ideas and features.
- Improving the project structure and documentation.

### 2. OpenCode
Used for:
- AI-assisted coding.
- Working with project files.
- Improving and modifying existing code.
- Helping with development and debugging.

**Note:** ChatGPT and OpenCode were used as development assistants. The application's current flood risk calculations are implemented using JavaScript logic and live API data, rather than a separately trained machine learning model.

## 📂 Project Structure

```text
FloodGuard-AI/
│
├── index.html          # Main dashboard
├── about.html          # About the project
├── alerts.html         # Flood alert system
├── history.html        # Historical data
├── map.html            # Live flood map
├── monitoring.html     # Flood monitoring
├── prediction.html     # Flood prediction
│
├── app.js              # Main JavaScript logic
├── styles.css          # Website styling
│
└── README.md           # Project documentation
```

## 🌐 Live Data Sources

The application uses public data services:

- [Open-Meteo Weather API](https://open-meteo.com/)
- [Open-Meteo Flood API](https://open-meteo.com/en/docs/flood-api)
- [GloFAS](https://global-flood.emergency.copernicus.eu/)

These services provide weather forecasts, rainfall information, and model-based river discharge data.

## 🚀 How to Run the Project

1. Clone the repository:

```bash
git clone https://github.com/aarogyabasnet2025-arch/star.git
```

2. Open the project folder:

```bash
cd star
```

3. Open `index.html` in your web browser.

4. Alternatively, use the Live Server extension in Visual Studio Code.

5. Navigate through the dashboard to explore flood monitoring, prediction, alerts, maps, and historical information.

## ⚙️ How It Works

1. The application loads monitored river station information.
2. JavaScript fetches weather and river discharge data from Open-Meteo APIs.
3. The application evaluates rainfall, discharge, and river trends.
4. JavaScript calculates an estimated flood risk level.
5. The dashboard displays monitoring information and generates alerts when risk thresholds are reached.

## ⚠️ Important Disclaimer

FloodGuard AI is an educational and experimental prototype.

- Flood predictions are estimates, not guaranteed forecasts.
- Risk thresholds are reference values and are not official government warning levels.
- GloFAS river discharge data is model-based and may be updated daily.
- The application should not replace official weather forecasts, emergency alerts, or instructions from disaster management authorities.

Always follow official government warnings and emergency instructions during flood situations.

## 🎯 Project Objective

The objective of FloodGuard AI is to explore how web technologies, live weather information, and automated risk assessment can be combined to support flood awareness and disaster preparedness in Nepal.

## 👨‍💻 Developer

**Developed by:** Aarogya Basnet

**Project Name:** FloodGuard AI

**GitHub Repository:** https://github.com/aarogyabasnet2025-arch/star

**Development Assistance:** ChatGPT and OpenCode

## 📜 License

This project is intended for educational and research purposes. A formal open-source license can be added to the repository separately.

---

**Made with ❤️ to support flood awareness and preparedness in Nepal.**
