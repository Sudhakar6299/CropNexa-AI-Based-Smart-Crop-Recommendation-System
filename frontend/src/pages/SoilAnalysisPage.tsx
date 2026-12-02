import React, { useEffect, useState } from 'react';
import { Layers, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '../api/client';
import { LoadingSkeleton, EmptyStateCard, StatusBadge } from '../components/common/StateViews';
import type { NutrientMetric, SoilResponse } from '../types';

interface SoilAnalysisPageProps {
  selectedState: string;
  selectedDistrict: string | null;
}

const PhGauge: React.FC<{ ph: number | null; status: string }> = ({ ph, status }) => {
  const clamped = ph !== null ? Math.max(4.0, Math.min(9.5, ph)) : 7.0;
  const pct = ((clamped - 4.0) / 5.5) * 100;
  return (
    <div className="agri-card p-5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-[#164B35]">Soil pH Reaction Gauge</h3>
        <StatusBadge status={status} />
      </div>
      <div className="mt-4">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-3xl font-bold text-[#243329] tabular-nums">
            {ph !== null ? ph.toFixed(2) : 'N/A'}
          </span>
          <span className="text-xs text-[#68766B]">ICAR Optimal Neutral Band: 6.5 – 7.5</span>
        </div>
        <div className="relative h-4 rounded-full overflow-hidden flex border border-[#E4EAE2]">
          <div className="w-[45%] bg-[#E6A23C]/65" title="Acidic (<6.5)" />
          <div className="w-[18%] bg-[#237A4B]" title="Neutral (6.5 - 7.5)" />
          <div className="w-[37%] bg-[#D9534F]/70" title="Alkaline (>7.5)" />
          {ph !== null && (
            <div
              className="absolute top-0 bottom-0 w-1.5 bg-[#164B35] ring-2 ring-white rounded"
              style={{ left: `calc(${pct}% - 3px)` }}
            />
          )}
        </div>
        <div className="flex justify-between text-[11px] text-[#68766B] mt-1.5">
          <span>4.0 (Strongly Acidic)</span>
          <span>6.5–7.5 (Neutral)</span>
          <span>9.5 (Alkaline)</span>
        </div>
      </div>
    </div>
  );
};

export const SoilAnalysisPage: React.FC<SoilAnalysisPageProps> = ({
  selectedState,
  selectedDistrict,
}) => {
  const [data, setData] = useState<SoilResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getSoil(selectedState, selectedDistrict)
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
  }, [selectedState, selectedDistrict]);

  if (loading) return <LoadingSkeleton rows={3} />;
  if (error) return <EmptyStateCard title="Error loading soil data" message={error} icon="alert" />;
  if (!data || !data.data_available) {
    return (
      <EmptyStateCard
        title="Soil Health Card Data Unavailable"
        message={
          data?.source_note ||
          'No Soil Health Card laboratory records were found for this district in the official dataset.'
        }
      />
    );
  }

  const macroNutrients = data.nutrients.filter((n) => n.nutrient_type === 'Macro');
  const microNutrients = data.nutrients.filter((n) => n.nutrient_type === 'Micro');
  const phMetric = data.nutrients.find((n) => n.nutrient_name === 'pH');
  const ocMetric = data.nutrients.find((n) => n.nutrient_name === 'Organic Carbon');
  const ecMetric = data.nutrients.find((n) => n.nutrient_name === 'Electrical Conductivity');

  // Build stacked distribution chart data for NPK + OC
  const stackedData = macroNutrients
    .filter((n) => ['Nitrogen', 'Phosphorus', 'Potassium', 'Organic Carbon'].includes(n.nutrient_name))
    .map((n) => {
      const getPct = (lvl: string) => n.breakdown.find((b) => b.level === lvl)?.pct ?? 0;
      return {
        name: n.nutrient_name,
        Low: getPct('Low'),
        Medium: getPct('Medium'),
        High: getPct('High'),
      };
    });

  const microChartData = microNutrients.map((n) => ({
    name: n.nutrient_name,
    Sufficient: n.breakdown.find((b) => b.level === 'Sufficient')?.pct ?? 0,
    Deficient: n.breakdown.find((b) => b.level === 'Deficient')?.pct ?? 0,
  }));

  const renderMetricCard = (n: NutrientMetric) => {
    const isWarning = ['Low', 'Deficient', 'Acidic', 'Alkaline', 'Saline'].includes(n.dominant_level || '');
    return (
      <div key={n.nutrient_name} className="agri-card p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-[#243329]">{n.nutrient_name}</h4>
              <p className="text-[11px] text-[#68766B] mt-0.5">
                {n.total_samples.toLocaleString()} lab samples
              </p>
            </div>
            <StatusBadge status={n.dominant_level || 'Unavailable'} />
          </div>

          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-[#164B35] tabular-nums">
              {n.estimated_value !== null ? n.estimated_value : 'N/A'}
            </span>
            <span className="text-xs text-[#68766B]">{n.unit}</span>
            <span className="text-[10px] text-[#68766B] ml-auto">{n.value_source}</span>
          </div>

          {/* Horizontal Breakdown Bar */}
          <div className="mt-3 h-2.5 rounded-full overflow-hidden flex bg-[#EEF3EC]">
            {n.breakdown.map((b) => {
              const col =
                b.level === 'High' || b.level === 'Sufficient' || b.level === 'Neutral' || b.level === 'Non Saline'
                  ? '#237A4B'
                  : b.level === 'Medium'
                  ? '#E6A23C'
                  : '#D9534F';
              return (
                <div
                  key={b.level}
                  style={{ width: `${b.pct}%`, backgroundColor: col }}
                  title={`${b.level}: ${b.pct}% (${b.samples.toLocaleString()} samples)`}
                />
              );
            })}
          </div>

          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#68766B]">
            {n.breakdown.map((b) => (
              <span key={b.level}>
                <strong className="text-[#243329]">{b.level}:</strong> {b.pct}%
              </span>
            ))}
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#E4EAE2] text-[11px] text-[#68766B]">
          <div className="flex items-center gap-1 font-medium text-[#243329]">
            {isWarning ? (
              <AlertTriangle className="w-3.5 h-3.5 text-[#E6A23C] shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#237A4B] shrink-0" />
            )}
            <span>Ref: {n.optimal_range}</span>
          </div>
          <p className="mt-0.5 leading-snug">{n.interpretation}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Source Attribution Banner */}
      <div className="agri-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-[#243329]">
          <Layers className="w-4 h-4 text-[#A8794F]" />
          <span>{data.source_note}</span>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={`Cycle: ${data.data_year}`} tone="brown" />
          <StatusBadge status={`${data.total_samples.toLocaleString()} Max Samples`} tone="green" />
        </div>
      </div>

      {/* Top Visuals: pH Gauge + OC & EC Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PhGauge ph={phMetric?.estimated_value ?? null} status={phMetric?.dominant_level || 'Unavailable'} />

        <div className="agri-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#164B35]">Organic Carbon (OC)</h3>
            <StatusBadge status={ocMetric?.dominant_level || 'Unavailable'} />
          </div>
          <div className="my-3">
            <div className="text-3xl font-bold text-[#A8794F] tabular-nums">
              {ocMetric?.estimated_value ?? 'N/A'} <span className="text-sm font-medium text-[#68766B]">%</span>
            </div>
            <p className="text-xs text-[#68766B] mt-1">{ocMetric?.interpretation}</p>
          </div>
          <div className="text-[11px] text-[#68766B] border-t border-[#E4EAE2] pt-2">
            Source: {ocMetric?.reference_source}
          </div>
        </div>

        <div className="agri-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#164B35]">Electrical Conductivity (EC)</h3>
            <StatusBadge status={ecMetric?.dominant_level || 'Unavailable'} />
          </div>
          <div className="my-3">
            <div className="text-3xl font-bold text-[#243329] tabular-nums">
              {ecMetric?.estimated_value ?? 'N/A'} <span className="text-sm font-medium text-[#68766B]">dS/m</span>
            </div>
            <p className="text-xs text-[#68766B] mt-1">{ecMetric?.interpretation}</p>
          </div>
          <div className="text-[11px] text-[#68766B] border-t border-[#E4EAE2] pt-2">
            Source: {ecMetric?.reference_source}
          </div>
        </div>
      </div>

      {/* Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="agri-card p-5">
          <h3 className="text-sm font-semibold text-[#164B35]">
            Macronutrient & Organic Carbon Status Distribution (%)
          </h3>
          <p className="text-xs text-[#68766B] mb-3">
            Exact Soil Health Card sample proportions (Low / Medium / High)
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stackedData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#68766B' }} />
                <YAxis type="category" dataKey="name" width={105} tick={{ fontSize: 11, fill: '#243329' }} />
                <Tooltip
                  formatter={(v: number) => `${v}%`}
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Low" stackId="a" fill="#D9534F" />
                <Bar dataKey="Medium" stackId="a" fill="#E6A23C" />
                <Bar dataKey="High" stackId="a" fill="#237A4B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="agri-card p-5">
          <h3 className="text-sm font-semibold text-[#164B35]">
            Available Micronutrient Sufficiency (%)
          </h3>
          <p className="text-xs text-[#68766B] mb-3">
            Sulphur, Zinc, Boron, Iron, Manganese & Copper SHC sufficiency rates
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={microChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#243329' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#68766B' }} />
                <Tooltip
                  formatter={(v: number) => `${v}%`}
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Sufficient" stackId="m" fill="#237A4B" />
                <Bar dataKey="Deficient" stackId="m" fill="#A8794F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* All 12 Nutrient Cards */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-base font-semibold text-[#164B35]">
            Detailed Nutrient Profile & ICAR Reference Ranges
          </h3>
          <Info className="w-4 h-4 text-[#68766B]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data.nutrients.map(renderMetricCard)}
        </div>
      </div>
    </div>
  );
};
