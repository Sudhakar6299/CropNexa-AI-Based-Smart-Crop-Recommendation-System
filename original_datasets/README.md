# Original Agricultural Datasets (All-India)

This directory stores authentic, unmodified source datasets (preserved in UTF-8 CSV format) separate from cleaned outputs in `processed_datasets/`.

## Datasets Summary
| Dataset | File | Rows | Date Range | Status |
|---|---|---:|---|---|
| India Data Portal / DA&FW Soil Health Card | `soil_health_card/soil_health_card_india.csv` | 40484 | 2023-24 to 2024-25 | `downloaded_verified` |
| MoAFW / data.gov.in District-Wise Crop Production (APY + UPAG) | `crop_production/crop_production_india.csv` | 611548 | 1997-1998 to 2024-2025 | `downloaded_verified` |
| NASA POWER Daily Agroclimatology API | `weather/nasa_power_weather_india.csv` | 270830 | 2025-11-27 to 2026-11-26 | `downloaded_verified` |
| Quality-Controlled Groundwater Levels over India (CGWB / Figshare) | `groundwater/groundwater_india.csv` | 31169 | 2000 to 2024 (Jan/May/Aug/Nov) | `downloaded_verified` |
| IMD Pune 0.25x0.25 Gridded Daily Rainfall (Optional) | `rainfall/PENDING_DOWNLOAD_INSTRUCTIONS.md` | 0 | Pending | `pending_manual_download` |

## Rules Observed
- Original downloaded records and measurement units are preserved without artificial row generation.
- Failed or blocked optional sources (IMD Pune NetCDF) are marked `pending_manual_download` with explicit instructions rather than creating empty or synthetic CSVs.