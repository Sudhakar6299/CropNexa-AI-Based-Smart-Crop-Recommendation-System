import React, { useEffect, useState } from 'react';
import { Database, ExternalLink, CheckCircle2, Sprout, Cpu } from 'lucide-react';
import { api } from '../api/client';
import { LoadingSkeleton, StatusBadge } from '../components/common/StateViews';

export const AboutProjectPage: React.FC = () => {
  const [coverage, setCoverage] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getCoverage()
      .then(setCoverage)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={2} />;

  const statesList: any[] = coverage?.states || [];
  const filtered = statesList.filter((s) =>
    s.state_name.toLowerCase().includes(search.toLowerCase())
  );

  const DATA_SOURCES = [
    {
      name: 'Soil Health Card (SHC) — District & Village Nutrient Analysis',
      provider: 'India Data Portal / DA&FW (Govt. of India)',
      url: 'https://ckandev.indiadataportal.com/dataset/soil-health-card/resource/024cf507-4281-4c89-a40e-37b5add3a4df',
      scope: `${coverage?.shc_covered_districts || 0} districts (2023–24 & 2024–25)`,
    },
    {
      name: 'District-Wise, Season-Wise Crop Production Statistics (APY & UPAG)',
      provider: 'data.gov.in / MoAFW / India Data Portal',
      url: 'https://data.gov.in/catalog/district-wise-season-wise-crop-production-statistics-0',
      scope: `${coverage?.crop_covered_districts || 0} districts (1997–2025, 537k+ records)`,
    },
    {
      name: 'NASA POWER Daily Agroclimatology API',
      provider: 'NASA Langley Research Center',
      url: 'https://power.larc.nasa.gov/docs/services/api/temporal/daily/',
      scope: 'Live cached daily Temperature, Rainfall, Humidity & Solar Radiation',
    },
    {
      name: 'Quality-Controlled Groundwater Levels & Specific Yield over India',
      provider: 'CGWB / Figshare Peer-Reviewed Dataset',
      url: 'https://doi.org/10.6084/m9.figshare.29293877.v3',
      scope: `${coverage?.groundwater_covered_districts || 0} districts (29,466 CGWB wells, 2000–2024)`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="agri-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sprout className="w-5 h-5 text-[#237A4B]" />
            <h2 className="text-base font-semibold text-[#164B35]">
              KrishiDrishti AI — Architecture & Design Principles
            </h2>
          </div>
          <p className="text-xs text-[#243329] leading-relaxed">
            KrishiDrishti AI is an all-India agricultural decision-support platform built for B.Tech mini-project evaluation and practical demonstration. It unifies Soil Health Card laboratory sample distributions, Ministry of Agriculture crop production histories, CGWB quality-controlled groundwater levels, and live NASA POWER meteorological observations across all 28 States and 8 Union Territories.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#F5F8F2] border border-[#E4EAE2]">
              <div className="font-semibold text-[#164B35]">Backend & ML Stack</div>
              <div className="text-[#68766B] mt-1">FastAPI, SQLite, Scikit-Learn Random Forest, XGBoost, SHAP TreeExplainer</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F8F2] border border-[#E4EAE2]">
              <div className="font-semibold text-[#164B35]">Frontend Stack</div>
              <div className="text-[#68766B] mt-1">React, TypeScript, Tailwind CSS, d3-geo + TopoJSON, Recharts, Lucide Icons</div>
            </div>
          </div>
        </div>

        <div className="agri-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-5 h-5 text-[#3186C8]" />
            <h2 className="text-base font-semibold text-[#164B35]">
              Authentic Data Sources & Attribution
            </h2>
          </div>
          <div className="space-y-2.5">
            {DATA_SOURCES.map((ds) => (
              <div key={ds.name} className="p-3 rounded-xl border border-[#E4EAE2] bg-[#FAFDF9] flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#243329]">{ds.name}</div>
                  <div className="text-[11px] text-[#68766B] mt-0.5">{ds.provider} · {ds.scope}</div>
                </div>
                <a
                  href={ds.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#3186C8] hover:text-[#1B5E99] shrink-0"
                  aria-label={`Open ${ds.name}`}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Geographical Coverage Report (All 28 States + 8 UTs) */}
      <div className="agri-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#164B35]">
              All-India Geographical Coverage Audit (28 States + 8 Union Territories)
            </h3>
            <p className="text-xs text-[#68766B]">
              Honest district-level source completeness—missing records are flagged transparently without fabrication
            </p>
          </div>
          <input
            type="text"
            placeholder="Filter state or UT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-xs bg-[#F5F8F2] border border-[#E4EAE2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#237A4B]/30"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4EAE2] text-[#68766B] bg-[#F5F8F2]">
                <th className="py-2.5 px-3 font-semibold">State / UT</th>
                <th className="py-2.5 px-3 font-semibold">Type</th>
                <th className="py-2.5 px-3 font-semibold">LGD</th>
                <th className="py-2.5 px-3 font-semibold text-right">Districts</th>
                <th className="py-2.5 px-3 font-semibold text-right">SHC Soil</th>
                <th className="py-2.5 px-3 font-semibold text-right">Crop APY/UPAG</th>
                <th className="py-2.5 px-3 font-semibold text-right">CGWB Water</th>
                <th className="py-2.5 px-3 font-semibold text-right">Complete</th>
                <th className="py-2.5 px-3 font-semibold text-right">Coverage Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4EAE2]">
              {filtered.map((s) => (
                <tr key={s.state_name} className="hover:bg-[#FAFDF9]">
                  <td className="py-2 px-3 font-medium text-[#243329]">{s.state_name}</td>
                  <td className="py-2 px-3 text-[#68766B]">{s.admin_type}</td>
                  <td className="py-2 px-3 text-[#68766B] tabular-nums">{s.lgd_state_code}</td>
                  <td className="py-2 px-3 text-right tabular-nums">{s.district_count}</td>
                  <td className="py-2 px-3 text-right tabular-nums">{s.shc_districts}</td>
                  <td className="py-2 px-3 text-right tabular-nums">{s.crop_districts}</td>
                  <td className="py-2 px-3 text-right tabular-nums">{s.groundwater_districts}</td>
                  <td className="py-2 px-3 text-right tabular-nums font-medium text-[#237A4B]">{s.complete_districts}</td>
                  <td className="py-2 px-3 text-right">
                    <StatusBadge
                      status={`${s.coverage_score}%`}
                      tone={s.coverage_score >= 70 ? 'green' : s.coverage_score >= 40 ? 'amber' : 'red'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
