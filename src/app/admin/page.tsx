'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Inbox, Database, Save, Plus, Trash2,
  ArrowLeft, Check, X, Upload, Eye, Reply, User, Code, Briefcase, Mail,
  LogOut, Loader2, ShieldCheck,
} from 'lucide-react';
import {
  getSettings, saveSettings, getProjects, saveAllProjects,
  getExperience, saveAllExperience, getMessages, markMessageRead,
  deleteMessage, countUnread, uploadAvatar,
  Settings, Project, Experience, Message,
} from '@/lib/data';
import { auth, signOut, onAuthChange } from '@/lib/auth';

type Tab = 'content' | 'inbox' | 'database';

export default function AdminPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<any>(null);

  const [tab, setTab] = useState<Tab>('content');
  const [flash, setFlash] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState<Settings>({
    name: '', title: '', tagline: '', bio: '', avatar: '',
    email: '', location: '', github: '', linkedin: '', twitter: '',
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [unread, setUnread] = useState(0);

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarProgress, setAvatarProgress] = useState(0);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // ── Auth guard ──
  useEffect(() => {
    const unsub = onAuthChange(u => {
      setUser(u);
      setAuthChecked(true);
      if (!u) router.replace('/admin/login');
    });
    return unsub;
  }, [router]);

  // ── Load data after auth ──
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [s, p, e, m, u] = await Promise.all([
          getSettings(), getProjects(), getExperience(), getMessages(), countUnread(),
        ]);
        setSettings(s);
        setProjects(p);
        setExperience(e);
        setMessages(m);
        setUnread(u);
      } catch {
        showFlash('Өгөгдөл ачаалахад алдаа гарлаа.', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const showFlash = (msg: string, type: 'success' | 'error' = 'success') => {
    setFlash({ msg, type });
    setTimeout(() => setFlash(null), 4000);
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/admin/login');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        saveSettings(settings),
        saveAllProjects(projects.map((p, i) => ({ ...p, sort: i }))),
        saveAllExperience(experience.map((e, i) => ({ ...e, sort: i }))),
      ]);
      showFlash('Өөрчлөлтүүд хадгалагдаж нийтлэгдлээ!');
    } catch {
      showFlash('Хадгалахад алдаа гарлаа.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    setAvatarProgress(0);
    try {
      const url = await uploadAvatar(file, pct => setAvatarProgress(pct));
      setSettings(s => ({ ...s, avatar: url }));
      showFlash('Зураг амжилттай upload хийгдлээ!');
    } catch {
      showFlash('Зураг upload хийхэд алдаа гарлаа.', 'error');
    } finally {
      setAvatarUploading(false);
    }
  };

  const addProject = () => setProjects(p => [...p, {
    title: '', description: '', tech: [], url: '', github: '',
    year: String(new Date().getFullYear()), sort: p.length,
  }]);
  const updateProject = (i: number, key: keyof Project, val: any) =>
    setProjects(p => p.map((item, idx) => idx === i ? { ...item, [key]: val } : item));
  const removeProject = (i: number) => setProjects(p => p.filter((_, idx) => idx !== i));

  const addExp = () => setExperience(e => [...e, { company: '', role: '', period: '', description: '', sort: e.length }]);
  const updateExp = (i: number, key: keyof Experience, val: string) =>
    setExperience(e => e.map((item, idx) => idx === i ? { ...item, [key]: val } : item));
  const removeExp = (i: number) => setExperience(e => e.filter((_, idx) => idx !== i));

  const handleMarkRead = async (id: string) => {
    await markMessageRead(id);
    setMessages(m => m.map(msg => msg.id === id ? { ...msg, readAt: { seconds: Date.now() / 1000 } as any } : msg));
    setUnread(u => Math.max(0, u - 1));
    showFlash('Мессеж уншсан гэж тэмдэглэгдлээ.');
  };

  const handleDeleteMsg = async (id: string) => {
    if (!confirm('Мессежийг бүрмөсөн устгах уу?')) return;
    await deleteMessage(id);
    setMessages(m => m.filter(msg => msg.id !== id));
    showFlash('Мессеж устгагдлаа.');
  };

  const fieldClass = 'w-full bg-surfaceHi border border-border rounded-xl text-light placeholder-muted/40 px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors';
  const labelClass = 'block font-mono text-muted text-xs uppercase tracking-wider mb-2';

  // Loading states
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }
  if (!user) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-mono text-muted text-sm">Ачаалж байна...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg text-light">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-surface border-r border-border z-50 flex flex-col py-8">
        <div className="px-6 mb-2">
          <p className="font-display text-xl text-accent">{settings.name || 'Портфолио'}</p>
          <p className="font-mono text-muted text-xs mt-1 tracking-widest uppercase">Админ Консол</p>
        </div>

        {/* User badge */}
        <div className="px-6 mb-6">
          <div className="flex items-center gap-2 bg-accent/5 border border-accent/10 rounded-xl px-3 py-2">
            <ShieldCheck className="h-3.5 w-3.5 text-accent flex-shrink-0" />
            <span className="font-mono text-xs text-accent truncate">{user.email}</span>
          </div>
        </div>

        {flash && (
          <div className={`mx-4 mb-4 px-4 py-3 rounded-xl text-xs font-medium ${
            flash.type === 'success'
              ? 'bg-accent/10 text-accent border border-accent/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            {flash.msg}
          </div>
        )}

        {tab === 'content' && (
          <div className="px-4 mb-6">
            <button onClick={handleSave} disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-accent text-bg font-semibold text-sm py-3 rounded-xl hover:bg-accent-dark transition-colors disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Хадгалж байна...' : 'Нийтлэх'}
            </button>
          </div>
        )}

        <nav className="px-4 space-y-1 flex-1">
          {([
            { id: 'content', label: 'Контент', icon: LayoutDashboard },
            { id: 'inbox', label: 'Ирсэн Мессеж', icon: Inbox },
            { id: 'database', label: 'Мэдээллийн Сан', icon: Database },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all ${
                tab === id ? 'text-accent bg-accent/6' : 'text-muted hover:text-light hover:bg-surfaceHi'
              }`}>
              <Icon className="h-4 w-4" />
              {label}
              {id === 'inbox' && unread > 0 && (
                <span className="ml-auto bg-accent text-bg text-xs font-bold px-2 py-0.5 rounded-full">{unread}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="px-4 mt-auto space-y-1">
          <a href="/" className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-muted hover:text-light hover:bg-surfaceHi transition-all">
            <ArrowLeft className="h-4 w-4" /> Сайт Харах
          </a>
          <button onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-muted hover:text-red-400 hover:bg-red-500/5 transition-all">
            <LogOut className="h-4 w-4" /> Гарах
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-64 flex-1 p-10">
        <header className="mb-10">
          <p className="font-mono text-accent text-xs tracking-[0.25em] uppercase mb-2">Ажлын Орчин</p>
          <h1 className="font-display text-5xl text-light">
            {tab === 'inbox' ? 'Ирсэн Мессеж' : tab === 'database' ? 'Мэдээллийн Сан' : 'Контент Менежер'}
          </h1>
        </header>

        {/* ══ CONTENT ══ */}
        {tab === 'content' && (
          <div className="space-y-6">
            {/* About */}
            <div className="bg-surface border border-border rounded-2xl p-8">
              <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
                <User className="h-5 w-5 text-accent" /> Тухай
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className={labelClass}>Бүтэн Нэр</label>
                  <input className={fieldClass} value={settings.name}
                    onChange={e => setSettings(s => ({ ...s, name: e.target.value }))} />
                </div>
                <div>
                  <label className={labelClass}>Мэргэжлийн Цол</label>
                  <input className={fieldClass} value={settings.title}
                    onChange={e => setSettings(s => ({ ...s, title: e.target.value }))} />
                </div>
              </div>
              <div className="mb-5">
                <label className={labelClass}>Баатрын Уриа</label>
                <input className={fieldClass} value={settings.tagline}
                  onChange={e => setSettings(s => ({ ...s, tagline: e.target.value }))} />
              </div>
              <div className="mb-5">
                <label className={labelClass}>Намтар</label>
                <textarea rows={4} className={fieldClass} value={settings.bio}
                  onChange={e => setSettings(s => ({ ...s, bio: e.target.value }))} />
              </div>
              {/* Avatar */}
              <div>
                <label className={labelClass}>Профайл Зураг</label>
                <div className="flex items-start gap-4">
                  {settings.avatar && (
                    <img src={settings.avatar} alt="avatar"
                      className="w-20 h-20 rounded-xl object-cover border border-border flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <input className={`${fieldClass} mb-3`} value={settings.avatar}
                      placeholder="URL эсвэл доороос upload хийнэ үү"
                      onChange={e => setSettings(s => ({ ...s, avatar: e.target.value }))} />
                    <button onClick={() => avatarInputRef.current?.click()} disabled={avatarUploading}
                      className="flex items-center gap-2 text-sm border border-border text-muted px-4 py-2 rounded-lg hover:text-accent hover:border-accent/40 transition-colors disabled:opacity-60">
                      <Upload className="h-4 w-4" />
                      {avatarUploading ? `Uploading... ${avatarProgress}%` : 'Firebase-руу Upload'}
                    </button>
                    <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                    {avatarUploading && (
                      <div className="mt-2 h-1.5 bg-surfaceHi rounded-full overflow-hidden">
                        <div className="h-full bg-accent transition-all" style={{ width: `${avatarProgress}%` }} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact info */}
            <div className="bg-surface border border-border rounded-2xl p-8">
              <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
                <Mail className="h-5 w-5 text-accent" /> Холбоо Барих
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {([
                  ['И-мэйл', 'email'], ['Байршил', 'location'],
                  ['GitHub', 'github'], ['LinkedIn', 'linkedin'], ['Twitter', 'twitter'],
                ] as [string, keyof Settings][]).map(([label, key]) => (
                  <div key={key}>
                    <label className={labelClass}>{label}</label>
                    <input className={fieldClass} value={settings[key]}
                      onChange={e => setSettings(s => ({ ...s, [key]: e.target.value }))} />
                  </div>
                ))}
              </div>
            </div>

            {/* Projects */}
            <div className="bg-surface border border-border rounded-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-semibold text-lg flex items-center gap-2">
                  <Code className="h-5 w-5 text-accent" /> Төслүүд
                  <span className="font-mono text-muted text-xs ml-2">{projects.length} бичлэг</span>
                </h2>
                <button onClick={addProject}
                  className="flex items-center gap-1.5 text-xs text-accent border border-accent/30 px-3 py-1.5 rounded-lg hover:bg-accent/5 transition-colors">
                  <Plus className="h-3.5 w-3.5" /> Нэмэх
                </button>
              </div>
              <div className="space-y-4">
                {projects.map((p, i) => (
                  <div key={i} className="bg-surfaceHi border border-border rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-muted text-xs">Төсөл #{i + 1}</span>
                      <button onClick={() => removeProject(i)} className="text-muted hover:text-red-400 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Гарчиг</label>
                        <input className={fieldClass} value={p.title}
                          onChange={e => updateProject(i, 'title', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Жил</label>
                        <input className={fieldClass} value={p.year}
                          onChange={e => updateProject(i, 'year', e.target.value)} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Тайлбар</label>
                        <textarea rows={2} className={fieldClass} value={p.description}
                          onChange={e => updateProject(i, 'description', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Технологи (таслалаар)</label>
                        <input className={fieldClass} value={p.tech.join(', ')}
                          onChange={e => updateProject(i, 'tech', e.target.value.split(',').map(t => t.trim()).filter(Boolean))} />
                      </div>
                      <div>
                        <label className={labelClass}>Шууд URL</label>
                        <input className={fieldClass} value={p.url}
                          onChange={e => updateProject(i, 'url', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>GitHub URL</label>
                        <input className={fieldClass} value={p.github}
                          onChange={e => updateProject(i, 'github', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div className="bg-surface border border-border rounded-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-semibold text-lg flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-accent" /> Туршлага
                </h2>
                <button onClick={addExp}
                  className="flex items-center gap-1.5 text-xs text-accent border border-accent/30 px-3 py-1.5 rounded-lg hover:bg-accent/5 transition-colors">
                  <Plus className="h-3.5 w-3.5" /> Нэмэх
                </button>
              </div>
              <div className="space-y-4">
                {experience.map((e, i) => (
                  <div key={i} className="bg-surfaceHi border border-border rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-muted text-xs">Бичлэг #{i + 1}</span>
                      <button onClick={() => removeExp(i)} className="text-muted hover:text-red-400 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Компани</label>
                        <input className={fieldClass} value={e.company}
                          onChange={ev => updateExp(i, 'company', ev.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Үүрэг</label>
                        <input className={fieldClass} value={e.role}
                          onChange={ev => updateExp(i, 'role', ev.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Хугацаа</label>
                        <input className={fieldClass} value={e.period} placeholder="2022 — Одоо"
                          onChange={ev => updateExp(i, 'period', ev.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Тайлбар</label>
                        <input className={fieldClass} value={e.description}
                          onChange={ev => updateExp(i, 'description', ev.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══ INBOX ══ */}
        {tab === 'inbox' && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-24 text-muted">
                <Inbox className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>Одоогоор мессеж байхгүй байна.</p>
              </div>
            ) : messages.map(msg => {
              const isUnread = !msg.readAt;
              return (
                <div key={msg.id} className={`relative bg-surface border rounded-2xl p-8 ${isUnread ? 'border-accent/20' : 'border-border'}`}>
                  {isUnread && <span className="absolute top-5 right-5 w-2 h-2 rounded-full bg-accent" />}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-light">{msg.name}</span>
                        {isUnread && <span className="font-mono text-accent text-xs border border-accent/30 px-2 py-0.5 rounded-full">Шинэ</span>}
                      </div>
                      <a href={`mailto:${msg.email}`} className="font-mono text-xs text-muted hover:text-accent transition-colors">{msg.email}</a>
                    </div>
                    <span className="font-mono text-muted text-xs whitespace-nowrap">
                      {msg.createdAt?.seconds ? new Date(msg.createdAt.seconds * 1000).toLocaleString('mn-MN') : ''}
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-light mb-2">{msg.subject}</p>
                  <p className="text-muted text-sm leading-relaxed mb-6 whitespace-pre-wrap">{msg.message}</p>
                  <div className="flex gap-3 flex-wrap">
                    <a href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                      className="flex items-center gap-1.5 text-xs bg-accent text-bg font-semibold px-4 py-2 rounded-lg hover:bg-accent-dark transition-colors">
                      <Reply className="h-3.5 w-3.5" /> Хариулах
                    </a>
                    {isUnread && (
                      <button onClick={() => msg.id && handleMarkRead(msg.id)}
                        className="flex items-center gap-1.5 text-xs border border-border text-muted px-4 py-2 rounded-lg hover:text-light hover:border-muted transition-colors">
                        <Check className="h-3.5 w-3.5" /> Уншсан
                      </button>
                    )}
                    <button onClick={() => msg.id && handleDeleteMsg(msg.id)}
                      className="flex items-center gap-1.5 text-xs border border-border text-muted px-4 py-2 rounded-lg hover:text-red-400 hover:border-red-400/30 transition-colors">
                      <Trash2 className="h-3.5 w-3.5" /> Устгах
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ══ DATABASE ══ */}
        {tab === 'database' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
              {[
                ['Тохиргоо', '1'],
                ['Төслүүд', String(projects.length)],
                ['Туршлага', String(experience.length)],
                ['Мессеж', String(messages.length)],
                ['Уншаагүй', String(unread)],
              ].map(([label, count]) => (
                <div key={label} className="bg-surface border border-border rounded-2xl p-6 text-center">
                  <p className="font-display text-4xl text-light">{count}</p>
                  <p className="font-mono text-muted text-xs mt-1 uppercase tracking-wider">{label}</p>
                </div>
              ))}
            </div>
            <div className="bg-surface border border-border rounded-2xl p-8">
              <h2 className="font-semibold text-lg mb-5 flex items-center gap-2">
                <Database className="h-5 w-5 text-accent" /> Firebase Холболт
              </h2>
              <dl className="space-y-3 font-mono text-sm">
                {[
                  ['Нэвтэрсэн', user.email],
                  ['Төрөл', 'Firebase Firestore'],
                  ['Хадгалалт', 'Firebase Storage'],
                  ['Проект', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '(тохируулаагүй)'],
                  ['Хэсгүүд', 'settings · projects · experience · messages'],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-4">
                    <dt className="text-muted w-36 flex-shrink-0">{k}</dt>
                    <dd className="text-light break-all">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
