import {
  doc, getDoc, setDoc, collection,
  getDocs, addDoc, deleteDoc, updateDoc,
  query, orderBy, serverTimestamp, Timestamp
} from 'firebase/firestore';
import {
  ref, uploadBytesResumable, getDownloadURL, deleteObject
} from 'firebase/storage';
import { getDb, getStorageInstance } from './firebase';

// ── Төрлүүд ──────────────────────────────────────────────────────────────────
export interface Settings {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  avatar: string;
  email: string;
  location: string;
  github: string;
  linkedin: string;
  twitter: string;
}

export interface Project {
  id?: string;
  title: string;
  description: string;
  tech: string[];
  url: string;
  github: string;
  year: string;
  sort: number;
}

export interface Experience {
  id?: string;
  company: string;
  role: string;
  period: string;
  description: string;
  sort: number;
}

export interface Message {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  readAt: Timestamp | null;
  createdAt: Timestamp;
}

export interface PortfolioData {
  settings: Settings;
  projects: Project[];
  experience: Experience[];
}

// ── Анхны өгөгдөл ────────────────────────────────────────────────────────────
export const DEFAULT_SETTINGS: Settings = {
  name: 'Алекс Морган',
  title: 'Бүтэн Стек Архитектор',
  tagline: 'Дижитал Бүтцүүдийг Барьж Байна.',
  bio: 'Би томоохон хэмжээний системүүдийг зохион байгуулж, зөвхөн ажилладаг төдийгүй тэсвэртэй интерфэйсүүдийг бүтээдэг.',
  avatar: 'https://picsum.photos/seed/architect/800/1000',
  email: 'alex@architectportfolio.dev',
  location: 'Сан Франциско, Калифорни',
  github: 'alexmorgan',
  linkedin: 'alexmorgan',
  twitter: '@alexmorgan_dev',
};

export const DEFAULT_PROJECTS: Omit<Project, 'id'>[] = [
  {
    title: 'FinCore Платформ',
    description: '50k TPS дамжуулалт, 10ms-ээс доош хоцролттой санхүүгийн гүйлгээний өндөр хурдны хөдөлгүүр.',
    tech: ['PHP', 'Redis', 'PostgreSQL'],
    url: '#', github: '#', year: '2024', sort: 0,
  },
  {
    title: 'CloudMesh Хяналтын Самбар',
    description: 'Олон үүлэн дэд бүтцийн бодит цагийн хяналт, таамагт автоматаар хэмжээ өөрчлөлт.',
    tech: ['React', 'Node.js', 'AWS'],
    url: '#', github: '#', year: '2023', sort: 1,
  },
  {
    title: 'DataSync API',
    description: '12 аж ахуйн нэгжийн системийг холбосон хоёр талын өгөгдөл синхрончлолын давхарга.',
    tech: ['GraphQL', 'TypeScript', 'Docker'],
    url: '#', github: '#', year: '2023', sort: 2,
  },
];

export const DEFAULT_EXPERIENCE: Omit<Experience, 'id'>[] = [
  {
    company: 'Нексус Системс', role: 'Гол Архитектор', period: '2021 — Одоо',
    description: 'Өдөр бүр 2 сая+ идэвхтэй хэрэглэгчтэй платформын архитектурын шийдвэрүүдийг удирдаж байна.', sort: 0,
  },
  {
    company: 'ВаултПэй', role: 'Ахлах Бэкэнд Инженер', period: '2018 — 2021',
    description: 'Төлбөрийн боловсруулалтын гол хөдөлгүүрийг эхнээс нь барьсан.', sort: 1,
  },
  {
    company: 'ДевСтудио Агентлаг', role: 'Бүтэн Стек Хөгжүүлэгч', period: '2015 — 2018',
    description: 'Янз бүрийн салбарт 30+ үйлчлүүлэгчийн төслийг хүргэсэн.', sort: 2,
  },
];

// ── Тохиргоо ─────────────────────────────────────────────────────────────────
export async function getSettings(): Promise<Settings> {
  const snap = await getDoc(doc(getDb(), 'portfolio', 'settings'));
  if (snap.exists()) return snap.data() as Settings;
  // Анхны утга байхгүй бол хадгалах
  await setDoc(doc(getDb(), 'portfolio', 'settings'), DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function saveSettings(settings: Settings): Promise<void> {
  await setDoc(doc(getDb(), 'portfolio', 'settings'), settings);
}

// ── Төслүүд ──────────────────────────────────────────────────────────────────
export async function getProjects(): Promise<Project[]> {
  const snap = await getDocs(query(collection(getDb(), 'projects'), orderBy('sort')));
  if (!snap.empty) {
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Project));
  }
  // Анхны утга оруулах
  for (const p of DEFAULT_PROJECTS) {
    await addDoc(collection(getDb(), 'projects'), p);
  }
  return DEFAULT_PROJECTS.map((p, i) => ({ ...p, id: `default_${i}` }));
}

export async function saveProject(project: Omit<Project, 'id'>, id?: string): Promise<string> {
  if (id) {
    await setDoc(doc(getDb(), 'projects', id), project);
    return id;
  }
  const docRef = await addDoc(collection(getDb(), 'projects'), project);
  return docRef.id;
}

export async function deleteProject(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), 'projects', id));
}

export async function saveAllProjects(projects: Omit<Project, 'id'>[]): Promise<void> {
  const existing = await getDocs(collection(getDb(), 'projects'));
  for (const d of existing.docs) await deleteDoc(d.ref);
  for (const p of projects) await addDoc(collection(getDb(), 'projects'), p);
}

// ── Туршлага ─────────────────────────────────────────────────────────────────
export async function getExperience(): Promise<Experience[]> {
  const snap = await getDocs(query(collection(getDb(), 'experience'), orderBy('sort')));
  if (!snap.empty) {
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Experience));
  }
  for (const e of DEFAULT_EXPERIENCE) {
    await addDoc(collection(getDb(), 'experience'), e);
  }
  return DEFAULT_EXPERIENCE.map((e, i) => ({ ...e, id: `default_${i}` }));
}

export async function saveAllExperience(experience: Omit<Experience, 'id'>[]): Promise<void> {
  const existing = await getDocs(collection(getDb(), 'experience'));
  for (const d of existing.docs) await deleteDoc(d.ref);
  for (const e of experience) await addDoc(collection(getDb(), 'experience'), e);
}

// ── Мессежүүд ────────────────────────────────────────────────────────────────
export async function saveMessage(
  name: string, email: string, subject: string, message: string
): Promise<void> {
  await addDoc(collection(getDb(), 'messages'), {
    name, email, subject, message,
    readAt: null,
    createdAt: serverTimestamp(),
  });
}

export async function getMessages(): Promise<Message[]> {
  const snap = await getDocs(query(collection(getDb(), 'messages'), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Message));
}

export async function markMessageRead(id: string): Promise<void> {
  await updateDoc(doc(getDb(), 'messages', id), { readAt: serverTimestamp() });
}

export async function deleteMessage(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), 'messages', id));
}

export async function countUnread(): Promise<number> {
  const msgs = await getMessages();
  return msgs.filter(m => !m.readAt).length;
}

// ── Firebase Storage — зураг upload ─────────────────────────────────────────
export async function uploadAvatar(
  file: File,
  onProgress?: (pct: number) => void
): Promise<string> {
  const storageRef = ref(getStorageInstance(), `avatars/${Date.now()}_${file.name}`);
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      'state_changed',
      snapshot => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(pct);
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}

export async function uploadProjectImage(
  file: File,
  onProgress?: (pct: number) => void
): Promise<string> {
  const storageRef = ref(getStorageInstance(), `projects/${Date.now()}_${file.name}`);
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      'state_changed',
      snapshot => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(pct);
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}

// ── Бүх өгөгдлийг нэг дор авах ───────────────────────────────────────────────
export async function loadAllData(): Promise<PortfolioData> {
  const [settings, projects, experience] = await Promise.all([
    getSettings(),
    getProjects(),
    getExperience(),
  ]);
  return { settings, projects, experience };
}
