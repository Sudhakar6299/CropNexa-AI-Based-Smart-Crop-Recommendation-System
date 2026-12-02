export type PageId =
  | 'dashboard'
  | 'recommendation'
  | 'soil'
  | 'weather'
  | 'water'
  | 'historical'
  | 'explainable'
  | 'about';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'te' | 'ta' | 'mr';

export interface StateSummary {
  state_name: string;
  lgd_state_code: string;
  admin_type: 'State' | 'Union Territory';
  district_count: number;
  shc_districts: number;
  crop_districts: number;
  groundwater_districts: number;
  complete_districts: number;
  coverage_score: number;
  has_shc: boolean;
  has_crop: boolean;
  has_groundwater: boolean;
}

export interface DistrictSummary {
  district_key: string;
  state_name: string;
  lgd_state_code: string;
  district_name: string;
  lgd_district_code: string | null;
  latitude: number | null;
  longitude: number | null;
  has_shc: boolean;
  has_crop: boolean;
  has_groundwater: boolean;
  has_weather_coords: boolean;
  completeness_status: 'complete' | 'partial' | 'minimal';
  shc_total_samples: number;
  crop_record_count: number;
  gw_station_count: number;
  gw_mean_depth_m: number | null;
  top_crop: string | null;
}

export interface NutrientMetric {
  nutrient_name: string;
  nutrient_type: 'Macro' | 'Micro';
  unit: string;
  estimated_value: number | null;
  value_source: string;
  dominant_level: string | null;
  status: 'Low' | 'Medium' | 'High' | 'Sufficient' | 'Deficient' | 'Acidic' | 'Neutral' | 'Alkaline' | 'Non Saline' | 'Saline' | 'Unavailable';
  optimal_range: string;
  interpretation: string;
  reference_source: string;
  total_samples: number;
  breakdown: Array<{ level: string; samples: number; pct: number }>;
}

export interface SoilResponse {
  state_name: string;
  district_name: string | null;
  lgd_district_code: string | null;
  data_available: boolean;
  data_year: string | null;
  total_samples: number;
  source_note: string;
  nutrients: NutrientMetric[];
}

export interface WeatherDay {
  date: string;
  temp_mean: number | null;
  temp_max: number | null;
  temp_min: number | null;
  rainfall_mm: number | null;
  humidity_pct: number | null;
  solar_radiation: number | null;
}

export interface WeatherResponse {
  state_name: string;
  district_name: string | null;
  latitude: number | null;
  longitude: number | null;
  source: string;
  cached: boolean;
  data_available: boolean;
  error_message?: string | null;
  summary: {
    avg_temp_c: number | null;
    max_temp_c: number | null;
    min_temp_c: number | null;
    total_rainfall_mm: number | null;
    avg_humidity_pct: number | null;
    avg_solar_kwh_m2: number | null;
    rainy_days: number | null;
    period_days: number;
  };
  daily: WeatherDay[];
  monthly_seasonal: Array<{
    month: string;
    season: string;
    avg_temp_c: number | null;
    total_rainfall_mm: number | null;
    avg_humidity_pct: number | null;
    avg_solar_kwh_m2: number | null;
  }>;
}

export interface WaterSourceInfo {
  source_name: 'Rainfall' | 'Farm Pond' | 'Canal' | 'Borewell' | 'Open Well';
  availability_mm: number | null;
  measurement_type: 'Measured (NASA POWER / IMD)' | 'Farmer-Entered' | 'Modelled / Proxy Estimate' | 'Unavailable';
  status: string;
  reliability_note: string;
  details: string;
}

export interface WaterResponse {
  state_name: string;
  district_name: string | null;
  crop_name: string;
  season: string;
  crop_water_demand_mm: number;
  total_available_mm: number;
  estimated_deficit_mm: number;
  water_suitability_pct: number;
  groundwater_context: {
    data_available: boolean;
    station_count: number;
    mean_depth_m: number | null;
    min_depth_m: number | null;
    max_depth_m: number | null;
    pre_monsoon_depth_m: number | null;
    post_monsoon_depth_m: number | null;
    specific_yield_pct: number | null;
    aquifer_note: string;
  };
  sources: WaterSourceInfo[];
  sankey: {
    nodes: Array<{ name: string }>;
    links: Array<{ source: number; target: number; value: number }>;
  };
  crop_comparison: Array<{
    crop_name: string;
    water_req_mm: number;
    available_mm: number;
    deficit_mm: number;
    water_suitability_pct: number;
  }>;
}

export interface CropInsightRecord {
  year: string;
  state_name: string;
  district_name: string;
  crop_name: string;
  crop_type: string;
  season: string;
  area_ha: number | null;
  production_tonnes: number | null;
  yield_t_ha: number | null;
  source: string;
}

export interface HistoricalInsightsResponse {
  filters: {
    states: string[];
    districts: string[];
    crops: string[];
    seasons: string[];
    years: string[];
  };
  data_available: boolean;
  summary: {
    total_records: number;
    total_production_tonnes: number;
    total_area_ha: number;
    avg_yield_t_ha: number | null;
    top_crop: string | null;
    year_span: string | null;
  };
  yearly_trends: Array<{
    year: string;
    area_ha: number;
    production_tonnes: number;
    avg_yield_t_ha: number | null;
  }>;
  seasonal_performance: Array<{
    season: string;
    area_ha: number;
    production_tonnes: number;
    avg_yield_t_ha: number | null;
  }>;
  crop_comparison: Array<{
    crop_name: string;
    area_ha: number;
    production_tonnes: number;
    avg_yield_t_ha: number | null;
  }>;
  district_comparison: Array<{
    district_name: string;
    state_name: string;
    area_ha: number;
    production_tonnes: number;
    avg_yield_t_ha: number | null;
  }>;
  state_comparison: Array<{
    state_name: string;
    area_ha: number;
    production_tonnes: number;
    avg_yield_t_ha: number | null;
  }>;
  records: CropInsightRecord[];
}

export interface ShapContribution {
  feature: string;
  label: string;
  value: number;
  unit: string;
  shap_value: number;
  direction: 'positive' | 'negative';
}

export interface CropRecommendationItem {
  rank: number;
  crop_name: string;
  category: string;
  image_url: string;
  model_probability_pct: number;
  suitability_score_pct: number;
  soil_suitability_pct: number;
  weather_suitability_pct: number;
  water_suitability_pct: number;
  water_req_mm: number;
  duration_days: string;
  explanation: string;
  growing_conditions: string[];
  shap_contributions: ShapContribution[];
  base_value: number;
}

export interface RecommendationResponse {
  state_name: string;
  district_name: string | null;
  season: string;
  model_used: string;
  methodology_note: string;
  input_profile: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
    organic_carbon: number;
    temperature: number;
    humidity: number;
    rainfall: number;
    water_available_mm: number;
    input_sources: Record<string, string>;
  };
  recommendations: CropRecommendationItem[];
  all_crop_scores: Array<{
    crop_name: string;
    suitability_score_pct: number;
    model_probability_pct: number;
  }>;
}

export interface ExplainableAIResponse {
  methodology_disclaimer: string;
  models: {
    random_forest: {
      available: boolean;
      cv_macro_f1: number;
      cv_balanced_accuracy: number;
      top3_hit_rate: number;
      n_samples: number;
      n_crops: number;
      validation_scheme: string;
    };
    xgboost: {
      available: boolean;
      cv_macro_f1: number;
      cv_balanced_accuracy: number;
      top3_hit_rate: number;
      n_samples: number;
      n_crops: number;
      validation_scheme: string;
    };
  };
  global_feature_importance: Array<{
    feature: string;
    label: string;
    rf_importance: number;
    xgb_importance: number;
    mean_abs_shap: number;
  }>;
  shap_summary_beeswarm: Array<{
    feature: string;
    label: string;
    points: Array<{
      feature_norm: number;
      shap_value: number;
      crop_name: string;
    }>;
  }>;
}
