import React, { useEffect, useState } from 'react';
import {
  Layers,
  CloudRain,
  Droplets,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { api } from '../api/client';
import { KpiCard, LoadingSkeleton, StatusBadge, EmptyStateCard } from '../components/common/StateViews';
import { IndiaMap } from '../components/map/IndiaMap';
import type { DistrictSummary, LanguageCode, PageId, StateSummary } from '../types';
import { t } from '../i18n/translations';

interface DashboardPageProps {
  states: StateSummary[];
  districts: DistrictSummary[];
  selectedState: string;
  selectedDistrict: string | null;
  selectedSeason: string;
  language: LanguageCode;
  onSelectState: (s: string) => void;
  onSelectDistrict: (d: string | null) => void;
  onNavigate: (page: PageId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  states,
  districts,
  selectedState,
  selectedDistrict,
  selectedSeason,
  language,
  onSelectState,
  onSelectDistrict,
  onNavigate,
}) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getOverview(selectedState, selectedDistrict, selectedSeason)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedState, selectedDistrict, selectedSeason]);

  if (loading) return <LoadingSkeleton rows={3} />;
  if (error || !data) {
    return (
      <EmptyStateCard
        title="Unable to load farm overview"
        message={error || 'Backend overview endpoint returned no data.'}
        icon="alert"
      />
    );
  }

  const cov = data.coverage_summary || {};
  const soil = data.soil_summary || {};
  const weather = data.weather_summary || {};
  const water = data.water_summary || {};
  const recs = data.recommendations || [];
  const topCrop = recs[0];

  const phNutrient = soil.nutrients?.find((n: any) => n.nutrient_name === 'pH');
  const nNutrient = soil.nutrients?.find((n: any) => n.nutrient_name === 'Nitrogen');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#164B35] to-[#237A4B] text-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(22,75,53,0.16)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D3EBD9] font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome to KrishiDrishti AI</span>
            <span>·</span>
            <MapPin className="w-3.5 h-3.5" />
            <span>{selectedDistrict ? `${selectedDistrict}, ${selectedState}` : selectedState}</span>
            <span>·</span>
            <span>{selectedSeason} Season</span>
            {data.scope?.district_meta?.lgd_district_code && (
              <>
                <span>·</span>
                <span>LGD: {data.scope.district_meta.lgd_district_code}</span>
              </>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold mt-1.5">
            {topCrop
              ? `Best Crop Match: ${topCrop.crop_name} (${topCrop.suitability_score_pct}% Crop Suitability)`
              : 'All-India Smart Farming Overview'}
          </h2>
          <p className="text-xs sm:text-sm text-[#E4F2E7] mt-1 max-w-2xl">
            {topCrop
              ? `Soil Match is ${topCrop.soil_suitability_pct}% and Weather Match is ${topCrop.weather_suitability_pct}%. Click below to customize your field & irrigation details.`
              : 'Combining authentic Soil Health Card records, NASA POWER climate observations, groundwater levels, and AI crop guidance.'}
          </p>
        </div>
        <button
          onClick={() => onNavigate('recommendation')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#164B35] text-xs font-bold hover:bg-[#F5F8F2] transition shrink-0 self-start md:self-center shadow-sm"
        >
          Find Best Crops
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="India-Wide Coverage"
          value={`${cov.shc_covered_districts || 0}`}
          unit={`/ ${cov.total_districts_tracked || 0} districts`}
          description={`${cov.total_states_and_uts || 36} States & UTs · ${cov.complete_districts || 0} full multi-source districts`}
          icon={MapPin}
          accent="green"
        />
        <KpiCard
          title={t(language, 'soilHealthSummary')}
          value={phNutrient?.estimated_value ?? 'N/A'}
          unit={phNutrient ? `pH (${phNutrient.dominant_level})` : ''}
          description={
            soil.data_available
              ? `Nitrogen is mostly ${nNutrient?.dominant_level || 'N/A'} (${soil.total_samples?.toLocaleString()} lab samples)`
              : 'Soil lab records unavailable here'
          }
          icon={Layers}
          accent="brown"
        />
        <KpiCard
          title={t(language, 'weatherSummary')}
          value={weather.summary?.total_rainfall_mm ?? 'N/A'}
          unit={weather.summary?.total_rainfall_mm !== null ? 'mm / yr' : ''}
          description={
            weather.data_available
              ? `Avg ${weather.summary.avg_temp_c} °C · ${weather.summary.avg_humidity_pct}% humidity · ${weather.summary.rainy_days} rainy days`
              : 'Weather observations unavailable'
          }
          icon={CloudRain}
          accent="blue"
        />
        <KpiCard
          title={t(language, 'waterSummary')}
          value={`${water.water_suitability_pct ?? 0}%`}
          unit="rainwater match"
          description={
            water.groundwater_context?.data_available
              ? `Groundwater level: ${water.groundwater_context.mean_depth_m} m below ground`
              : 'No local groundwater well records found'
          }
          icon={Droplets}
          accent={water.water_suitability_pct >= 70 ? 'blue' : 'amber'}
        />
      </div>

      {/* Main Split: India Map + Top Recommended Crops */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <IndiaMap
            states={states}
            districts={districts}
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            onSelectState={onSelectState}
            onSelectDistrict={onSelectDistrict}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="agri-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-semibold text-[#164B35]">
                  {t(language, 'top3Crops')}
                </h3>
                <p className="text-xs text-[#68766B]">
                  {t(language, 'suitabilityScore')} vs. {t(language, 'modelProbability')}
                </p>
              </div>
              <button
                onClick={() => onNavigate('recommendation')}
                className="text-xs font-semibold text-[#237A4B] hover:underline"
              >
                Open Planner →
              </button>
            </div>

            <div className="space-y-3">
              {recs.map((crop: any) => (
                <div
                  key={crop.crop_name}
                  className="p-3 rounded-xl border border-[#E4EAE2] bg-[#FAFDF9] flex items-center gap-3.5"
                >
                  <img
                    src={crop.image_url}
                    alt={crop.crop_name}
                    className="w-12 h-12 rounded-xl border border-[#E4EAE2] bg-white shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#243329] truncate">
                        #{crop.rank} {crop.crop_name}
                      </span>
                      <span className="text-xs font-bold text-[#237A4B] tabular-nums">
                        {crop.suitability_score_pct}% Match
                      </span>
                    </div>
                    <div className="mt-1.5 w-full h-2 rounded-full bg-[#E4EAE2] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#237A4B]"
                        style={{ width: `${crop.suitability_score_pct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#68766B]">
                      <span>AI Confidence: {crop.model_probability_pct}%</span>
                      <span>Water Needed: {crop.water_req_mm} mm</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="agri-card p-5 flex-1">
            <h3 className="text-base font-semibold text-[#164B35] mb-3">
              Recent Agricultural Insights
            </h3>
            <div className="space-y-2.5">
              {(data.insights || []).map((ins: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-[#E4EAE2] bg-white flex items-start gap-2.5"
                >
                  {ins.severity === 'amber' ? (
                    <AlertTriangle className="w-4 h-4 text-[#E6A23C] shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#237A4B] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#68766B]">
                      {ins.category}
                    </span>
                    <p className="text-xs text-[#243329] mt-0.5 leading-relaxed">{ins.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="agri-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-[#164B35]">
                Monthly Rainfall Pattern
              </h3>
              <p className="text-xs text-[#68766B]">Satellite-based monthly rainfall (mm)</p>
            </div>
            <StatusBadge status="NASA POWER" tone="blue" />
          </div>
          {weather.monthly_seasonal?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weather.monthly_seasonal}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#68766B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#68766B' }} unit=" mm" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      borderColor: '#E4EAE2',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total_rainfall_mm"
                    name="Rainfall (mm)"
                    stroke="#3186C8"
                    fill="#55A9D6"
                    fillOpacity={0.28}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyStateCard
              title="Rainfall records unavailable"
              message="Connect to retrieve historical NASA POWER rainfall trends."
            />
          )}
        </div>

        <div className="agri-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-[#164B35]">
                Commonly Grown Crops Nearby (2018+)
              </h3>
              <p className="text-xs text-[#68766B]">
                Reported cultivated area (hectares)
              </p>
            </div>
            <StatusBadge status="MoAFW Records" tone="green" />
          </div>
          {data.recent_top_crops?.length ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.recent_top_crops} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#68766B' }} />
                  <YAxis
                    type="category"
                    dataKey="crop_name"
                    width={100}
                    tick={{ fontSize: 11, fill: '#243329' }}
                  />
                  <Tooltip
                    formatter={(v: number) => `${v.toLocaleString()} ha`}
                    contentStyle={{
                      backgroundColor: '#fff',
                      borderColor: '#E4EAE2',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="area_ha" name="Cultivated Area (ha)" fill="#237A4B" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyStateCard
              title="No crop history records"
              message="No historical production records matched for this district."
            />
          )}
        </div>
      </div>
    </div>
  );
};
