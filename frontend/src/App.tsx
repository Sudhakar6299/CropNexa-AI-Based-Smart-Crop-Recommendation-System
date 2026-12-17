import React, { Suspense, lazy, useEffect, useState } from 'react';
import { api } from './api/client';
import { Layout } from './components/layout/Layout';
import { LoadingSkeleton } from './components/common/StateViews';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import type { DistrictSummary, PageId, StateSummary } from './types';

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

function AppContent() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [states, setStates] = useState<StateSummary[]>([]);
  const [districts, setDistricts] = useState<DistrictSummary[]>([]);
  const [selectedState, setSelectedState] = useState<string>('All India');
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<string>('Kharif');
  const { language, setLanguage, t } = useLanguage();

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
    dashboard: { title: t('navDashboard'), desc: t('descDashboard') },
    recommendation: { title: t('navRecommendation'), desc: t('descRecommendation') },
    soil: { title: t('navSoil'), desc: t('descSoil') },
    weather: { title: t('navWeather'), desc: t('descWeather') },
    water: { title: t('navWater'), desc: t('descWater') },
    historical: { title: t('navHistorical'), desc: t('descHistorical') },
    explainable: { title: t('navExplainable'), desc: t('descExplainable') },
    about: { title: t('navAbout'), desc: t('descAbout') },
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

export function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
