import Link from 'next/link';
import { Github, Linkedin, Mail } from 'lucide-react';
import { Settings } from '@/lib/data';

export default function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="border-t border-border mt-32 py-12 px-6 md:px-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted">
        <div className="flex items-center gap-3">
          <span className="font-display text-xl text-accent">{settings.name}</span>
          <span>·</span>
          <span>{settings.title}</span>
        </div>

        <div className="flex items-center gap-6">
          {settings.github && (
            <a
              href={`https://github.com/${settings.github}`}
              target="_blank" rel="noopener"
              className="hover:text-light transition-colors flex items-center gap-1.5"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
          )}
          {settings.linkedin && (
            <a
              href={`https://linkedin.com/in/${settings.linkedin}`}
              target="_blank" rel="noopener"
              className="hover:text-light transition-colors flex items-center gap-1.5"
            >
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
          )}
          <Link href="/contact" className="hover:text-light transition-colors flex items-center gap-1.5">
            <Mail className="h-4 w-4" /> И-мэйл
          </Link>
        </div>

        <span className="font-mono text-xs">
          &copy; {new Date().getFullYear()} {settings.name}
        </span>
      </div>
    </footer>
  );
}
