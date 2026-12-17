import React, { useEffect, useState } from 'react';
import { BarChart3, Wheat, TrendingUp, Map, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  BarChart,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '../api/client';
import { KpiCard, LoadingSkeleton, EmptyStateCard, StatusBadge } from '../components/common/StateViews';
import { useLanguage } from '../i18n/LanguageContext';
import type { HistoricalInsightsResponse } from '../types';

interface HistoricalInsightsPageProps {
  selectedState: string;
  selectedDistrict: string | null;
}

export const HistoricalInsightsPage: React.FC<HistoricalInsightsPageProps> = ({
  selectedState,
  selectedDistrict,
}) => {
  const { t, tCrop, tSeason } = useLanguage();
  const [cropFilter, setCropFilter] = useState<string>('All Crops');
  const [seasonFilter, setSeasonFilter] = useState<string>('All Seasons');
  const [yearFilter, setYearFilter] = useState<string>('All Years');

  const [data, setData] = useState<HistoricalInsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getHistoricalCrops({
        state_name: selectedState,
        district_name: selectedDistrict,
        crop_name: cropFilter,
        season: seasonFilter,
        year: yearFilter,
      })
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
  }, [selectedState, selectedDistrict, cropFilter, seasonFilter, yearFilter]);

  if (loading) return <LoadingSkeleton rows={3} />;
  if (error) return <EmptyStateCard title="Historical Data Error" message={error} icon="alert" />;

  const s = data?.summary;

  return (
    <div className="space-y-6">
      {/* Interactive Filter Bar */}
      <div className="agri-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by Crop"
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg"
          >
            <option value="All Crops">{t('allCrops')}</option>
            {data?.filters.crops.map((c) => (
              <option key={c} value={c}>{tCrop(c)}</option>
            ))}
          </select>

          <select
            aria-label="Filter by Season"
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg"
          >
            <option value="All Seasons">{t('allSeasons')}</option>
            {data?.filters.seasons.map((sn) => (
              <option key={sn} value={sn}>{tSeason(sn)}</option>
            ))}
          </select>

          <select
            aria-label="Filter by Year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg"
          >
            <option value="All Years">{t('allYears')}</option>
            {data?.filters.years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <StatusBadge status="MoAFW APY + UPAG (1997–2025)" tone="green" />
      </div>

      {/* Scientific Caveat */}
      <div className="rounded-xl border border-[#E4EAE2] bg-white px-4 py-2.5 flex items-center gap-2 text-xs text-[#68766B]">
        <Info className="w-4 h-4 text-[#237A4B] shrink-0" />
        <span>
          Historical cultivation reflects past farmer adoption, MSP, and irrigation access—not sole proof of optimal agronomic suitability.
        </span>
      </div>

      {!data || !data.data_available ? (
        <EmptyStateCard
          title="No Historical Records Match Filters"
          message="Try clearing the crop, season, or year filter for this district."
        />
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              title={t('totalProduction')}
              value={(s!.total_production_tonnes / 1_000_000).toFixed(2)}
              unit="M Tonnes"
              description={`${s!.total_records.toLocaleString()} records`}
              icon={Wheat}
              accent="green"
            />
            <KpiCard
              title={t('cultivatedArea')}
              value={(s!.total_area_ha / 1_000_000).toFixed(2)}
              unit="M Hectares"
              description={`${s!.year_span || 'N/A'}`}
              icon={Map}
              accent="brown"
            />
            <KpiCard
              title={t('weightedMeanYield')}
              value={s!.avg_yield_t_ha ?? 'N/A'}
              unit="Tonnes/Ha"
              description="SUM(production) / SUM(area)"
              icon={TrendingUp}
              accent="green"
            />
            <KpiCard
              title={t('leadingCrop')}
              value={s!.top_crop ? tCrop(s!.top_crop) : 'N/A'}
              description={t('leadingCrop')}
              icon={BarChart3}
              accent="amber"
            />
          </div>

          {/* Yearly Production + Yield Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="agri-card p-5">
              <h3 className="text-sm font-semibold text-[#164B35]">
                Historical Production & Yield Trend
              </h3>
              <p className="text-xs text-[#68766B] mb-3">
                Annual reported tonnage (bars) vs. average yield in Tonnes/Ha (line)
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.yearly_trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                    <XAxis dataKey="year" tick={{ fontSize: 10, fill: '#68766B' }} minTickGap={20} />
                    <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#68766B' }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#164B35' }} unit=" t/ha" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar yAxisId="left" dataKey="production_tonnes" name="Production (Tonnes)" fill="#68A96B" radius={[4, 4, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="avg_yield_t_ha" name="Avg Yield (t/ha)" stroke="#164B35" strokeWidth={2.2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="agri-card p-5">
              <h3 className="text-sm font-semibold text-[#164B35]">
                Area Cultivated vs. Production (Top Crops)
              </h3>
              <p className="text-xs text-[#68766B] mb-3">
                Comparing cultivated area (ha) against total production (tonnes)
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                    <XAxis
                      type="number"
                      dataKey="area_ha"
                      name="Area (ha)"
                      tick={{ fontSize: 10, fill: '#68766B' }}
                    />
                    <YAxis
                      type="number"
                      dataKey="production_tonnes"
                      name="Production (t)"
                      tick={{ fontSize: 10, fill: '#68766B' }}
                    />
                    <ZAxis type="number" dataKey="avg_yield_t_ha" range={[60, 320]} name="Yield (t/ha)" />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      formatter={(val: any, name: any) => [Number(val).toLocaleString(), name]}
                      contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                    />
                    <Scatter name="Crops" data={data.crop_comparison} fill="#237A4B" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Seasonal, District, and State Comparisons */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="agri-card p-5">
              <h3 className="text-sm font-semibold text-[#164B35]">Seasonal Performance</h3>
              <p className="text-xs text-[#68766B] mb-3">Yield (t/ha) across agricultural seasons</p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.seasonal_performance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                    <XAxis dataKey="season" tick={{ fontSize: 10, fill: '#243329' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#68766B' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }} />
                    <Bar dataKey="avg_yield_t_ha" name="Avg Yield (t/ha)" fill="#237A4B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="agri-card p-5">
              <h3 className="text-sm font-semibold text-[#164B35]">District Comparison</h3>
              <p className="text-xs text-[#68766B] mb-3">Top producing districts in current scope</p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.district_comparison.slice(0, 8)} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#68766B' }} />
                    <YAxis type="category" dataKey="district_name" width={95} tick={{ fontSize: 10, fill: '#243329' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }} />
                    <Bar dataKey="production_tonnes" name="Production (t)" fill="#68A96B" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="agri-card p-5">
              <h3 className="text-sm font-semibold text-[#164B35]">State-Level Comparison</h3>
              <p className="text-xs text-[#68766B] mb-3">Leading states for selected crop/season/year</p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.state_comparison.slice(0, 8)} layout="vertical" margin={{ left: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#68766B' }} />
                    <YAxis type="category" dataKey="state_name" width={100} tick={{ fontSize: 10, fill: '#243329' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }} />
                    <Bar dataKey="production_tonnes" name="Production (t)" fill="#A8794F" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
