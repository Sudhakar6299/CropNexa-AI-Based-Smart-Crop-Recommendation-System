import type {
  DistrictSummary,
  ExplainableAIResponse,
  HistoricalInsightsResponse,
  RecommendationResponse,
  SoilResponse,
  StateSummary,
  WaterResponse,
  WeatherResponse,
} from '../types';

const API_BASE = ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const memoryCache = new Map<string, { ts: number; data: unknown }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

async function cachedGet<T>(url: string, ttlMs = CACHE_TTL_MS): Promise<T> {
  const now = Date.now();
  const hit = memoryCache.get(url);
  if (hit && now - hit.ts < ttlMs) {
    return hit.data as T;
  }
  const resp = await fetch(`${API_BASE}${url}`);
  if (!resp.ok) {
    const msg = await resp.text();
    throw new Error(msg || `Request failed (${resp.status})`);
  }
  const json = (await resp.json()) as T;
  memoryCache.set(url, { ts: now, data: json });
  return json;
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const resp = await fetch(`${API_BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const msg = await resp.text();
    throw new Error(msg || `Request failed (${resp.status})`);
  }
  return (await resp.json()) as T;
}

function buildParams(obj: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      sp.set(k, String(v));
    }
  });
  return sp.toString();
}

export const api = {
  getStates: () => cachedGet<{ states: StateSummary[] }>('/api/locations/states', 60 * 60 * 1000),

  getDistricts: (stateName?: string) =>
    cachedGet<{ districts: DistrictSummary[] }>(
      `/api/locations/districts?${buildParams({ state_name: stateName && stateName !== 'All India' ? stateName : undefined })}`,
      30 * 60 * 1000
    ),

  getTopoJson: () => cachedGet<Record<string, unknown>>('/api/locations/topojson', 60 * 60 * 1000),

  getCoverage: () => cachedGet<Record<string, unknown>>('/api/locations/coverage', 60 * 60 * 1000),

  getOverview: (stateName: string, districtName: string | null, season: string) =>
    cachedGet<Record<string, any>>(
      `/api/overview?${buildParams({ state_name: stateName, district_name: districtName, season })}`
    ),

  getSoil: (stateName: string, districtName: string | null) =>
    cachedGet<SoilResponse>(
      `/api/soil?${buildParams({ state_name: stateName, district_name: districtName })}`
    ),

  getWeather: (stateName: string, districtName: string | null, days = 365) =>
    cachedGet<WeatherResponse>(
      `/api/weather?${buildParams({ state_name: stateName, district_name: districtName, days })}`
    ),

  getWater: (params: {
    state_name: string;
    district_name: string | null;
    crop_name: string;
    season: string;
    farm_pond_mm?: number;
    canal_mm?: number;
    borewell_mm?: number;
    open_well_mm?: number;
  }) => cachedGet<WaterResponse>(`/api/water?${buildParams(params)}`),

  assessWater: (body: Record<string, unknown>) => postJson<WaterResponse>('/api/water/assess', body),

  getHistoricalCrops: (params: {
    state_name: string;
    district_name?: string | null;
    crop_name?: string | null;
    season?: string | null;
    year?: string | null;
  }) => cachedGet<HistoricalInsightsResponse>(`/api/crops/historical?${buildParams(params)}`),

  recommendCrops: (body: Record<string, unknown>) =>
    postJson<RecommendationResponse>('/api/recommend', body),

  getXaiSummary: () => cachedGet<ExplainableAIResponse>('/api/xai/summary', 60 * 60 * 1000),
};
