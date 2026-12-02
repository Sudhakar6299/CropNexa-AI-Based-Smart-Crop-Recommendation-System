# IMD 0.25° Gridded Rainfall Dataset — Pending Manual Download

## Status
`pending` — Automated retrieval from `https://imdpune.gov.in/cmpg/Griddata/Rainfall_25_NetCDF.html` failed DNS resolution (`getaddrinfo failed` on `imdpune.gov.in`) during automated acquisition.

No empty or fabricated CSV file has been created. Currently, daily district rainfall (`PRECTOTCORR`) is provided via the verified NASA POWER Daily API (`weather/nasa_power_weather_india.csv`).

## Manual Download Instructions
1. Open `https://imdpune.gov.in/cmpg/Griddata/Rainfall_25_NetCDF.html` in a browser on an unrestricted network.
2. Download the desired annual `.nc` (NetCDF) file(s), e.g., `RF25_ind2023_rfp25.nc`.
3. Place the `.nc` file inside `original_datasets/rainfall/` and convert to `imd_rainfall_india.csv` using `xarray`:
   ```python
   import xarray as xr
   ds = xr.open_dataset("original_datasets/rainfall/RF25_ind2023_rfp25.nc")
   ds.to_dataframe().dropna().reset_index().to_csv("original_datasets/rainfall/imd_rainfall_india.csv", index=False)
   ```
