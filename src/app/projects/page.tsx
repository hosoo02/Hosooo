'use client';

import { useEffect, useState } from 'react';
import { Github, ExternalLink, Box } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { loadAllData, PortfolioData, DEFAULT_SETTINGS, DEFAULT_PROJECTS, DEFAULT_EXPERIENCE } from '@/lib/data';

const FALLBACK: PortfolioData = {
  settings: DEFAULT_SETTINGS,
  projects: DEFAULT_PROJECTS.map((p, i) => ({ ...p, id: `default_${i}` })),
  experience: DEFAULT_EXPERIENCE.map((e, i) => ({ ...e, id: `default_${i}` })),
};

export default function ProjectsPage() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData()
      .then(d => setData(d))
      .catch(() => setData(FALLBACK))
      .finally(() => setLoading(false));
  }, []);

  const display = data ?? FALLBACK;
  const { settings, projects } = display;

  return (
    <>
      <Navbar name={settings.name} />
      <main className="pt-32 pb-20 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16 reveal">
            <p className="font-mono text-accent text-xs tracking-[0.25em] uppercase mb-3">Портфолио</p>
            <h1 className="font-display text-7xl md:text-8xl text-light leading-none">Бүх Төслүүд</h1>
            <p className="text-muted mt-4 max-w-lg font-light">Анхааралтайгаар бүтээсэн системүүд, платформ, хэрэгслүүдийн цуглуулга.</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0,1,2,3].map(i => <div key={i} className="bg-surface border border-border rounded-xl p-8 animate-pulse h-56" />)}
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-24 text-muted"><p>Одоогоор төсөл байхгүй байна.</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project, i) => (
                <article key={project.id} className="reveal group bg-surface border border-border rounded-xl overflow-hidden hover:border-accent/30 transition-all duration-300" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-surfaceHi border border-border flex items-center justify-center">
                          <Box className="h-5 w-5 text-accent" />
                        </div>
                        <span className="font-mono text-muted text-xs">{project.year}</span>
                      </div>
                      <div className="flex gap-3">
                        <a href={project.github !== '#' ? project.github : `https://github.com/${settings.github}`} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-xs border border-border text-muted px-3 py-1.5 rounded-lg hover:text-accent hover:border-accent/40 transition-colors">
                          <Github className="h-4 w-4" /> GitHub
                        </a>
                        {project.url && project.url !== '#' && (
                          <a href={project.url} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-xs bg-accent text-bg font-semibold px-3 py-1.5 rounded-lg hover:bg-accent-dark transition-colors">
                            <ExternalLink className="h-4 w-4" /> Харах
                          </a>
                        )}
                      </div>
                    </div>
                    <h2 className="font-semibold text-xl text-light mb-3 group-hover:text-accent transition-colors">{project.title}</h2>
                    <p className="text-muted text-sm leading-relaxed mb-6">{project.description}</p>
                    <div className="flex flex-wrap gap-2">{project.tech.map(t => <span key={t} className="tag">{t}</span>)}</div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
