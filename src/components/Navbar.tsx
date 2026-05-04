'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Mail, Menu, X } from 'lucide-react';

interface NavbarProps {
  name?: string;
}

export default function Navbar({ name = 'Portfolio' }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/', label: 'Нүүр' },
    { href: '/projects', label: 'Төслүүд' },
    { href: '/experience', label: 'Туршлага' },
    { href: '/contact', label: 'Холбоо Барих' },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-bg/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-2xl text-accent tracking-wider">
          {name}
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`nav-link text-muted hover:text-light ${pathname === l.href ? 'active' : ''}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <Link
          href="/contact"
          className="hidden md:inline-flex items-center gap-2 bg-accent text-bg font-semibold text-sm px-5 py-2 rounded-lg hover:bg-accent-dark transition-colors"
        >
          <Mail className="h-4 w-4" /> Ажилд Авах
        </Link>

        <button
          className="md:hidden text-muted hover:text-light"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-surface border-t border-border px-6 py-4 space-y-3 text-sm font-medium">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className="block text-muted hover:text-light py-1"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
