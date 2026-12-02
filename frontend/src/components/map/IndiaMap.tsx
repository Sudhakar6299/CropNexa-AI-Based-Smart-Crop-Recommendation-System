import React, { useEffect, useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { ArrowLeft, Layers, MapPin } from 'lucide-react';
import { api } from '../../api/client';
import type { DistrictSummary, StateSummary } from '../../types';

interface IndiaMapProps {
  states: StateSummary[];
  districts: DistrictSummary[];
  selectedState: string;
  selectedDistrict: string | null;
  onSelectState: (state: string) => void;
  onSelectDistrict: (district: string | null) => void;
}

type MapMetric = 'completeness' | 'shc' | 'groundwater' | 'crops';

export const IndiaMap: React.FC<IndiaMapProps> = ({
  states,
  districts,
  selectedState,
  selectedDistrict,
  onSelectState,
  onSelectDistrict,
}) => {
  const [topoData, setTopoData] = useState<any>(null);
  const [metric, setMetric] = useState<MapMetric>('completeness');
  const [hovered, setHovered] = useState<{
    title: string;
    subtitle: string;
    lines: string[];
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    api.getTopoJson().then(setTopoData).catch(() => setTopoData(null));
  }, []);

  const stateLookup = useMemo(() => {
    const m = new Map<string, StateSummary>();
    states.forEach((s) => m.set(s.state_name, s));
    return m;
  }, [states]);

  const districtLookup = useMemo(() => {
    const m = new Map<string, DistrictSummary>();
    districts.forEach((d) => m.set(d.district_key, d));
    return m;
  }, [districts]);

  const { stateFeatures, districtFeatures } = useMemo(() => {
    if (!topoData?.objects) return { stateFeatures: [], districtFeatures: [] };
    const stGeo = feature(topoData, topoData.objects.states) as any;
    const dtGeo = feature(topoData, topoData.objects.districts) as any;
    return {
      stateFeatures: stGeo.features || [],
      districtFeatures: dtGeo.features || [],
    };
  }, [topoData]);

  const activeFeatures = useMemo(() => {
    if (selectedState === 'All India') return stateFeatures;
    const filtered = districtFeatures.filter(
      (f: any) => f.properties?.canonical_state === selectedState
    );
    return filtered.length > 0 ? filtered : stateFeatures;
  }, [selectedState, stateFeatures, districtFeatures]);

  const { pathGen, width, height } = useMemo(() => {
    const w = 540;
    const h = 580;
    const collection = { type: 'FeatureCollection', features: activeFeatures } as any;
    const proj = geoMercator();
    if (activeFeatures.length > 0) {
      proj.fitExtent(
        [
          [22, 22],
          [w - 22, h - 22],
        ],
        collection
      );
    }
    return { pathGen: geoPath().projection(proj), width: w, height: h };
  }, [activeFeatures]);

  const getStateColor = (stName: string) => {
    const s = stateLookup.get(stName);
    if (!s) return '#E5EAE3';
    if (metric === 'completeness') {
      if (s.coverage_score >= 85) return '#164B35';
      if (s.coverage_score >= 65) return '#237A4B';
      if (s.coverage_score >= 40) return '#68A96B';
      if (s.coverage_score > 0) return '#E6A23C';
      return '#E5EAE3';
    }
    if (metric === 'shc') {
      const ratio = s.district_count ? s.shc_districts / s.district_count : 0;
      if (ratio >= 0.9) return '#7A5230';
      if (ratio >= 0.6) return '#A8794F';
      if (ratio > 0) return '#D2B08E';
      return '#E5EAE3';
    }
    if (metric === 'groundwater') {
      const ratio = s.district_count ? s.groundwater_districts / s.district_count : 0;
      if (ratio >= 0.75) return '#1B5E99';
      if (ratio >= 0.4) return '#3186C8';
      if (ratio > 0) return '#88BFE6';
      return '#E5EAE3';
    }
    const ratio = s.district_count ? s.crop_districts / s.district_count : 0;
    if (ratio >= 0.9) return '#164B35';
    if (ratio >= 0.6) return '#237A4B';
    if (ratio > 0) return '#68A96B';
    return '#E5EAE3';
  };

  const getDistrictColor = (dkey: string) => {
    const d = districtLookup.get(dkey);
    if (!d) return '#ECEFEA';
    if (metric === 'completeness') {
      if (d.completeness_status === 'complete') return '#237A4B';
      if (d.completeness_status === 'partial') return '#E6A23C';
      return '#DCE2DA';
    }
    if (metric === 'shc') {
      if (!d.has_shc) return '#ECEFEA';
      if (d.shc_total_samples >= 50000) return '#7A5230';
      if (d.shc_total_samples >= 15000) return '#A8794F';
      return '#C9A27B';
    }
    if (metric === 'groundwater') {
      if (!d.has_groundwater || d.gw_mean_depth_m === null) return '#ECEFEA';
      if (d.gw_mean_depth_m > 20) return '#D9534F';
      if (d.gw_mean_depth_m > 10) return '#E6A23C';
      return '#3186C8';
    }
    if (!d.has_crop) return '#ECEFEA';
    if (d.crop_record_count >= 700) return '#164B35';
    if (d.crop_record_count >= 300) return '#237A4B';
    return '#68A96B';
  };

  const isDistrictView = selectedState !== 'All India' && districtFeatures.some(
    (f: any) => f.properties?.canonical_state === selectedState
  );

  return (
    <div className="agri-card p-4 sm:p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-[#164B35]">
              {isDistrictView ? `${selectedState} — District Map` : 'Interactive India Agricultural Map'}
            </h2>
            {isDistrictView && (
              <button
                onClick={() => {
                  onSelectDistrict(null);
                  onSelectState('All India');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F8F2] border border-[#E4EAE2] text-xs font-medium text-[#164B35] hover:bg-[#E7F0E4]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All India
              </button>
            )}
          </div>
          <p className="text-xs text-[#68766B] mt-0.5">
            {isDistrictView
              ? 'Click any district polygon to update Soil, Weather, Water, and AI Crop Recommendations.'
              : 'All 28 States & 8 Union Territories. Click a State/UT to inspect districts.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg px-2.5 py-1.5">
          <Layers className="w-3.5 h-3.5 text-[#237A4B]" />
          <select
            aria-label="Map Metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as MapMetric)}
            className="bg-transparent text-xs font-medium text-[#243329] focus:outline-none"
          >
            <option value="completeness">Data Completeness</option>
            <option value="shc">Soil Health Card Coverage</option>
            <option value="groundwater">Groundwater Depth / Stations</option>
            <option value="crops">Crop Production Coverage</option>
          </select>
        </div>
      </div>

      {/* SVG Map Container */}
      <div className="relative flex-1 min-h-[380px] bg-[#F9FBF8] border border-[#E4EAE2] rounded-xl overflow-hidden flex items-center justify-center">
        {!topoData ? (
          <div className="text-xs text-[#68766B] animate-pulse">Loading India GeoJSON boundaries...</div>
        ) : (
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-full max-h-[470px] select-none"
            role="img"
            aria-label="Interactive Map of India"
          >
            {activeFeatures.map((feat: any, i: number) => {
              const dPath = pathGen(feat) || '';
              if (!dPath) return null;

              if (isDistrictView) {
                const dkey = feat.properties?.district_key;
                const dname = feat.properties?.canonical_district || feat.properties?.district;
                const dmeta = districtLookup.get(dkey);
                const isSelected =
                  selectedDistrict &&
                  (dmeta?.district_name?.toLowerCase() === selectedDistrict.toLowerCase() ||
                    dname?.toLowerCase() === selectedDistrict.toLowerCase());
                const fill = getDistrictColor(dkey);

                return (
                  <path
                    key={`${dkey}-${i}`}
                    d={dPath}
                    fill={fill}
                    stroke={isSelected ? '#164B35' : '#FFFFFF'}
                    strokeWidth={isSelected ? 2.2 : 0.8}
                    className="cursor-pointer transition-opacity hover:opacity-85"
                    onClick={() => onSelectDistrict(dmeta?.district_name || dname)}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                      setHovered({
                        title: dmeta?.district_name || dname,
                        subtitle: `${selectedState}${dmeta?.lgd_district_code ? ` · LGD ${dmeta.lgd_district_code}` : ''}`,
                        lines: [
                          `Status: ${dmeta ? dmeta.completeness_status.toUpperCase() : 'NO MATCHED RECORDS'}`,
                          `SHC Soil: ${dmeta?.has_shc ? `${dmeta.shc_total_samples.toLocaleString()} samples` : 'Missing'}`,
                          `Crop History: ${dmeta?.has_crop ? `${dmeta.crop_record_count} records` : 'Missing'}`,
                          `Groundwater: ${dmeta?.has_groundwater && dmeta.gw_mean_depth_m !== null ? `${dmeta.gw_mean_depth_m} m bgl (${dmeta.gw_station_count} wells)` : 'Missing'}`,
                        ],
                        x: rect ? e.clientX - rect.left : 20,
                        y: rect ? e.clientY - rect.top : 20,
                      });
                    }}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              } else {
                const stName = feat.properties?.canonical_state || feat.properties?.st_nm;
                const smeta = stateLookup.get(stName);
                const fill = getStateColor(stName);

                return (
                  <path
                    key={`${stName}-${i}`}
                    d={dPath}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth={0.9}
                    className="cursor-pointer transition-opacity hover:opacity-85"
                    onClick={() => {
                      onSelectDistrict(null);
                      onSelectState(stName);
                    }}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                      setHovered({
                        title: stName,
                        subtitle: smeta ? `${smeta.admin_type} · LGD ${smeta.lgd_state_code}` : 'India',
                        lines: smeta
                          ? [
                              `Districts: ${smeta.district_count} (${smeta.complete_districts} complete)`,
                              `SHC Soil: ${smeta.shc_districts}/${smeta.district_count} districts`,
                              `Crop Stats: ${smeta.crop_districts}/${smeta.district_count} districts`,
                              `Groundwater: ${smeta.groundwater_districts}/${smeta.district_count} districts`,
                            ]
                          : ['Click to inspect districts'],
                        x: rect ? e.clientX - rect.left : 20,
                        y: rect ? e.clientY - rect.top : 20,
                      });
                    }}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              }
            })}
          </svg>
        )}

        {/* Hover Tooltip */}
        {hovered && (
          <div
            className="pointer-events-none absolute z-20 bg-white/95 backdrop-blur border border-[#E4EAE2] rounded-xl shadow-elevated px-3 py-2.5 text-xs max-w-[230px]"
            style={{
              left: Math.min(hovered.x + 12, 310),
              top: Math.max(hovered.y - 18, 10),
            }}
          >
            <div className="font-semibold text-[#164B35] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#237A4B]" />
              {hovered.title}
            </div>
            <div className="text-[11px] text-[#68766B] mb-1.5">{hovered.subtitle}</div>
            <div className="space-y-0.5 text-[11px] text-[#243329]">
              {hovered.lines.map((ln, idx) => (
                <div key={idx}>{ln}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Honest Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#68766B]">
        <div className="flex flex-wrap items-center gap-3">
          {metric === 'groundwater' && isDistrictView ? (
            <>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#3186C8]" />Shallow (&lt;10m)</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#E6A23C]" />Moderate (10–20m)</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#D9534F]" />Deep (&gt;20m)</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#ECEFEA] border border-[#CBD6C9]" />Data Unavailable</span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#164B35]" />High / Complete</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#68A96B]" />Good Coverage</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#E6A23C]" />Partial Data</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#ECEFEA] border border-[#CBD6C9]" />Missing Source Data</span>
            </>
          )}
        </div>
        <span>Source: Census/LGD Boundaries + Official Datasets</span>
      </div>
    </div>
  );
};
