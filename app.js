// FloodGuard AI - Shared data and helpers
// Live data sources (no API key required):
// - Weather/rainfall: Open-Meteo Forecast API (https://open-meteo.com/)
// - River discharge:  Open-Meteo Flood API / GloFAS (https://open-meteo.com/en/docs/flood-api)
//
// Note: River discharge comes from GloFAS model data (updated daily) and is used here as a live
// river-condition signal. Warning/danger thresholds are reference demo values for this prototype.

var STATIONS = [
  { id:"KOS-001", name:"Chatara Station",    river:"Koshi River",      district:"Sunsari",   province:"Koshi",        lat:26.824, lng:87.155, level:5.8, warning:5.5, danger:6.8,  rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" },
  { id:"NAR-002", name:"Narayanghat Station", river:"Narayani River",  district:"Chitwan",   province:"Bagmati",      lat:27.703, lng:84.430, level:7.9, warning:8.0, danger:9.5,  rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" },
  { id:"BAG-003", name:"Bagmati Watchpoint",  river:"Bagmati River",   district:"Kathmandu", province:"Bagmati",      lat:27.673, lng:85.350, level:3.2, warning:3.5, danger:4.5,  rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" },
  { id:"KAN-004", name:"Karnali Barrage",     river:"Karnali River",   district:"Kailali",   province:"Sudurpashchim",lat:28.642, lng:81.283, level:9.8, warning:9.0, danger:10.5, rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" },
  { id:"RAP-005", name:"Kusum Station",       river:"West Rapti River",district:"Banke",     province:"Lumbini",      lat:28.017, lng:82.120, level:5.1, warning:5.0, danger:6.2,  rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" },
  { id:"BAB-006", name:"Chepang Station",     river:"Babai River",     district:"Bardiya",   province:"Lumbini",      lat:28.350, lng:81.720, level:4.0, warning:4.8, danger:6.0,  rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" },
  { id:"KAM-007", name:"Mainachuli Station",  river:"Kankai River",    district:"Jhapa",     province:"Koshi",        lat:26.640, lng:87.880, level:3.9, warning:3.8, danger:4.8,  rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" },
  { id:"TIN-008", name:"Tinkune Station",     river:"Bishnumati River",district:"Kathmandu", province:"Bagmati",      lat:27.735, lng:85.315, level:1.8, warning:2.4, danger:3.2,  rain:0,  trend:"steady", status:"loading", updated:"--", discharge:0, unit:"m³/s" }
];

// Reference discharge thresholds (m³/s) for demo risk calculation (NOT official danger levels).
// These are approximate reference values so the risk UI works with live discharge data.
var DISCHARGE_REF = {
  "KOS-001": { warning: 3500, danger: 5000 },
  "NAR-002": { warning: 4000, danger: 6000 },
  "BAG-003": { warning: 300,  danger: 500  },
  "KAN-004": { warning: 5000, danger: 7000 },
  "RAP-005": { warning: 800,  danger: 1200 },
  "BAB-006": { warning: 600,  danger: 1000 },
  "KAM-007": { warning: 800,  danger: 1200 },
  "TIN-008": { warning: 150,  danger: 250  }
};

var ALERTS = [
  { id:"AL-1024", title:"High flood risk near Karnali Barrage", location:"Kailali, Sudurpashchim", river:"Karnali River", severity:"High", time:"2026-12-22 14:05", status:"Active", message:"River level is above warning threshold and rising with sustained rainfall upstream. Communities in low-lying areas should stay alert.", action:"Prepare evacuation kits and avoid river banks." },
  { id:"AL-1023", title:"Moderate flood watch for West Rapti", location:"Banke, Lumbini", river:"West Rapti River", severity:"Moderate", time:"2026-12-22 13:40", status:"Monitoring", message:"Water level is near warning mark. Continued rainfall may increase risk over the next 12 hours.", action:"Monitor local notices and secure livestock." },
  { id:"AL-1022", title:"Koshi River levels elevated at Chatara", location:"Sunsari, Koshi", river:"Koshi River", severity:"Moderate", time:"2026-12-22 12:55", status:"Active", message:"Rising trend observed after overnight rainfall. Embankment-side settlements should remain cautious.", action:"Keep emergency contacts ready." },
  { id:"AL-1019", title:"Bagmati urban drainage watch", location:"Kathmandu, Bagmati", river:"Bagmati River", severity:"Low", time:"2026-12-22 09:10", status:"Cleared", message:"Localized rainfall may cause minor waterlogging in low areas. No river overflow expected at this time.", action:"Avoid clogged crossings during heavy rain." }
];

var LIVE = {
  ready: false,
  error: "",
  weatherTime: "",
  floodTime: "",
  sourceWeather: "Open-Meteo Forecast API",
  sourceFlood: "Open-Meteo Flood API (GloFAS)"
};

function getRisk(station) {
  var danger = station.danger || 1;
  var warning = station.warning || danger * 0.8;
  var value = (station.discharge && station.discharge > 0) ? station.discharge : station.level;
  var ratio = value / danger;
  if (station.trend === "rising") ratio += 0.05;
  if (station.trend === "falling") ratio -= 0.03;
  if (ratio >= 1 || value >= danger) return "Critical";
  if (ratio >= 0.9 || value >= warning) return "High";
  if (ratio >= 0.75) return "Moderate";
  return "Low";
}

// Estimate likely flood type (simple heuristic based on live data)
function getFloodType(station) {
  var rain = Number(station.rain) || 0;
  var forecastRain = Number(station.forecastRain) || 0;
  var discharge = Number(station.discharge) || 0;
  var danger = Number(station.danger) || 1;
  var ratio = discharge / danger;
  var rising = station.trend === "rising";
  var isUrban = /Bagmati|Bishnumati/i.test(station.river) && /Kathmandu/i.test(station.district);
  var heavyRain = rain >= 50 || forecastRain >= 50;
  var veryHeavyRain = rain >= 100 || forecastRain >= 100;

  if (ratio < 0.75 && !heavyRain) {
    return { type: "No significant flooding expected", detail: "Current readings are below warning levels and rainfall is not extreme.", color: "#34d399" };
  }
  if (isUrban && heavyRain && ratio < 1) {
    return { type: "Urban waterlogging / flash flooding (localized)", detail: "Heavy rain in an urban catchment can cause fast drainage overflow and street flooding, even if the main river is not at danger level.", color: "#facc15" };
  }
  if (veryHeavyRain && rising) {
    return { type: "Flash flood risk (fast onset)", detail: "Intense rainfall and rising river discharge can produce rapid flooding with little warning time.", color: "#fb923c" };
  }
  if (ratio >= 1 || (ratio >= 0.9 && rising)) {
    return { type: "Riverine (overbank) flooding", detail: "River discharge is at/near danger level. Water may overflow banks and inundate nearby low-lying areas.", color: "#f87171" };
  }
  if (ratio >= 0.75 && rising) {
    return { type: "Riverine flooding possible (rising)", detail: "River is rising and may overflow if rain continues. Low-lying floodplains are most exposed.", color: "#fb923c" };
  }
  if (heavyRain) {
    return { type: "Rain-induced flooding possible", detail: "Heavy rainfall may cause local flooding, swollen streams, and waterlogging in vulnerable areas.", color: "#facc15" };
  }
  return { type: "Minor/localized flooding possible", detail: "Some low areas may experience minor flooding. Monitor updates.", color: "#facc15" };
}

function getFloodImpacts(typeText) {
  var t = (typeText || "").toLowerCase();
  if (t.indexOf("no significant") !== -1) {
    return ["No major impacts expected at current levels.", "Stay informed in case conditions change."];
  }
  if (t.indexOf("urban") !== -1) {
    return ["Waterlogged roads and blocked drainage.", "Traffic disruption and damage to ground-floor homes/shops.", "Contaminated water and health risk in low areas."];
  }
  if (t.indexOf("flash") !== -1) {
    return ["Sudden, fast-moving water with little warning time.", "Risk to people near streams/roads; vehicles can be swept away.", "Damage to bridges, culverts, and hillside settlements."];
  }
  if (t.indexOf("riverine") !== -1) {
    return ["Flooding of farmland and low-lying settlements near river banks.", "Damage to homes, roads, embankments and crops.", "Possible displacement of families and livestock loss."];
  }
  return ["Localized damage to roads, farms and low-lying homes.", "Disruption to transport and daily activities.", "Possible water contamination."];
}

function riskClass(level) {
  return "risk risk-" + level.toLowerCase();
}

function riskColor(level) {
  if (level === "Low") return "#34d399";
  if (level === "Moderate") return "#facc15";
  if (level === "High") return "#fb923c";
  return "#f87171";
}

function fmtTime(iso) {
  if (!iso) return "--";
  // show as-is but nicer
  return iso.replace("T", " ").slice(0, 16);
}

function setDataStatus(message, isError) {
  var el = document.getElementById("dataStatus");
  if (el) {
    el.textContent = message;
    el.style.color = isError ? "#fca5a5" : "#6ee7b7";
  }
  var banner = document.getElementById("liveBanner");
  if (banner) {
    banner.innerHTML = isError
      ? '<strong>Live data unavailable:</strong> ' + message + ' Showing last known fallback values where needed.'
      : '<strong>Live data:</strong> ' + message;
  }
}

// Fetch live data for all stations using Open-Meteo APIs (free, CORS-enabled)
function loadLiveData() {
  setDataStatus("Loading live weather and river discharge data...", false);

  var promises = STATIONS.map(function (s) {
    var weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + s.lat + "&longitude=" + s.lng +
      "&current=precipitation,rain,weather_code,temperature_2m,relative_humidity_2m,wind_speed_10m" +
      "&daily=precipitation_sum,rain_sum,precipitation_probability_max" +
      "&past_days=1&forecast_days=3&timezone=auto";

    var floodUrl = "https://flood-api.open-meteo.com/v1/flood?latitude=" + s.lat + "&longitude=" + s.lng +
      "&daily=river_discharge,river_discharge_mean" +
      "&past_days=3&forecast_days=3";

    return Promise.all([
      fetch(weatherUrl).then(function(r){ if(!r.ok) throw new Error("weather " + r.status); return r.json(); }),
      fetch(floodUrl).then(function(r){ if(!r.ok) throw new Error("flood " + r.status); return r.json(); })
    ]).then(function(results) {
      var weather = results[0];
      var flood = results[1];

      // Rainfall: use today's precipitation sum (mm). Fallback to rain_sum or current.
      var rain = 0;
      if (weather.daily && weather.daily.precipitation_sum && weather.daily.precipitation_sum.length > 0) {
        // use the last day (today/most recent)
        var sums = weather.daily.precipitation_sum;
        rain = sums[sums.length - 1];
        if (rain === null || rain === undefined) rain = 0;
      } else if (weather.current && weather.current.precipitation != null) {
        rain = weather.current.precipitation;
      }
      s.rain = Math.round(rain * 10) / 10;

      // River discharge from GloFAS (m³/s). Use latest available value.
      var discharge = 0;
      var prevDischarge = 0;
      var meanDischarge = 0;
      if (flood.daily && flood.daily.river_discharge && flood.daily.river_discharge.length > 0) {
        var arr = flood.daily.river_discharge.filter(function(v){ return v !== null && v !== undefined; });
        if (arr.length > 0) {
          discharge = arr[arr.length - 1];
          prevDischarge = arr.length > 1 ? arr[arr.length - 2] : arr[0];
        }
      }
      if (flood.daily && flood.daily.river_discharge_mean && flood.daily.river_discharge_mean.length > 0) {
        var marr = flood.daily.river_discharge_mean.filter(function(v){ return v !== null && v !== undefined; });
        if (marr.length > 0) meanDischarge = marr[marr.length - 1];
      }
      s.discharge = Math.round(discharge * 100) / 100;
      s.meanDischarge = Math.round(meanDischarge * 100) / 100;

      // Reference thresholds relative to model mean discharge (prototype logic).
      // This makes risk meaningful when using GloFAS model discharge values.
      var base = meanDischarge > 0 ? meanDischarge : (discharge > 0 ? discharge : 1);
      s.warning = Math.round(base * 2 * 100) / 100;   // 2x mean = warning
      s.danger  = Math.round(base * 3 * 100) / 100;   // 3x mean = danger
      s.level = s.discharge;

      // Trend from discharge change
      var diff = discharge - prevDischarge;
      var baseForTrend = discharge > 0 ? discharge : 1;
      if (diff > baseForTrend * 0.03) s.trend = "rising";
      else if (diff < -baseForTrend * 0.03) s.trend = "falling";
      else s.trend = "steady";

      s.status = "online";
      s.updated = (weather.current && weather.current.time) ? fmtTime(weather.current.time) : new Date().toISOString().slice(0,16).replace("T"," ");

      // Forecast rain (next 24-72h max) and forecast discharge
      var forecastRain = 0;
      if (weather.daily && weather.daily.precipitation_sum) {
        var sums = weather.daily.precipitation_sum;
        // take max of upcoming days (last 2 entries) as simple forecast indicator
        for (var fi = Math.max(0, sums.length - 2); fi < sums.length; fi++) {
          if (sums[fi] != null && sums[fi] > forecastRain) forecastRain = sums[fi];
        }
      }
      s.forecastRain = Math.round(forecastRain * 10) / 10;
      var forecastDischarge = s.discharge;
      if (flood.daily && flood.daily.river_discharge) {
        var fd = flood.daily.river_discharge.filter(function(v){ return v !== null && v !== undefined; });
        if (fd.length > 0) forecastDischarge = Math.max.apply(null, fd.slice(-3));
      }
      s.forecastDischarge = Math.round(forecastDischarge * 100) / 100;

      // Store weather snapshot
      s._weather = {
        temp: weather.current ? weather.current.temperature_2m : null,
        humidity: weather.current ? weather.current.relative_humidity_2m : null,
        wind: weather.current ? weather.current.wind_speed_10m : null,
        weatherCode: weather.current ? weather.current.weather_code : null,
        precipNow: weather.current ? weather.current.precipitation : null,
        forecastRain: s.forecastRain
      };

      return s;
    }).catch(function(err) {
      console.error("Live data error for " + s.name, err);
      s.status = "offline";
      s.updated = "fetch failed";
      // keep fallback discharge/level so UI still works
      s.discharge = s.level;
      return s;
    });
  });

  return Promise.all(promises).then(function() {
    var ok = STATIONS.filter(function(s){ return s.status === "online"; }).length;
    LIVE.ready = true;
    LIVE.weatherTime = new Date().toLocaleString();
    LIVE.floodTime = new Date().toLocaleString();
    if (ok === 0) {
      LIVE.error = "Could not reach live APIs. Check your internet connection.";
      setDataStatus(LIVE.error, true);
    } else {
      setDataStatus("Live weather from Open-Meteo and river discharge from Open-Meteo Flood API (GloFAS). Updated: " + LIVE.weatherTime + ". " + ok + "/" + STATIONS.length + " stations loaded.", false);
    }
    return STATIONS;
  });
}

// Mobile menu toggle
function setupMenu() {
  var btn = document.getElementById("menuBtn");
  var sidebar = document.getElementById("sidebar");
  var overlay = document.getElementById("overlay");
  if (!btn || !sidebar) return;
  function close() { sidebar.classList.remove("open"); if (overlay) overlay.classList.remove("show"); }
  function open() { sidebar.classList.add("open"); if (overlay) overlay.classList.add("show"); }
  btn.addEventListener("click", function () { sidebar.classList.contains("open") ? close() : open(); });
  if (overlay) overlay.addEventListener("click", close);
  sidebar.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", close); });
}

document.addEventListener("DOMContentLoaded", setupMenu);
