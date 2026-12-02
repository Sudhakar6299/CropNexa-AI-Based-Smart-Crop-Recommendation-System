# 5. Frontend Documentation — KrishiDrishti AI

## 5.1 Design System & Layout
- **Theme**: Light theme only (`#F5F8F2` background, `#FFFFFF` cards, `#E4EAE2` borders, `Inter` font).
- **Color Palette**: Primary Green `#237A4B`, Dark Forest `#164B35`, Secondary Green `#68A96B`, Water Blue `#3186C8`, Sky Blue `#55A9D6`, Soil Brown `#A8794F`, Warning Amber `#E6A23C`, Critical Red `#D9534F`.
- **Layout (`frontend/src/components/layout/Layout.tsx`)**:
  - **Sidebar**: Project name `KrishiDrishti AI`, tagline `Smart Farming. Better Decisions.`, 8 navigation items (`Dashboard`, `Crop Recommendation`, `Soil Health`, `Weather Insights`, `Smart Water Planner`, `Crop History & Trends`, `Why This Crop?`, `About Project` — no Settings page), and `Select Language` selector (`en`, `hi`, `kn`, `te`, `ta`, `mr` in `translations.ts`).
  - **Top Bar**: `28 States + 8 UTs` badge, `All India Agricultural Decision Support` label, State/UT selector, District selector (`Choose a State` when All India), and Crop Season selector (`Kharif`, `Rabi`, `Summer`, `Whole Year`).
- **Code Splitting**: All 8 pages are lazy-loaded via `React.lazy` + `Suspense` in `frontend/src/App.tsx`.
- **API Client (`frontend/src/api/client.ts`)**: Uses relative `/api/...` paths with 5–60 minute in-memory TTL caching (`memoryCache`).

## 5.2 Pages & Components Verified
1. **Dashboard (`DashboardPage.tsx`)**: Welcome banner, 4 KPI cards (`KpiCard`), interactive India TopoJSON map (`IndiaMap.tsx` using `d3-geo` + `topojson-client` for 36 States/UTs and 724 districts), Top 3 recommended crops, Agricultural Insights, Monthly Rainfall area chart, and Commonly Grown Crops bar chart.
2. **Crop Recommendation (`CropRecommendationPage.tsx`)**: `YOUR FARM CONDITIONS` form (8 inputs), `USE LOCATION DATA` button, 4 irrigation checkboxes (`Farm Pond`, `Canal`, `Borewell`, `Open Well`), `FIND BEST CROPS` button, Top 3 cards (`BEST MATCH`, `2ND BEST MATCH`, `3RD BEST MATCH`) with SVG crop illustrations, progress bars, farmer-friendly `Why this crop?` text, comparison bar chart, and collapsible `TechnicalDetails` (classifier selector + SHAP bar chart).
3. **Soil Health (`SoilAnalysisPage.tsx`)**: Soil pH reaction gauge, Organic Carbon & EC cards, Macronutrient & Micronutrient stacked bar charts, and 12 nutrient cards with ICAR reference ranges.
4. **Weather Insights (`WeatherAnalysisPage.tsx`)**: `NASA POWER Historical Satellite Climatology (Not Live Forecast)` badge, 90/180/365-day selector, 4 KPI cards, Daily Temperature line chart, Monthly Rainfall bar chart, Humidity & Solar Radiation area charts, and Seasonal comparison chart.
5. **Smart Water Planner (`WaterIntelligencePage.tsx`)**: `SMART WATER PLANNER` with 5 sources (`Rainwater`, `Farm Pond`, `Canal`, `Borewell`, `Open Well`), `CALCULATE WATER NEEDS` button, water sufficiency alert, 4 summary cards (`Water Available`, `Water Needed by Crop`, `Extra Water Needed`, `Groundwater Level`), Water Available vs. Needed bar chart, Recharts `Sankey` flow diagram, and `TechnicalDetails`.
6. **Crop History & Trends (`HistoricalInsightsPage.tsx`)**: Crop, Season, and Year filters, 4 KPI cards, Production & Yield `ComposedChart`, Area vs. Production `ScatterChart`, and Seasonal/District/State bar charts.
7. **Why This Crop? (`ExplainableAIPage.tsx`)**: Plain-language cards for Soil, Weather, Rainfall, and Irrigation guidance, plus collapsible `TechnicalDetails` with OOF validation metrics, local SHAP bar chart, and global feature importance.
8. **About Project (`AboutProjectPage.tsx`)**: Architecture summary, 4 data source links, and searchable 36-State/UT geographical coverage audit table.
