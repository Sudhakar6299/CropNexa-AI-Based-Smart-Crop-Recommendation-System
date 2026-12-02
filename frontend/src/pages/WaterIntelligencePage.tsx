import React, { useEffect, useState } from 'react';
import {
  Droplets,
  CloudRain,
  Waves,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  Sliders,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Sankey,
} from 'recharts';
import { api } from '../api/client';
import { KpiCard, LoadingSkeleton, StatusBadge, EmptyStateCard } from '../components/common/StateViews';
import { TechnicalDetails } from '../components/common/TechnicalDetails';
import type { WaterResponse } from '../types';

interface WaterIntelligencePageProps {
  selectedState: string;
  selectedDistrict: string | null;
  selectedSeason: string;
}

const CROP_OPTIONS = [
  'Rice', 'Wheat', 'Maize', 'Sugarcane', 'Cotton', 'Soybean',
  'Groundnut', 'Jowar (Sorghum)', 'Bajra (Pearl Millet)', 'Chickpea (Gram)',
  'Arhar/Tur (Pigeonpea)', 'Rapeseed & Mustard', 'Potato', 'Banana',
];

const SOURCE_LABELS: Record<string, string> = {
  Rainfall: 'Rainwater',
  'Farm Pond': 'Farm Pond',
  Canal: 'Canal',
  Borewell: 'Borewell',
  'Open Well': 'Open Well',
};

export const WaterIntelligencePage: React.FC<WaterIntelligencePageProps> = ({
  selectedState,
  selectedDistrict,
  selectedSeason,
}) => {
  const [cropName, setCropName] = useState('Rice');
  const [farmPondMm, setFarmPondMm] = useState(0);
  const [canalMm, setCanalMm] = useState(0);
  const [borewellMm, setBorewellMm] = useState(0);
  const [openWellMm, setOpenWellMm] = useState(0);

  const [data, setData] = useState<WaterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWater = () => {
    setLoading(true);
    setError(null);
    api
      .getWater({
        state_name: selectedState,
        district_name: selectedDistrict,
        crop_name: cropName,
        season: selectedSeason,
        farm_pond_mm: farmPondMm,
        canal_mm: canalMm,
        borewell_mm: borewellMm,
        open_well_mm: openWellMm,
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWater();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedState, selectedDistrict, selectedSeason, cropName]);

  const gw = data?.groundwater_context;

  return (
    <div className="space-y-6">
      {/* SMART WATER PLANNER Controls */}
      <div className="agri-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#3186C8]" />
              <h2 className="text-base font-bold uppercase tracking-wide text-[#164B35]">
                SMART WATER PLANNER
              </h2>
            </div>
            <p className="text-xs text-[#68766B] mt-0.5">
              Compare local rainwater and your available irrigation sources against crop water requirements.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#243329]">Target Crop:</label>
            <select
              aria-label="Target Crop for Water Assessment"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg"
            >
              {CROP_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="p-3 rounded-xl bg-[#F5F8F2] border border-[#E4EAE2]">
            <div className="text-[11px] font-semibold text-[#3186C8]">1. Rainwater (Measured)</div>
            <div className="text-sm font-bold text-[#243329] mt-1">
              {data?.sources[0]?.availability_mm ?? 'N/A'} mm
            </div>
            <div className="text-[10px] text-[#68766B]">From local rainfall data</div>
          </div>

          {[
            { label: '2. Farm Pond (mm)', val: farmPondMm, setter: setFarmPondMm },
            { label: '3. Canal (mm)', val: canalMm, setter: setCanalMm },
            { label: '4. Borewell (mm)', val: borewellMm, setter: setBorewellMm },
            { label: '5. Open Well (mm)', val: openWellMm, setter: setOpenWellMm },
          ].map((inp) => (
            <div key={inp.label}>
              <label className="block text-[11px] font-semibold text-[#68766B] mb-1">
                {inp.label}
              </label>
              <input
                type="number"
                min={0}
                max={2000}
                step={25}
                value={inp.val}
                onChange={(e) => inp.setter(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 text-xs bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg text-[#243329] focus:outline-none focus:ring-2 focus:ring-[#3186C8]/30 focus:bg-white"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-[#E4EAE2] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#68766B]">
            Note: Enter your estimated irrigation depth (mm) if available. Groundwater depth alone does not show borewell water output.
          </p>
          <button
            type="button"
            onClick={fetchWater}
            className="px-5 py-2.5 rounded-xl bg-[#3186C8] text-white text-xs font-bold uppercase tracking-wide hover:bg-[#22679E] transition shadow-sm"
          >
            CALCULATE WATER NEEDS
          </button>
        </div>
      </div>

      {loading && <LoadingSkeleton rows={2} />}
      {error && !loading && <EmptyStateCard title="Water Calculation Error" message={error} icon="alert" />}

      {data && !loading && (
        <>
          {/* Farmer-Friendly Recommendation Alert */}
          <div
            className={`rounded-xl border px-4 py-3.5 flex items-start gap-3 text-xs ${
              data.estimated_deficit_mm > 0
                ? 'bg-[#FFFBF2] border-[#E6A23C]/40 text-[#7A500B]'
                : 'bg-[#F0F9F3] border-[#237A4B]/30 text-[#164B35]'
            }`}
          >
            {data.estimated_deficit_mm > 0 ? (
              <AlertTriangle className="w-4 h-4 text-[#E6A23C] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#237A4B] shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-bold">Water Advisory for {data.crop_name}: </span>
              {data.estimated_deficit_mm > 0
                ? `Your available water (${data.total_available_mm} mm) may not be sufficient for ${data.crop_name} (${data.crop_water_demand_mm} mm needed). Consider adding ${data.estimated_deficit_mm} mm of irrigation or choosing a crop with lower water requirements.`
                : `Your available water (${data.total_available_mm} mm) covers the estimated water needed by ${data.crop_name} (${data.crop_water_demand_mm} mm).`}
            </div>
          </div>

          {/* 4 Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              title="Water Available"
              value={data.total_available_mm}
              unit="mm"
              description="Rainwater + your entered irrigation sources"
              icon={Droplets}
              accent="blue"
            />
            <KpiCard
              title="Water Needed by Crop"
              value={data.crop_water_demand_mm}
              unit="mm"
              description={`Seasonal water need for ${data.crop_name} (${data.season})`}
              icon={CloudRain}
              accent="blue"
            />
            <KpiCard
              title="Extra Water Needed"
              value={data.estimated_deficit_mm}
              unit="mm"
              description={
                data.estimated_deficit_mm > 0
                  ? 'Additional irrigation needed to avoid crop stress'
                  : 'No extra irrigation deficit estimated'
              }
              icon={Waves}
              accent={data.estimated_deficit_mm > 150 ? 'red' : data.estimated_deficit_mm > 0 ? 'amber' : 'green'}
            />
            <KpiCard
              title="Groundwater Level"
              value={gw?.mean_depth_m ?? 'N/A'}
              unit={gw?.mean_depth_m !== null ? 'm below ground' : ''}
              description={
                gw?.data_available
                  ? `Measured across ${gw.station_count} monitoring wells`
                  : 'No local groundwater well records found'
              }
              icon={Gauge}
              accent="blue"
            />
          </div>

          {/* 5 Water Source Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {data.sources.map((src) => (
              <div key={src.source_name} className="agri-card p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#164B35]">
                      {SOURCE_LABELS[src.source_name] || src.source_name}
                    </h3>
                    <StatusBadge
                      status={
                        src.measurement_type.startsWith('Measured')
                          ? 'Measured Data'
                          : src.measurement_type === 'Farmer-Entered'
                          ? 'Farmer-Entered'
                          : src.measurement_type === 'Unavailable'
                          ? 'Unavailable'
                          : 'Modelled Estimate'
                      }
                    />
                  </div>
                  <div className="mt-2.5 text-2xl font-bold text-[#3186C8] tabular-nums">
                    {src.availability_mm !== null ? `${src.availability_mm} mm` : 'N/A'}
                  </div>
                  <p className="text-xs font-medium text-[#243329] mt-1">{src.status}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#E4EAE2] text-[11px] text-[#68766B]">
                  {src.details}
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Chart + Sankey Water Flow */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="agri-card p-5">
              <h3 className="text-sm font-semibold text-[#164B35]">
                Water Available vs. Water Needed by Crops
              </h3>
              <p className="text-xs text-[#68766B] mb-3">
                Compare your available water ({data.total_available_mm} mm) against major crops
              </p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.crop_comparison.slice(0, 10)} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                    <XAxis type="number" unit=" mm" tick={{ fontSize: 11, fill: '#68766B' }} />
                    <YAxis type="category" dataKey="crop_name" width={115} tick={{ fontSize: 11, fill: '#243329' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="water_req_mm" name="Water Needed (mm)" fill="#3186C8" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="deficit_mm" name="Extra Water Needed (mm)" fill="#E6A23C" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="agri-card p-5">
              <h3 className="text-sm font-semibold text-[#164B35]">
                Water Flow to {data.crop_name} (Sankey View)
              </h3>
              <p className="text-xs text-[#68766B] mb-3">
                Shows how each water source contributes toward crop water demand
              </p>
              {data.sankey.links.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <Sankey
                      data={data.sankey}
                      nodePadding={26}
                      margin={{ top: 10, right: 120, bottom: 10, left: 10 }}
                      link={{ stroke: '#55A9D6', strokeOpacity: 0.45 }}
                      node={{ fill: '#3186C8', stroke: '#164B35', strokeWidth: 1 }}
                    >
                      <Tooltip
                        formatter={(v: number) => `${v} mm`}
                        contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                      />
                    </Sankey>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyStateCard
                  title="No Water Flow Data"
                  message="Enter irrigation quantities or check weather observations to view water flows."
                />
              )}
            </div>
          </div>

          <TechnicalDetails>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#243329]">
              <div className="p-3.5 rounded-xl bg-[#F5F8F2] border border-[#E4EAE2]">
                <div className="font-semibold text-[#164B35] mb-1">CGWB Hydrogeological Context</div>
                <p className="text-[#68766B] leading-relaxed">
                  {gw?.aquifer_note || 'No CGWB well records matched for this district.'}
                </p>
                {gw?.data_available && (
                  <p className="mt-2 text-[#243329]">
                    Pre-monsoon (May): <strong>{gw.pre_monsoon_depth_m ?? 'N/A'} m</strong> · Post-monsoon (Nov):{' '}
                    <strong>{gw.post_monsoon_depth_m ?? 'N/A'} m</strong> · Specific Yield:{' '}
                    <strong>{gw.specific_yield_pct ?? 'N/A'}%</strong>
                  </p>
                )}
              </div>
              <div className="p-3.5 rounded-xl bg-[#F5F8F2] border border-[#E4EAE2]">
                <div className="font-semibold text-[#164B35] mb-1">Data Provenance & Separation Rules</div>
                <ul className="space-y-1 text-[#68766B] list-disc pl-4">
                  <li><strong>Measured Data</strong>: NASA POWER gross rainfall & CGWB well depths (`m bgl`).</li>
                  <li><strong>Modelled Estimate</strong>: Effective root-zone rainwater (`0.72` retention factor).</li>
                  <li><strong>Farmer-Entered Values</strong>: Farm pond, canal, borewell, and open-well irrigation mm.</li>
                </ul>
              </div>
            </div>
          </TechnicalDetails>
        </>
      )}
    </div>
  );
};
