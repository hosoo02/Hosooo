'use client';

import { useState } from 'react';
import { Mail, MapPin, Github, Send, Check, AlertCircle } from 'lucide-react';
import { saveMessage } from '@/lib/data';

interface ContactFormProps {
  settings: {
    email: string;
    location: string;
    github: string;
    linkedin: string;
  };
}

export default function ContactForm({ settings }: ContactFormProps) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    if (form.name.trim().length < 2) errs.push('Нэрээ оруулна уу.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.push('Зөв и-мэйл хаяг оруулна уу.');
    if (form.subject.trim().length < 3) errs.push('Сэдэв оруулна уу.');
    if (form.message.trim().length < 10) errs.push('Мессеж хэт богино байна.');
    if (errs.length > 0) { setErrors(errs); return; }

    setLoading(true);
    setErrors([]);
    try {
      await saveMessage(form.name.trim(), form.email.trim(), form.subject.trim(), form.message.trim());
      setSuccess(true);
    } catch {
      setErrors(['Мессежийг хадгалж чадсангүй. Дахин оролдоно уу.']);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
          <Check className="h-8 w-8 text-accent" />
        </div>
        <h3 className="font-semibold text-lg text-light mb-2">Мессеж Илгээгдлээ!</h3>
        <p className="text-muted text-sm">48 цагийн дотор хариу өгнө.</p>
        <button onClick={() => { setSuccess(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
          className="inline-block mt-6 text-accent hover:underline text-sm">
          Дахин илгээх
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
      {/* Зүүн: Мэдээлэл */}
      <div className="lg:col-span-5 reveal">
        <p className="font-mono text-accent text-xs tracking-[0.25em] uppercase mb-3">Холбоо Барих</p>
        <h1 className="font-display text-6xl md:text-7xl text-light leading-none mb-6">Хамт<br />Байгуулъя.</h1>
        <p className="text-muted leading-relaxed font-light mb-12">
          Төсөл, боломж эсвэл зүгээр ярилцмаар байна уу? Шуудан хайрцаг минь үргэлж нээлттэй.
        </p>
        <div className="space-y-6">
          {settings.email && (
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center flex-shrink-0">
                <Mail className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="font-mono text-muted text-xs mb-0.5">И-мэйл</p>
                <a href={`mailto:${settings.email}`} className="text-light hover:text-accent transition-colors text-sm">
                  {settings.email}
                </a>
              </div>
            </div>
          )}
          {settings.location && (
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center flex-shrink-0">
                <MapPin className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="font-mono text-muted text-xs mb-0.5">Байршил</p>
                <span className="text-light text-sm">{settings.location}</span>
              </div>
            </div>
          )}
          {settings.github && (
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center flex-shrink-0">
                <Github className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="font-mono text-muted text-xs mb-0.5">GitHub</p>
                <a href={`https://github.com/${settings.github}`} target="_blank" rel="noopener"
                  className="text-light hover:text-accent transition-colors text-sm">
                  @{settings.github}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Баруун: Маягт */}
      <div className="lg:col-span-7 reveal" style={{ animationDelay: '0.1s' }}>
        <div className="bg-surface border border-border rounded-2xl p-8 md:p-10">
          {errors.length > 0 && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
              <ul className="text-red-400 text-sm space-y-1">
                {errors.map((e, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" /> {e}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-muted text-xs uppercase tracking-wider mb-2">Нэр</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Таны нэр"
                  className="w-full bg-surfaceHi border border-border rounded-xl text-light placeholder-muted/50 px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors" />
              </div>
              <div>
                <label className="block font-mono text-muted text-xs uppercase tracking-wider mb-2">И-мэйл</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="таны@имэйл.мн"
                  className="w-full bg-surfaceHi border border-border rounded-xl text-light placeholder-muted/50 px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors" />
              </div>
            </div>
            <div>
              <label className="block font-mono text-muted text-xs uppercase tracking-wider mb-2">Сэдэв</label>
              <input type="text" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                placeholder="Төслийн санал, хамтын ажиллагаа..."
                className="w-full bg-surfaceHi border border-border rounded-xl text-light placeholder-muted/50 px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors" />
            </div>
            <div>
              <label className="block font-mono text-muted text-xs uppercase tracking-wider mb-2">Мессеж</label>
              <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                rows={6} placeholder="Төслийнхөө талаар хэлнэ үү..."
                className="w-full bg-surfaceHi border border-border rounded-xl text-light placeholder-muted/50 px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors resize-none" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-accent text-bg font-semibold py-3 rounded-xl hover:bg-accent-dark transition-colors disabled:opacity-60">
              {loading ? 'Илгээж байна...' : <><Send className="h-4 w-4" /> Мессеж Илгээх</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
