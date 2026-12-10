import React from 'react';
import { providerLogoUrl } from '@/lib/tmdb';

/** The studios behind the film, each in its own mark. */
export default function MovieCompanies({ companies = [] }) {
  if (!companies.length) return null;

  return (
    <section className="mt-16 border-t border-white/10 pt-8 max-[767px]:mt-12 max-[767px]:pt-7">
      <h2 className="text-section-label">Made by</h2>

      <div className="mt-6 flex flex-wrap gap-3">
        {companies.map((company) => (
          <div
            key={company.name}
            className="flex items-center gap-3 rounded-[10px] border border-white/10 bg-white/5 px-3 py-2"
          >
            <img
              src={providerLogoUrl(company.logo)}
              alt=""
              className="company-logo h-6 w-auto max-w-[64px] object-contain"
            />
            <span className="text-caption-italic text-zinc-400">{company.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}