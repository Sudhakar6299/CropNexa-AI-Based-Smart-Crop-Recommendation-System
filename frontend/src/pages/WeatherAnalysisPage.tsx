import React, { useEffect, useState } from 'react';
import { CloudRain, Thermometer, Droplets, Sun, Calendar } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '../api/client';
import { KpiCard, LoadingSkeleton, EmptyStateCard, StatusBadge } from '../components/common/StateViews';
import type { WeatherResponse } from '../types';

interface WeatherAnalysisPageProps {
  selectedState: string;
  selectedDistrict: string | null;
}

export const WeatherAnalysisPage: React.FC<WeatherAnalysisPageProps> = ({
  selectedState,
  selectedDistrict,
}) => {
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [daysRange, setDaysRange] = useState<number>(365);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getWeather(selectedState, selectedDistrict, daysRange)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedState, selectedDistrict, daysRange]);

  if (loading) return <LoadingSkeleton rows={3} />;
  if (!data || !data.data_available) {
    return (
      <EmptyStateCard
        title="Weather Observations Unavailable"
        message={
          data?.error_message ||
          'NASA POWER daily weather data could not be retrieved for this location.'
        }
        icon="alert"
      />
    );
  }

  const s = data.summary;
  // Aggregate seasonal weather comparison
  const seasonMap = new Map<string, { t: number[]; r: number; h: number[]; sr: number[] }>();
  data.monthly_seasonal.forEach((m) => {
    if (!seasonMap.has(m.season)) {
      seasonMap.set(m.season, { t: [], r: 0, h: [], sr: [] });
    }
    const bucket = seasonMap.get(m.season)!;
    if (m.avg_temp_c !== null) bucket.t.push(m.avg_temp_c);
    if (m.total_rainfall_mm !== null) bucket.r += m.total_rainfall_mm;
    if (m.avg_humidity_pct !== null) bucket.h.push(m.avg_humidity_pct);
    if (m.avg_solar_kwh_m2 !== null) bucket.sr.push(m.avg_solar_kwh_m2);
  });

  const seasonalData = Array.from(seasonMap.entries()).map(([season, b]) => ({
    season,
    avg_temp_c: b.t.length ? Number((b.t.reduce((a, c) => a + c, 0) / b.t.length).toFixed(1)) : 0,
    total_rainfall_mm: Number(b.r.toFixed(1)),
    avg_humidity_pct: b.h.length ? Number((b.h.reduce((a, c) => a + c, 0) / b.h.length).toFixed(1)) : 0,
  }));

  // Sample daily data cleanly if 365 days so charts stay crisp
  const dailyChartData =
    data.daily.length > 120
      ? data.daily.filter((_, idx) => idx % 2 === 0 || idx === data.daily.length - 1)
      : data.daily;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="agri-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#243329]">
          <StatusBadge status="NASA POWER Historical Satellite Climatology (Not Live Forecast)" tone="blue" />
          <span className="text-[#68766B]">
            Coords: {data.latitude?.toFixed(2)}°N, {data.longitude?.toFixed(2)}°E
          </span>
          {data.cached && <StatusBadge status="Cached" tone="neutral" />}
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-[#3186C8]" />
          <select
            aria-label="Date Window"
            value={daysRange}
            onChange={(e) => setDaysRange(Number(e.target.value))}
            className="px-3 py-1.5 text-xs font-medium bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg"
          >
            <option value={90}>Last 90 Days</option>
            <option value={180}>Last 180 Days</option>
            <option value={365}>Last 365 Days (Full Year)</option>
          </select>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Mean Temperature"
          value={s.avg_temp_c ?? 'N/A'}
          unit="°C"
          description={`Range: ${s.min_temp_c ?? '-'} °C to ${s.max_temp_c ?? '-'} °C`}
          icon={Thermometer}
          accent="blue"
        />
        <KpiCard
          title="Cumulative Rainfall"
          value={s.total_rainfall_mm ?? 'N/A'}
          unit="mm"
          description={`${s.rainy_days ?? 0} rainy days (>=2.5 mm/day) over ${s.period_days} days`}
          icon={CloudRain}
          accent="blue"
        />
        <KpiCard
          title="Relative Humidity"
          value={s.avg_humidity_pct ?? 'N/A'}
          unit="%"
          description="Daily 2-meter atmospheric relative humidity (RH2M)"
          icon={Droplets}
          accent="blue"
        />
        <KpiCard
          title="Solar Irradiance"
          value={s.avg_solar_kwh_m2 ?? 'N/A'}
          unit="kWh/m²/day"
          description="All-sky surface shortwave downward solar radiation"
          icon={Sun}
          accent="amber"
        />
      </div>

      {/* Temperature + Rainfall Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="agri-card p-5">
          <h3 className="text-sm font-semibold text-[#164B35]">
            Daily Temperature Trend (°C)
          </h3>
          <p className="text-xs text-[#68766B] mb-3">
            NASA POWER daily Mean, Max, and Min 2m air temperature
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#68766B' }} minTickGap={28} />
                <YAxis unit="°C" tick={{ fontSize: 11, fill: '#68766B' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="temp_max" name="Max °C" stroke="#55A9D6" dot={false} strokeWidth={1.5} />
                <Line type="monotone" dataKey="temp_mean" name="Mean °C" stroke="#1B5E99" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="temp_min" name="Min °C" stroke="#8AC4E8" dot={false} strokeWidth={1.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="agri-card p-5">
          <h3 className="text-sm font-semibold text-[#164B35]">
            Daily & Monthly Rainfall Trend (mm)
          </h3>
          <p className="text-xs text-[#68766B] mb-3">
            Corrected precipitation (PRECTOTCORR) across the selected window
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly_seasonal}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#68766B' }} />
                <YAxis unit=" mm" tick={{ fontSize: 11, fill: '#68766B' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="total_rainfall_mm" name="Monthly Rainfall (mm)" fill="#3186C8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Humidity, Solar Radiation & Seasonal Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="agri-card p-5">
          <h3 className="text-sm font-semibold text-[#164B35]">Relative Humidity Trend (%)</h3>
          <p className="text-xs text-[#68766B] mb-3">Daily RH2M observations</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#68766B' }} minTickGap={30} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#68766B' }} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="humidity_pct" name="Humidity (%)" stroke="#3186C8" fill="#55A9D6" fillOpacity={0.28} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="agri-card p-5">
          <h3 className="text-sm font-semibold text-[#164B35]">Solar Radiation (kWh/m²/day)</h3>
          <p className="text-xs text-[#68766B] mb-3">Surface shortwave irradiance</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#68766B' }} minTickGap={30} />
                <YAxis tick={{ fontSize: 11, fill: '#68766B' }} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="solar_radiation" name="Solar (kWh/m²)" stroke="#55A9D6" fill="#3186C8" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="agri-card p-5">
          <h3 className="text-sm font-semibold text-[#164B35]">Seasonal Weather Comparison</h3>
          <p className="text-xs text-[#68766B] mb-3">Kharif vs. Rabi vs. Summer</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={seasonalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis dataKey="season" tick={{ fontSize: 11, fill: '#243329' }} />
                <YAxis tick={{ fontSize: 11, fill: '#68766B' }} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="total_rainfall_mm" name="Rainfall (mm)" fill="#3186C8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avg_humidity_pct" name="Humidity (%)" fill="#55A9D6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
