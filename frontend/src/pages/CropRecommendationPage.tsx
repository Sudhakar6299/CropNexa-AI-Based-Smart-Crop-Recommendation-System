import React, { useEffect, useState } from 'react';
import {
  Sprout,
  SlidersHorizontal,
  Droplets,
  MapPin,
  Sparkles,
  Info,
  RotateCcw,
  CheckCircle2,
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
  Cell,
} from 'recharts';
import { api } from '../api/client';
import { LoadingSkeleton, StatusBadge, EmptyStateCard } from '../components/common/StateViews';
import { TechnicalDetails } from '../components/common/TechnicalDetails';
import type { LanguageCode, RecommendationResponse } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface CropRecommendationPageProps {
  selectedState: string;
  selectedDistrict: string | null;
  selectedSeason: string;
  language: LanguageCode;
}

function buildFarmerWhyText(
  rec: RecommendationResponse['recommendations'][0],
  t: (key: string, vars?: Record<string, string | number>) => string,
  tCrop: (cropName: string) => string
): string {
  const soilGood = rec.soil_suitability_pct >= 70;
  const weatherGood = rec.weather_suitability_pct >= 70;
  const waterGood = rec.water_suitability_pct >= 70;

  const localizedCrop = tCrop(rec.crop_name);
  const soilSentence = t(soilGood ? 'whySoilGood' : 'whySoilPartial', { crop: localizedCrop });

  let weatherWaterKey = 'whyWeatherModWaterLow';
  if (weatherGood && waterGood) weatherWaterKey = 'whyWeatherGoodWaterGood';
  else if (weatherGood && !waterGood) weatherWaterKey = 'whyWeatherGoodWaterLow';
  else if (!weatherGood && waterGood) weatherWaterKey = 'whyWeatherModWaterGood';

  return `${soilSentence} ${t(weatherWaterKey)}`;
}

function formatGrowingCondition(
  gc: string,
  t: (key: string, vars?: Record<string, string | number>) => string,
  tSeason: (season: string) => string
): string {
  const colonIdx = gc.indexOf(':');
  if (colonIdx === -1) return gc;
  const rawLabel = gc.slice(0, colonIdx).trim();
  const rawValue = gc.slice(colonIdx + 1).trim();

  if (rawLabel === 'Optimal Temp') return `${t('optimalTemp')}: ${rawValue}`;
  if (rawLabel === 'Soil pH') return `${t('soilPh')}: ${rawValue}`;
  if (rawLabel === 'Water Demand') return `${t('waterDemand')}: ${rawValue}`;
  if (rawLabel === 'Duration') {
    const localizedValue = rawValue.replace(/\bdays\b/i, t('daysUnit'));
    return `${t('durationLabel')}: ${localizedValue}`;
  }
  if (rawLabel === 'Seasons') {
    const localizedSeasons = rawValue
      .split(',')
      .map((s) => tSeason(s.trim()))
      .join(', ');
    return `${t('seasonsLabel')}: ${localizedSeasons}`;
  }
  return gc;
}

export const CropRecommendationPage: React.FC<CropRecommendationPageProps> = ({
  selectedState,
  selectedDistrict,
  selectedSeason,
}) => {
  const { language, t, tCrop, tCropCategory, tSeason } = useLanguage();
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [locLoading, setLocLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modelChoice, setModelChoice] = useState<'ensemble' | 'random_forest' | 'xgboost'>('ensemble');

  const [inputs, setInputs] = useState({
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    ph: '',
    organic_carbon: '',
    temperature: '',
    humidity: '',
    rainfall: '',
    farm_pond_available: false,
    canal_available: false,
    borewell_available: false,
    open_well_available: false,
  });

  const runRecommendation = (customInputs = inputs, model = modelChoice) => {
    setLoading(true);
    setError(null);
    const body: Record<string, unknown> = {
      state_name: selectedState,
      district_name: selectedDistrict,
      season: selectedSeason,
      model_choice: model,
      farm_pond_available: customInputs.farm_pond_available,
      canal_available: customInputs.canal_available,
      borewell_available: customInputs.borewell_available,
      open_well_available: customInputs.open_well_available,
    };
    (['nitrogen', 'phosphorus', 'potassium', 'ph', 'organic_carbon', 'temperature', 'humidity', 'rainfall'] as const).forEach(
      (k) => {
        if (customInputs[k] !== '') {
          body[k] = Number(customInputs[k]);
        }
      }
    );
    api
      .recommendCrops(body)
      .then((res) => {
        setResult(res);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    runRecommendation();
    setLocationMessage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedState, selectedDistrict, selectedSeason, modelChoice]);

  const handleUseLocationData = async () => {
    setLocLoading(true);
    setLocationMessage(null);
    try {
      const [soilRes, wxRes] = await Promise.all([
        api.getSoil(selectedState, selectedDistrict),
        api.getWeather(selectedState, selectedDistrict, 365),
      ]);
      const getVal = (name: string) =>
        soilRes.nutrients?.find((n) => n.nutrient_name === name)?.estimated_value;

      const updated = {
        ...inputs,
        nitrogen: getVal('Nitrogen') !== undefined && getVal('Nitrogen') !== null ? String(getVal('Nitrogen')) : inputs.nitrogen,
        phosphorus: getVal('Phosphorus') !== undefined && getVal('Phosphorus') !== null ? String(getVal('Phosphorus')) : inputs.phosphorus,
        potassium: getVal('Potassium') !== undefined && getVal('Potassium') !== null ? String(getVal('Potassium')) : inputs.potassium,
        ph: getVal('pH') !== undefined && getVal('pH') !== null ? String(getVal('pH')) : inputs.ph,
        organic_carbon: getVal('Organic Carbon') !== undefined && getVal('Organic Carbon') !== null ? String(getVal('Organic Carbon')) : inputs.organic_carbon,
        temperature: wxRes.summary?.avg_temp_c !== null && wxRes.summary?.avg_temp_c !== undefined ? String(wxRes.summary.avg_temp_c) : inputs.temperature,
        humidity: wxRes.summary?.avg_humidity_pct !== null && wxRes.summary?.avg_humidity_pct !== undefined ? String(wxRes.summary.avg_humidity_pct) : inputs.humidity,
        rainfall: wxRes.summary?.total_rainfall_mm !== null && wxRes.summary?.total_rainfall_mm !== undefined ? String(wxRes.summary.total_rainfall_mm) : inputs.rainfall,
      };
      setInputs(updated);
      const locText = `${selectedDistrict ? `${selectedDistrict}, ` : ''}${selectedState}`;
      const sourceText = soilRes.data_available ? t('soilHealthCardSource') : t('baselineSource');
      setLocationMessage(t('locationDataLoaded', { location: locText, source: sourceText }));
      runRecommendation(updated, modelChoice);
    } catch (e: any) {
      setLocationMessage(t('locationDataError', { error: e.message }));
    } finally {
      setLocLoading(false);
    }
  };

  const handleReset = () => {
    const clean = {
      nitrogen: '',
      phosphorus: '',
      potassium: '',
      ph: '',
      organic_carbon: '',
      temperature: '',
      humidity: '',
      rainfall: '',
      farm_pond_available: false,
      canal_available: false,
      borewell_available: false,
      open_well_available: false,
    };
    setInputs(clean);
    setLocationMessage(null);
    runRecommendation(clean, modelChoice);
  };

  const rankLabels = [t('bestMatch'), t('secondBestMatch'), t('thirdBestMatch')];

  return (
    <div className="space-y-6">
      {/* YOUR FARM CONDITIONS */}
      <div className="agri-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#237A4B]" />
              <h2 className="text-base font-bold uppercase tracking-wide text-[#164B35]">
                {t('yourFarmConditions')}
              </h2>
            </div>
            <p className="text-xs text-[#68766B] mt-0.5">
              {t('farmConditionsSub')}{' '}
              <span className="font-semibold text-[#243329]">
                {selectedDistrict ? `${selectedDistrict}, ${selectedState}` : selectedState}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUseLocationData}
              disabled={locLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#3186C8]/10 text-[#1D5E94] border border-[#3186C8]/25 hover:bg-[#3186C8]/15 transition disabled:opacity-60"
            >
              <MapPin className="w-3.5 h-3.5" />
              {locLoading ? '...' : t('useLocationData')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-[#E4EAE2] text-[#68766B] hover:bg-[#F5F8F2]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t('reset')}
            </button>
          </div>
        </div>

        {locationMessage && (
          <div className="mb-4 px-3.5 py-2 rounded-xl bg-[#237A4B]/10 border border-[#237A4B]/20 text-xs text-[#164B35] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#237A4B] shrink-0" />
            <span>{locationMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { key: 'nitrogen', label: t('nitrogenLabel'), placeholder: result?.input_profile.nitrogen },
            { key: 'phosphorus', label: t('phosphorusLabel'), placeholder: result?.input_profile.phosphorus },
            { key: 'potassium', label: t('potassiumLabel'), placeholder: result?.input_profile.potassium },
            { key: 'ph', label: t('phLabel'), placeholder: result?.input_profile.ph },
            { key: 'organic_carbon', label: t('ocLabel'), placeholder: result?.input_profile.organic_carbon },
            { key: 'temperature', label: t('tempLabel'), placeholder: result?.input_profile.temperature },
            { key: 'humidity', label: t('humidityLabel'), placeholder: result?.input_profile.humidity },
            { key: 'rainfall', label: t('rainfallLabel'), placeholder: result?.input_profile.rainfall },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-[11px] font-semibold text-[#68766B] mb-1 truncate">
                {f.label}
              </label>
              <input
                type="number"
                step="any"
                value={(inputs as any)[f.key]}
                placeholder={f.placeholder !== undefined ? String(f.placeholder) : t('autoPlaceholder')}
                onChange={(e) => setInputs((p) => ({ ...p, [f.key]: e.target.value }))}
                className="w-full px-2.5 py-2 text-xs bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg text-[#243329] focus:outline-none focus:ring-2 focus:ring-[#237A4B]/30 focus:bg-white"
              />
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E4EAE2] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs font-semibold text-[#243329] flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-[#3186C8]" />
              {t('irrigationSources')}
            </span>
            {[
              { key: 'farm_pond_available', label: t('farmPond') },
              { key: 'canal_available', label: t('canal') },
              { key: 'borewell_available', label: t('borewell') },
              { key: 'open_well_available', label: t('openWell') },
            ].map((w) => (
              <label
                key={w.key}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#243329] cursor-pointer px-2.5 py-1 rounded-lg bg-[#F5F8F2] border border-[#E4EAE2] hover:border-[#237A4B]/40"
              >
                <input
                  type="checkbox"
                  checked={(inputs as any)[w.key]}
                  onChange={(e) => setInputs((p) => ({ ...p, [w.key]: e.target.checked }))}
                  className="rounded border-[#CBD6C9] text-[#237A4B] focus:ring-[#237A4B]"
                />
                {w.label}
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={() => runRecommendation()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#237A4B] to-[#164B35] text-white text-xs font-bold tracking-wide uppercase hover:shadow-[0_6px_20px_rgba(35,122,75,0.35)] transition-all"
          >
            <Sparkles className="w-4 h-4" />
            {t('findBestCrops')}
          </button>
        </div>
      </div>

      {loading && <LoadingSkeleton rows={2} />}
      {error && !loading && (
        <EmptyStateCard title={t('recommendationErrorTitle')} message={error} icon="alert" />
      )}

      {result && !loading && (
        <>
          {/* TOP 3 CROP RECOMMENDATIONS */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-lg font-bold text-[#164B35]">{t('top3Header')}</h2>
                <p className="text-xs text-[#68766B]">
                  {t('top3Sub')}
                </p>
              </div>
              <span className="text-xs font-medium text-[#3186C8] bg-[#3186C8]/10 px-3 py-1 rounded-full border border-[#3186C8]/20">
                {t('estimatedWaterAvailable')}: {result.input_profile.water_available_mm} mm
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {result.recommendations.map((rec, idx) => (
                <div
                  key={rec.crop_name}
                  className={`agri-card agri-card-hover p-5 flex flex-col justify-between ${
                    idx === 0 ? 'ring-2 ring-[#237A4B]/35 shadow-[0_8px_24px_rgba(35,122,75,0.12)]' : ''
                  }`}
                >
                  <div>
                    {/* Header Badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase ${
                          idx === 0
                            ? 'bg-[#237A4B] text-white'
                            : 'bg-[#F5F8F2] text-[#164B35] border border-[#E4EAE2]'
                        }`}
                      >
                        {rankLabels[idx] || t('rankLabel', { rank: rec.rank })} —{' '}
                        {language === 'en' ? tCrop(rec.crop_name).toUpperCase() : tCrop(rec.crop_name)}
                      </span>
                      <span className="text-[11px] text-[#68766B] font-medium">
                        {tCropCategory(rec.category)}
                      </span>
                    </div>

                    {/* Illustration + Overall Suitability */}
                    <div className="flex items-center gap-4">
                      <img
                        src={rec.image_url}
                        alt={tCrop(rec.crop_name)}
                        className="w-16 h-16 rounded-2xl border border-[#E4EAE2] bg-[#F5F8F2] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-[#164B35] truncate">
                          {tCrop(rec.crop_name)}
                        </h3>
                        <div className="text-sm font-bold text-[#237A4B] tabular-nums">
                          {t('cropSuitability')}: {rec.suitability_score_pct}%
                        </div>
                        <div className="text-[11px] text-[#68766B] mt-0.5">
                          {t('aiConfidence')}:{' '}
                          <strong className="text-[#243329]">{rec.model_probability_pct}%</strong>
                        </div>
                      </div>
                    </div>

                    {/* Simple Progress Bars */}
                    <div className="mt-4 space-y-2.5">
                      {[
                        { label: t('cropSuitability'), val: rec.suitability_score_pct, color: '#237A4B' },
                        { label: t('soilMatch'), val: rec.soil_suitability_pct, color: '#A8794F' },
                        { label: t('weatherMatch'), val: rec.weather_suitability_pct, color: '#55A9D6' },
                        { label: t('waterMatch'), val: rec.water_suitability_pct, color: '#3186C8' },
                      ].map((bar) => (
                        <div key={bar.label}>
                          <div className="flex justify-between text-xs font-medium mb-1">
                            <span className="text-[#68766B]">{bar.label}</span>
                            <span className="text-[#243329] tabular-nums font-bold">{bar.val}%</span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-[#EEF3EC] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${bar.val}%`, backgroundColor: bar.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Farmer-friendly Why this crop? */}
                    <div className="mt-4 p-3.5 rounded-xl bg-[#F5F8F2] border border-[#E4EAE2]">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#164B35] mb-1">
                        {t('whyThisCropLabel')}
                      </div>
                      <p className="text-xs text-[#243329] leading-relaxed">
                        {buildFarmerWhyText(rec, t, tCrop)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E4EAE2] flex flex-wrap gap-1.5">
                    {rec.growing_conditions.slice(0, 4).map((gc) => (
                      <span
                        key={gc}
                        className="px-2 py-0.5 rounded-md bg-white border border-[#E4EAE2] text-[11px] text-[#68766B]"
                      >
                        {formatGrowingCondition(gc, t, tSeason)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Clean Comparison Chart */}
          <div className="agri-card p-5">
            <h3 className="text-sm font-semibold text-[#164B35]">
              {t('compareTop3Title')}
            </h3>
            <p className="text-xs text-[#68766B] mb-3">
              {t('compareTop3Sub')}
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.recommendations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                  <XAxis dataKey="crop_name" tickFormatter={(val) => tCrop(val)} tick={{ fontSize: 11, fill: '#243329' }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#68766B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      borderColor: '#E4EAE2',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="soil_suitability_pct" name={t('soilMatch')} fill="#A8794F" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="weather_suitability_pct" name={t('weatherMatch')} fill="#55A9D6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="water_suitability_pct" name={t('waterMatch')} fill="#3186C8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="model_probability_pct" name={t('aiConfidence')} fill="#237A4B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Expandable Technical Details for Faculty & Evaluators */}
          <TechnicalDetails>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#68766B] flex items-start gap-2 max-w-2xl">
                <Info className="w-4 h-4 text-[#3186C8] shrink-0 mt-0.5" />
                <span>{result.methodology_note}</span>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-[#243329]">{t('classifierLabel')}:</label>
                <select
                  aria-label="ML Model Selection"
                  value={modelChoice}
                  onChange={(e) => setModelChoice(e.target.value as any)}
                  className="px-3 py-1.5 text-xs font-medium bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg text-[#243329]"
                >
                  <option value="ensemble">{t('modelEnsemble')}</option>
                  <option value="random_forest">{t('modelRandomForest')}</option>
                  <option value="xgboost">{t('modelXgboost')}</option>
                </select>
              </div>
            </div>

            {result.recommendations[0] && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-[#164B35]">
                    {t('shapTitleForTop', { crop: tCrop(result.recommendations[0].crop_name) })}
                  </h4>
                  <StatusBadge status={result.model_used} tone="green" />
                </div>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={result.recommendations[0].shap_contributions}
                      layout="vertical"
                      margin={{ left: 28 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4EAE2" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#68766B' }} />
                      <YAxis type="category" dataKey="label" width={115} tick={{ fontSize: 11, fill: '#243329' }} />
                      <Tooltip
                        formatter={(v: number) => [v.toFixed(4), t('shapContribution')]}
                        contentStyle={{ backgroundColor: '#fff', borderColor: '#E4EAE2', borderRadius: '10px', fontSize: '12px' }}
                      />
                      <Bar dataKey="shap_value" radius={[4, 4, 4, 4]}>
                        {result.recommendations[0].shap_contributions.map((entry, idx) => (
                          <Cell key={idx} fill={entry.shap_value >= 0 ? '#237A4B' : '#D9534F'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </TechnicalDetails>
        </>
      )}
    </div>
  );
};
