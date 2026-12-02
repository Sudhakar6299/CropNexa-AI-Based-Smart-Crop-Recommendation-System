import React, { Suspense, lazy, useEffect, useState } from 'react';
import { api } from './api/client';
import { Layout } from './components/layout/Layout';
import { LoadingSkeleton } from './components/common/StateViews';
import type { DistrictSummary, LanguageCode, PageId, StateSummary } from './types';
import { t } from './i18n/translations';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const CropRecommendationPage = lazy(() =>
  import('./pages/CropRecommendationPage').then((m) => ({ default: m.CropRecommendationPage }))
);
const SoilAnalysisPage = lazy(() =>
  import('./pages/SoilAnalysisPage').then((m) => ({ default: m.SoilAnalysisPage }))
);
const WeatherAnalysisPage = lazy(() =>
  import('./pages/WeatherAnalysisPage').then((m) => ({ default: m.WeatherAnalysisPage }))
);
const WaterIntelligencePage = lazy(() =>
  import('./pages/WaterIntelligencePage').then((m) => ({ default: m.WaterIntelligencePage }))
);
const HistoricalInsightsPage = lazy(() =>
  import('./pages/HistoricalInsightsPage').then((m) => ({ default: m.HistoricalInsightsPage }))
);
const ExplainableAIPage = lazy(() =>
  import('./pages/ExplainableAIPage').then((m) => ({ default: m.ExplainableAIPage }))
);
const AboutProjectPage = lazy(() =>
  import('./pages/AboutProjectPage').then((m) => ({ default: m.AboutProjectPage }))
);

export function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [states, setStates] = useState<StateSummary[]>([]);
  const [districts, setDistricts] = useState<DistrictSummary[]>([]);
  const [selectedState, setSelectedState] = useState<string>('All India');
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<string>('Kharif');
  const [language, setLanguage] = useState<LanguageCode>('en');

  useEffect(() => {
    api.getStates().then((res) => setStates(res.states)).catch(() => setStates([]));
  }, []);

  useEffect(() => {
    api
      .getDistricts(selectedState)
      .then((res) => setDistricts(res.districts))
      .catch(() => setDistricts([]));
  }, [selectedState]);

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setSelectedDistrict(null);
  };

  const pageMeta: Record<PageId, { title: string; desc: string }> = {
    dashboard: {
      title: t(language, 'navDashboard'),
      desc: 'All-India agricultural overview combining Soil Health Card, NASA POWER weather, CGWB groundwater, and AI crop suitability.',
    },
    recommendation: {
      title: t(language, 'navRecommendation'),
      desc: 'Top 3 water-aware crop recommendations comparing agronomic suitability against Random Forest & XGBoost model confidence.',
    },
    soil: {
      title: t(language, 'navSoil'),
      desc: 'Macro & micronutrient breakdowns, soil pH gauge, organic carbon, and salinity grounded in ICAR Soil Health Card norms.',
    },
    weather: {
      title: t(language, 'navWeather'),
      desc: 'Verified daily and seasonal temperature, rainfall, relative humidity, and solar irradiance from NASA POWER.',
    },
    water: {
      title: t(language, 'navWater'),
      desc: 'Five-source agricultural water assessment (Rainfall, Farm Pond, Canal, Borewell, Open Well) and CGWB aquifer context.',
    },
    historical: {
      title: t(language, 'navHistorical'),
      desc: 'Multi-decade district, state, and seasonal crop area, production, and yield trends from MoAFW APY & UPAG.',
    },
    explainable: {
      title: t(language, 'navExplainable'),
      desc: 'SHAP TreeExplainer global importance, beeswarm summary, and local feature attribution for transparent AI decisions.',
    },
    about: {
      title: t(language, 'navAbout'),
      desc: 'System architecture, dataset attribution, ML validation methodology, and all-India geographical coverage report.',
    },
  };

  const meta = pageMeta[activePage];

  return (
    <Layout
      activePage={activePage}
      onSelectPage={setActivePage}
      states={states}
      districts={districts}
      selectedState={selectedState}
      selectedDistrict={selectedDistrict}
      selectedSeason={selectedSeason}
      language={language}
      onStateChange={handleStateChange}
      onDistrictChange={setSelectedDistrict}
      onSeasonChange={setSelectedSeason}
      onLanguageChange={setLanguage}
      pageTitle={meta.title}
      pageDescription={meta.desc}
    >
      <Suspense fallback={<LoadingSkeleton rows={2} />}>
        {activePage === 'dashboard' && (
          <DashboardPage
            states={states}
            districts={districts}
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            selectedSeason={selectedSeason}
            language={language}
            onSelectState={handleStateChange}
            onSelectDistrict={setSelectedDistrict}
            onNavigate={setActivePage}
          />
        )}
        {activePage === 'recommendation' && (
          <CropRecommendationPage
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            selectedSeason={selectedSeason}
            language={language}
          />
        )}
        {activePage === 'soil' && (
          <SoilAnalysisPage selectedState={selectedState} selectedDistrict={selectedDistrict} />
        )}
        {activePage === 'weather' && (
          <WeatherAnalysisPage selectedState={selectedState} selectedDistrict={selectedDistrict} />
        )}
        {activePage === 'water' && (
          <WaterIntelligencePage
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            selectedSeason={selectedSeason}
          />
        )}
        {activePage === 'historical' && (
          <HistoricalInsightsPage
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
          />
        )}
        {activePage === 'explainable' && (
          <ExplainableAIPage
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            selectedSeason={selectedSeason}
          />
        )}
        {activePage === 'about' && <AboutProjectPage />}
      </Suspense>
    </Layout>
  );
}

export default App;
