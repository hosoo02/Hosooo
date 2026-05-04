'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { loadAllData, PortfolioData, DEFAULT_SETTINGS, DEFAULT_PROJECTS, DEFAULT_EXPERIENCE } from '@/lib/data';

const FALLBACK: PortfolioData = {
  settings: DEFAULT_SETTINGS,
  projects: DEFAULT_PROJECTS.map((p, i) => ({ ...p, id: `default_${i}` })),
  experience: DEFAULT_EXPERIENCE.map((e, i) => ({ ...e, id: `default_${i}` })),
};

export default function ExperiencePage() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData()
      .then(d => setData(d))
      .catch(() => setData(FALLBACK))
      .finally(() => setLoading(false));
  }, []);

  const display = data ?? FALLBACK;
  const { settings, experience } = display;

  return (
    <>
      <Navbar name={settings.name} />
      <main className="pt-32 pb-20 px-6 md:px-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-20 reveal">
            <p className="font-mono text-accent text-xs tracking-[0.25em] uppercase mb-3">Карьер</p>
            <h1 className="font-display text-7xl md:text-8xl text-light leading-none">Туршлага</h1>
            <p className="text-muted mt-4 font-light">Арав гаруй жилийн барьж, хүргэж, масштабжуулсан ажлын туршлага.</p>
          </div>

          {loading ? (
            <div className="space-y-12">
              {[0,1,2].map(i => <div key={i} className="bg-surface border border-border rounded-xl p-8 animate-pulse h-36 ml-14 md:ml-20" />)}
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-4 md:left-6 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-12">
                {experience.map((exp, i) => (
                  <div key={exp.id} className="reveal relative pl-14 md:pl-20" style={{ animationDelay: `${i * 0.1}s` }}>
                    <div className="absolute left-0 top-1 w-8 h-8 md:w-12 md:h-12 rounded-full bg-surface border border-border flex items-center justify-center">
                      {i === 0 ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
                      ) : (
                        <div className="w-2.5 h-2.5 rounded-full bg-border" />
                      )}
                    </div>
                    <div className="bg-surface border border-border rounded-xl p-6 md:p-8 hover:border-accent/20 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-3">
                        <div>
                          <h2 className="font-semibold text-lg text-light">{exp.role}</h2>
                          <p className="text-accent font-medium text-sm">{exp.company}</p>
                        </div>
                        <span className="font-mono text-muted text-xs whitespace-nowrap">{exp.period}</span>
                      </div>
                      <p className="text-muted text-sm leading-relaxed">{exp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
