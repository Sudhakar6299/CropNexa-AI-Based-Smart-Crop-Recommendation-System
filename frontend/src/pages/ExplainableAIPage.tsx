import React, { useEffect, useState } from 'react';
import { Layers, CloudRain, Droplets, Sprout, Info, ShieldCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
} from 'recharts';
import { api } from '../api/client';
import { LoadingSkeleton, StatusBadge, EmptyStateCard } from '../components/common/StateViews';
import { TechnicalDetails } from '../components/common/TechnicalDetails';
import type { ExplainableAIResponse, RecommendationResponse } from '../types';

interface ExplainableAIPageProps {
  selectedState: string;
  selectedDistrict: string | null;
  selectedSeason: string;
}

export const ExplainableAIPage: React.FC<ExplainableAIPageProps> = ({
  selectedState,
  selectedDistrict,
  selectedSeason,
}) => {
  const [xai, setXai] = useState<ExplainableAIResponse | null>(null);
  const [rec, setRec] = useState<RecommendationResponse | null>(null);
  const [selectedRankIdx, setSelectedRankIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.getXaiSummary(),
      api.recommendCrops({
        state_name: selectedState,
        district_name: selectedDistrict,
        season: selectedSeason,
        model_choice: 'ensemble',
      }),
    ])
      .then(([xaiRes, recRes]) => {
        if (active) {
          setXai(xaiRes);
          setRec(recRes);
          setSelectedRankIdx(0);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedState, selectedDistrict, selectedSeason]);

  if (loading) return <LoadingSkeleton rows={3} />;
  if (!xai) return <EmptyStateCard title="Explanation data unavailable" message="Could not load crop explanation summary." icon="alert" />;

  const activeRec = rec?.recommendations[selectedRankIdx];

  return (
    <div className="space-y-6">
      {/* Crop Selector Pills */}
      {rec && activeRec && (
        <div className="agri-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold uppercase tracking-wide text-[#164B35]">
                WHY THIS CROP?
              </h2>
              <p className="text-xs text-[#68766B] mt-0.5">
                Simple breakdown for{' '}
                <span className="font-semibold text-[#243329]">
                  {selectedDistrict ? `${selectedDistrict}, ${selectedState}` : selectedState} ({selectedSeason})
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {rec.recommendations.map((r, idx) => (
                <button
                  key={r.crop_name}
                  onClick={() => setSelectedRankIdx(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                    selectedRankIdx === idx
                      ? 'bg-[#237A4B] text-white border-[#237A4B] shadow-sm'
                      : 'bg-[#F5F8F2] text-[#243329] border-[#E4EAE2] hover:bg-[#E7F0E4]'
                  }`}
                >
                  #{r.rank} {r.crop_name} ({r.suitability_score_pct}%)
                </button>
              ))}
            </div>
          </div>

          {/* 4 Plain-Language Farmer Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#FAFDF9] border border-[#E4EAE2] flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#A8794F]/15 text-[#A8794F] shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#164B35]">Why the Soil Supports {activeRec.crop_name}</h3>
                <p className="text-xs text-[#243329] mt-1 leading-relaxed">
                  Soil Match is <strong>{activeRec.soil_suitability_pct}%</strong>.{' '}
                  {activeRec.soil_suitability_pct >= 75
                    ? `Your local Nitrogen, Phosphorus, Potassium, and pH levels are well-suited for ${activeRec.crop_name}.`
                    : `Your soil partially supports ${activeRec.crop_name}; applying balanced fertilizer based on your Soil Health Card will help.`}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFDF9] border border-[#E4EAE2] flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#55A9D6]/15 text-[#3186C8] shrink-0">
                <CloudRain className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#164B35]">Why the Weather is Suitable</h3>
                <p className="text-xs text-[#243329] mt-1 leading-relaxed">
                  Weather Match is <strong>{activeRec.weather_suitability_pct}%</strong>.{' '}
                  {activeRec.weather_suitability_pct >= 75
                    ? `Local temperature (${rec.input_profile.temperature} °C) and humidity (${rec.input_profile.humidity}%) align well with ${selectedSeason} growing needs.`
                    : `Temperature or seasonal timing is moderately suitable; monitor local sowing windows.`}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFDF9] border border-[#E4EAE2] flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#3186C8]/15 text-[#3186C8] shrink-0">
                <Droplets className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#164B35]">Is Rainfall Sufficient?</h3>
                <p className="text-xs text-[#243329] mt-1 leading-relaxed">
                  Water Match is <strong>{activeRec.water_suitability_pct}%</strong> against a crop water need of{' '}
                  <strong>{activeRec.water_req_mm} mm</strong>.{' '}
                  {activeRec.water_suitability_pct >= 75
                    ? 'Local rainfall largely covers this crop’s moisture requirement.'
                    : 'Rainfall alone may not be enough for full yield.'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFDF9] border border-[#E4EAE2] flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#237A4B]/15 text-[#237A4B] shrink-0">
                <Sprout className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#164B35]">Additional Irrigation Guidance</h3>
                <p className="text-xs text-[#243329] mt-1 leading-relaxed">
                  {activeRec.water_suitability_pct >= 75
                    ? 'Supplemental irrigation is only needed during prolonged dry spells.'
                    : 'Additional irrigation from a farm pond, canal, borewell, or open well is recommended—check Smart Water Planner.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Technical Details (SHAP & Validation) for Evaluators & Faculty */}
      <TechnicalDetails title="Technical Details: SHAP Feature Contributions & Model Validation (For Evaluators & Faculty)">
        <div className="rounded-xl border border-[#E6A23C]/40 bg-[#FFFBF2] px-4 py-3 flex items-start gap-2.5 text-xs text-[#6B4A10]">
          <Info className="w-4 h-4 text-[#E6A23C] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Scientific Interpretation Notice: </span>
            {xai.methodology_disclaimer}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { name: 'Random Forest Classifier', m: xai.models.random_forest },
            { name: 'XGBoost Classifier', m: xai.models.xgboost },
          ].map((item) => (
            <div key={item.name} className="p-4 rounded-xl border border-[#E4EAE2] bg-[#FAFDF9]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#237A4B]" />
                  <h4 className="text-xs font-semibold text-[#164B35]">{item.name}</h4>
                </div>
                <StatusBadge status={item.m.validation_scheme} tone="green" />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                <div>
                  <div className="text-[11px] text-[#68766B]">Top-3 Hit Rate</div>
                  <div className="font-bold text-[#237A4B]">{(item.m.top3_hit_rate * 100).toFixed(1)}%</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#68766B]">Macro-F1</div>
                  <div className="font-bold text-[#243329]">{item.m.cv_macro_f1.toFixed(3)}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#68766B]">Balanced Acc.</div>
                  <div className="font-bold text-[#243329]">{(item.m.cv_balanced_accuracy * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {activeRec && (
          <div>
            <h4 className="text-xs font-semibold text-[#164B35] mb-2">
              Local SHAP Feature Contributions for {activeRec.crop_name}
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeRec.shap_contributions} layout="vertical" margin={{ left: 32 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#68766B' }} />
                  <YAxis type="category" dataKey="label" width={120} tick={{ fontSize: 11, fill: '#243329' }} />
                  <Tooltip
                    formatter={(v: number) => [v.toFixed(4), 'SHAP Contribution']}
                    contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                  />
                  <Bar dataKey="shap_value" radius={[4, 4, 4, 4]}>
                    {activeRec.shap_contributions.map((c, idx) => (
                      <Cell key={idx} fill={c.shap_value >= 0 ? '#237A4B' : '#D9534F'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div>
          <h4 className="text-xs font-semibold text-[#164B35] mb-2">
            Global Feature Importance (Mean |SHAP| vs. RF & XGBoost)
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={xai.global_feature_importance} layout="vertical" margin={{ left: 32 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#68766B' }} />
                <YAxis type="category" dataKey="label" width={135} tick={{ fontSize: 11, fill: '#243329' }} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="mean_abs_shap" name="Mean |SHAP|" fill="#237A4B" radius={[0, 4, 4, 0]} />
                <Bar dataKey="rf_importance" name="RF Importance" fill="#68A96B" radius={[0, 4, 4, 0]} />
                <Bar dataKey="xgb_importance" name="XGB Importance" fill="#3186C8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </TechnicalDetails>
    </div>
  );
};
