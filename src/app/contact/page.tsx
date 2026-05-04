'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import { getSettings, DEFAULT_SETTINGS, Settings } from '@/lib/data';

export default function ContactPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    getSettings().then(setSettings).catch(() => {});
  }, []);

  return (
    <>
      <Navbar name={settings.name} />
      <main className="pt-32 pb-20 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <ContactForm settings={{
            email: settings.email,
            location: settings.location,
            github: settings.github,
            linkedin: settings.linkedin,
          }} />
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
