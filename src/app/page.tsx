'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Github, ExternalLink } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { loadAllData, PortfolioData, DEFAULT_SETTINGS, DEFAULT_PROJECTS, DEFAULT_EXPERIENCE } from '@/lib/data';

const FALLBACK: PortfolioData = {
  settings: DEFAULT_SETTINGS,
  projects: DEFAULT_PROJECTS.map((p, i) => ({ ...p, id: `default_${i}` })),
  experience: DEFAULT_EXPERIENCE.map((e, i) => ({ ...e, id: `default_${i}` })),
};

export default function HomePage() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData()
      .then(d => setData(d))
      .catch(err => {
        console.error('Firebase error:', err);
        setData(FALLBACK);
      })
      .finally(() => setLoading(false));
  }, []);

  const display = data ?? FALLBACK;
  const { settings, projects } = display;
  const parts = (settings.tagline || '').split(' ');
  const firstWord = parts[0];
  const rest = parts.slice(1).join(' ');

  return (
    <>
      <Navbar name={settings.name} />
      <main className="overflow-hidden">
        <section className="relative min-h-screen flex items-center pt-16 px-6 md:px-12 overflow-hidden">
          <div
            className="absolute top-1/4 right-0 w-[600px] h-[600px] rounded-full opacity-5 pointer-events-none"
            style={{ background: 'radial-gradient(circle, #e8ff47 0%, transparent 70%)' }}
          />
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center py-20">
            <div className="lg:col-span-7 space-y-8 reveal">
              <p className="font-mono text-accent text-xs tracking-[0.3em] uppercase">{settings.title}</p>
              <h1 className="font-display text-[clamp(4rem,10vw,9rem)] leading-none text-light">
                {firstWord}
                {rest && (<><br /><span className="text-accent">{rest}</span></>)}
              </h1>
              <p className="text-lg text-muted max-w-xl leading-relaxed font-light">{settings.bio}</p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link href="/projects" className="inline-flex items-center gap-2 bg-accent text-bg font-semibold px-6 py-3 rounded-lg hover:bg-accent-dark transition-colors">
                  Төслүүд Харах <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="inline-flex items-center gap-2 border border-border text-light font-medium px-6 py-3 rounded-lg hover:border-accent/50 hover:text-accent transition-colors">
                  Ярилцъя
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 reveal">
              <div className="relative">
                <div className="absolute -inset-2 bg-accent/5 rounded-2xl blur-xl" />
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-border">
                  <Image
                    src={settings.avatar || 'https://picsum.photos/seed/architect/800/1000'}
                    alt={settings.name}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover grayscale hover:grayscale-0 transition-all duration-700 scale-105 hover:scale-100"
                  />
                  <div className="absolute bottom-4 left-4 bg-bg/80 backdrop-blur px-3 py-1.5 rounded-lg border border-border">
                    <span className="font-mono text-xs text-accent">{new Date().getFullYear()} · Боломжтой</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 px-6 md:px-12 border-t border-border">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-12 reveal">
              <span className="font-mono text-accent text-xs tracking-[0.25em] uppercase">Стек</span>
              <div className="h-px flex-1 bg-border" />
            </div>
          </div>
        </section>

        <section className="py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-12 reveal">
              <div>
                <p className="font-mono text-accent text-xs tracking-[0.25em] uppercase mb-2">Ажил</p>
                <h2 className="font-display text-5xl text-light">Сонгосон Төслүүд</h2>
              </div>
              <Link href="/projects" className="hidden md:flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors">
                Бүх төслүүд <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[0,1,2].map(i => <div key={i} className="bg-surface border border-border rounded-xl p-6 animate-pulse h-48" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {projects.slice(0, 3).map((project, i) => (
                  <article key={project.id} className="reveal group bg-surface border border-border rounded-xl p-6 hover:border-accent/30 transition-all duration-300" style={{ animationDelay: `${i * 0.1}s` }}>
                    <div className="flex items-start justify-between mb-4">
                      <span className="font-mono text-muted text-xs">{project.year}</span>
                      <div className="flex gap-2">
                        <a href={project.github !== '#' ? project.github : `https://github.com/${settings.github}`} target="_blank" rel="noopener" className="text-muted hover:text-accent transition-colors">
                          <Github className="h-4 w-4" />
                        </a>
                        {project.url && project.url !== '#' && (
                          <a href={project.url} target="_blank" className="text-muted hover:text-accent transition-colors"><ExternalLink className="h-4 w-4" /></a>
                        )}
                      </div>
                    </div>
                    <h3 className="font-semibold text-light text-lg mb-2 group-hover:text-accent transition-colors">{project.title}</h3>
                    <p className="text-muted text-sm leading-relaxed mb-4">{project.description}</p>
                    <div className="flex flex-wrap gap-2">{project.tech.map(t => <span key={t} className="tag">{t}</span>)}</div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto reveal">
            <div className="bg-surface border border-border rounded-2xl p-12 md:p-16 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 50%, #e8ff47 0%, transparent 60%)' }} />
              <div className="relative">
                <h2 className="font-display text-5xl md:text-6xl text-light mb-4">Барихад бэлэн үү?</h2>
                <p className="text-muted max-w-md mx-auto mb-8 font-light">Санааны дотор төсөл байна уу? Архитектур, хугацаа болон боломжуудын талаар ярилцъя.</p>
                <Link href="/contact" className="inline-flex items-center gap-2 bg-accent text-bg font-semibold px-8 py-3 rounded-lg hover:bg-accent-dark transition-colors">
                  Ярилцлага Эхлүүлэх <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer settings={settings} />
    </>
  );
}
