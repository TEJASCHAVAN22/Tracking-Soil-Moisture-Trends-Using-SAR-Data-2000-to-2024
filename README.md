# 🌱 Soil Moisture Analysis using Sentinel-1 (2017–2024)

📅 Last updated: 2025-12-28  
👤 Author: TEJASCHAVAN22

---

## 🚀 Introduction
This project uses Sentinel-1 SAR data (VV polarization) and Google Earth Engine (GEE) to derive a Normalized Soil Moisture Index (NSMI), compute anomalies, aggregate monthly averages, and perform a simple linear trend analysis (2017–2024). Visualization includes a Low / Medium / High legend and a cleaned (speckle-reduced) composite series for an Area of Interest (AOI).

---

## 🎯 Objective
- Produce a reproducible workflow to derive soil moisture signals from Sentinel-1.
- Provide filtered, speckle-reduced composites and normalized NSMI values (0–1).
- Mask out water and urban areas to focus on vegetated/soil surfaces.
- Deliver monthly aggregations, anomaly detection, and trend estimation.

---

## 🎯 Aim
- To provide a clear, shareable GEE script that helps researchers, practitioners, and students visualize and analyse soil moisture dynamics across time for a specified AOI.

---

## 🛠 Method
1. Define AOI and time range (2017-01-01 to 2025-11-30). 🗺️  
2. Load Sentinel-1 GRD (VV, ascending pass, IW mode, 10 m). 📡  
3. Reduce speckle noise using a focal mean (50 m circular kernel). 🧼  
4. Build 10-day mean composites across the time series. 📆  
5. Normalize VV to NSMI in the 0–1 range (min = -25, max = -5). ⚖️  
6. Mask out water and urban pixels using MODIS LULC (MCD12Q1). 🚫🏙️💧  
7. Compute mean NSMI and per-date anomalies from the mean. 📊  
8. Create monthly aggregated layers. 🗓️  
9. Estimate linear trend across the time series (linear fit). 📈  
10. Visualize mean NSMI and add a Low/Medium/High legend (brown/yellow/green). 🟫🟨🟩

---

## 🔬 Analysis
- Mean NSMI provides an overall moisture climatology for the AOI.  
- Anomaly maps (image - mean) highlight wet/dry deviations for each composite.  
- Monthly aggregations allow seasonal cycle inspection and inter-annual comparison.  
- Trend results (linearFit) help identify persistent increase/decrease in NSMI over 2017–2024.  
- Masking water and urban areas refines the moisture signal to relevant land surfaces.

Quick interpretation tips:
- NSMI close to 0 → drier conditions; close to 1 → wetter conditions.  
- Positive anomaly → wetter than mean; negative anomaly → drier than mean.  
- Trend scale values near zero → no strong persistent change; larger positive/negative → increasing/decreasing moisture.

---

## ✅ What you will see (Visualization)
- Map layer: Mean Soil Moisture (NSMI) — color palette: brown → yellow → green.  
- Legend (bottom-left): Low 🟫 / Medium 🟨 / High 🟩.  
- Optional: Soil Moisture Trend (enable by uncommenting) — red → white → blue for declines/increases.

---

## 🧭 How to run (Google Earth Engine)
1. Open https://code.earthengine.google.com/.  
2. Create a new script and paste the project script (the provided JS code).  
3. Update the AOI FeatureCollection or filter to your target region (if needed).  
4. Click Run. The Map and legend will appear in the Code Editor.  
5. Optionally enable the trend layer visualization by uncommenting the Map.addLayer line for `trend.select('scale')`.

---

## 📦 Data sources
- Sentinel-1 GRD: COPERNICUS/S1_GRD (VV, IW, 10 m)  
- Land Cover: MODIS/006/MCD12Q1 (LC_Type1 — for masking water/urban)  
- AOI: user-provided FeatureCollection (example path shown in script)

---

## 🧾 Code notes & parameters you may want to change
- AOI filter: `filter(ee.Filter.eq('dt_code', 530))` — adapt to your layer attribute.  
- Date range: `start` and `end` variables.  
- Speckle kernel: `focal_mean(50, 'circle', 'meters')` — change size for more/less smoothing.  
- NSMI normalization: `minVV = -25`, `maxVV = -5` — adjust to local conditions if needed.  
- Composite window: currently 10-day means — change divisor to create weekly/monthly composites.

---

## 🔬 Limitations
- SAR VV alone is an indirect proxy for soil moisture and is sensitive to surface roughness and vegetation. For improved retrievals combine multiple polarizations/bands or use ancillary data.  
- MODIS LULC is from 2020: ensure the landcover class is appropriate for all years or use dynamic land cover if necessary.

---

## 📚 References
- Sentinel-1 Product: https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S1_GRD  
- MODIS Land Cover (MCD12Q1): https://developers.google.com/earth-engine/datasets/catalog/MODIS_006_MCD12Q1  
- General SAR and soil moisture retrieval literature (examples):  
  - Wagner, W., et al., 2007. "Soil Moisture Retrieval from Synthetic Aperture Radar."  
  - N. P. et al., "Using Sentinel-1 for Surface Soil Moisture Monitoring," Remote Sensing journals.

(Replace with any project-specific citations you require.)

---

## ✍️ Author / Contact

Tejas Chavan  
* GIS Expert at Government Of Maharashtra Revenue & Forest Department  
* tejaskchavan22@gmail.com  
* +91 7028338510  

---

## 📜 License
Specify license here (e.g., MIT) or delete this section if not required.

---

## 🔧 Script snippet (usage preview)
```javascript
// Example entry: center map on AOI, show mean NSMI
Map.centerObject(aoi, 9);
Map.addLayer(meanSM.clip(aoi), {min:0, max:1, palette:['brown','yellow','green']}, 'Mean Soil Moisture (NSMI)');
```

---

If you'd like, I can:
- Polish the README further with badges (GitHub Actions, license) and a table of contents. 🏷️  
- Generate a short abstract or a presentation-ready summary slide. 📑  
- Create an extended methods appendix with parameter sensitivity recommendations. 🧪

Which enhancement would you like next?
