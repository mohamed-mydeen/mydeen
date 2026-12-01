import React, { useContext, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';

interface NeoProject {
  status: string;
  tagline: string;
  title: string;
  description: string;
  stack: string[];
  image?: string;
  demo?: string;
  source?: string;
  note?: string;
}

const NEO_PROJECTS: NeoProject[] = [
  {
    status: 'Live',
    tagline: 'Conversational AI platform',
    title: 'Mydeen AI',
    description:
      'Full-stack conversational AI assistant supporting real-time streaming responses, contextual memory, web-grounded search, image analysis, and OCR document understanding.',
    stack: ['React.js', 'FastAPI', 'Groq API', 'Supabase', 'PostgreSQL', 'YOLOv8'],
    image: '/mydeenai-original-hd.png',
    demo: 'https://mydeenai.vercel.app/',
    source: 'https://github.com/mohamed-mydeen/mydeen',
  },
  {
    status: 'Live',
    tagline: 'ML phishing & URL security tool',
    title: 'SafeCheck ML',
    description:
      'Event-driven security system to detect seasonal fraudulent websites using URL analysis, SSL validation, domain age checks, redirection tracking, and explainable risk scoring.',
    stack: ['Python', 'Cybersecurity', 'Risk Analysis', 'Streamlit', 'SQLite'],
    image: '/safecheck-icon.png',
    demo: 'https://seasonal-deceptive-website-detector.streamlit.app/',
    source: 'https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector',
  },
  {
    status: 'Live',
    tagline: 'Mobile-first food ordering PWA',
    title: 'Feast At Night',
    description:
      'Full-stack Progressive Web Application for night food ordering with AI-driven recommendations, secure authentication flows, real-time cart management, and installable offline support.',
    stack: ['React.js', 'Node.js', 'MongoDB', 'Tailwind CSS', 'PWA'],
    image: '/preview.png',
    demo: 'https://mpmhub.vercel.app/',
    source: 'https://github.com/mohamed-mydeen/Food-order-app',
  },
  {
    status: 'Live',
    tagline: 'Islamic spiritual companion app',
    title: 'Peace Be Upon Him',
    description:
      'Clean web application & Android APK built for daily spiritual reflection, accessible reading experience, and fast offline-friendly performance.',
    stack: ['React.js', 'TypeScript', 'Tailwind CSS', 'PWA'],
    image: '/pbuh-logo.png',
    demo: 'https://pbuh.vercel.app/',
    note: 'Contact for private source repository',
  },
];

const SERVICES = [
  {
    title: 'Full-Stack Web Apps',
    body: 'End-to-end web products using React, TypeScript, Spring Boot, or FastAPI with clean architecture, authentication, and fast responsive UI.',
    cta: 'Start a project',
    href: '#contact',
  },
  {
    title: 'AI & RAG Assistants',
    body: 'Practical LLM integrations with streaming inference, document OCR, image analysis, and structured workflows built for real users.',
    cta: 'Explore AI work',
    href: '#work',
  },
  {
    title: 'Backend & API Systems',
    body: 'Reliable REST APIs, database modeling in PostgreSQL/MySQL/MongoDB, automated pipelines, and production deployment.',
    cta: 'Let’s work together',
    href: '#contact',
  },
];

const MILESTONES = [
  { date: '2005', label: 'Born in Melapalayam, Tirunelveli', href: 'https://mydeenblog.vercel.app/my-story' },
  { date: '7th Std', label: 'Turning Point — 2nd Rank in Class', href: 'https://mydeenblog.vercel.app/about' },
  { date: '2022–23', label: 'Best Student of the Year Award', href: 'https://mydeenblog.vercel.app/about' },
  { date: '2023', label: 'Joined FXEC (B.Tech CSBS)', href: 'https://mydeenblog.vercel.app/who-is-mohamed-mydeen' },
  { date: '2024', label: 'Shipped Mydeen AI & SafeCheck', href: 'https://mydeenai.vercel.app/' },
  { date: '2025–26', label: 'Software Internships & Dev Blog', href: 'https://mydeenblog.vercel.app/' },
];

const SKILLS_MATRIX = [
  { group: 'Languages', items: ['Java', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'C'] },
  { group: 'Backend', items: ['FastAPI', 'Spring Boot', 'Node.js', 'Express'] },
  { group: 'Frontend', items: ['React.js', 'Tailwind CSS', 'HTML5 / CSS3', 'PWA'] },
  { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'Supabase', 'MongoDB', 'SQLite'] },
  { group: 'AI & ML', items: ['Groq API', 'YOLOv8', 'OpenCV', 'EasyOCR', 'Streamlit'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'Docker', 'Linux', 'Vercel'] },
];

const BLOG_POSTS = [
  {
    tag: 'AI Engineering',
    title: 'Building Production-Ready AI APIs with FastAPI & Groq',
    meta: 'May 10, 2025 · 12 min read',
    href: 'https://mydeenblog.vercel.app/article/building-scalable-ai-with-fastapi-groq',
  },
  {
    tag: 'Backend',
    title: 'Real-Time Features at Scale: Supabase Architecture Patterns',
    meta: 'Apr 28, 2025 · 9 min read',
    href: 'https://mydeenblog.vercel.app/article/supabase-real-time-architecture',
  },
  {
    tag: 'DevOps',
    title: "What is DevOps? The Complete Beginner's Guide",
    meta: 'Sep 1, 2026 · 8 min read',
    href: 'https://mydeenblog.vercel.app/article/what-is-devops',
  },
];

const NAV_ITEMS = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Blog', href: '#blog', id: 'blog' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

const NeoPortfolio: React.FC = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const [activeNav, setActiveNav] = useState('work');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('mohamedmydeen.sd@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = 'mailto:mohamedmydeen.sd@gmail.com';
    }
  };

  return (
    <div
      className="min-h-screen bg-[#EAE6DF] dark:bg-[#121212] text-[#181818] dark:text-[#f2efe9] selection:bg-[#E06300] selection:text-white transition-colors duration-300"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Subtle Graph Paper Grid CSS helper */}
      <style>{`
        .neo-grid-bg {
          background-image:
            linear-gradient(to right, rgba(24, 24, 24, 0.055) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(24, 24, 24, 0.055) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .dark .neo-grid-bg {
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .neo-card {
          border: 2px solid #181818;
          box-shadow: 4px 4px 0 #181818;
        }
        .dark .neo-card {
          border: 2px solid rgba(255, 255, 255, 0.78);
          box-shadow: 4px 4px 0 rgba(255, 255, 255, 0.22);
        }
        .neo-btn {
          border: 2px solid #181818;
          box-shadow: 3px 3px 0 #181818;
          transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .neo-btn:hover {
          transform: translate(-1px, -1px);
          box-shadow: 4px 4px 0 #181818;
        }
        .neo-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 1px 1px 0 #181818;
        }
        .dark .neo-btn {
          border: 2px solid rgba(255, 255, 255, 0.8);
          box-shadow: 3px 3px 0 rgba(255, 255, 255, 0.28);
        }
        .dark .neo-btn:hover {
          box-shadow: 4px 4px 0 rgba(255, 255, 255, 0.35);
        }
      `}</style>

      {/* ─── TOP STICKY NAVBAR ──────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#EAE6DF]/95 dark:bg-[#121212]/95 backdrop-blur-sm border-b-2 border-[#181818] dark:border-white/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="inline-flex items-center gap-2.5 font-['Space_Grotesk'] font-bold text-base tracking-tight">
            <span className="w-8 h-8 rounded-full bg-[#181818] text-[#F2EFE9] dark:bg-[#E06300] dark:text-[#181818] flex items-center justify-center text-xs font-mono font-bold border-2 border-[#181818]">
              MM
            </span>
            <span>
              mohamedmydeen<span className="text-[#E06300]">.dev</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveNav(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#E06300] text-[#181818] font-semibold neo-btn'
                      : 'hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="ml-2 w-9 h-9 rounded-lg bg-[#F2EFE9] dark:bg-[#1E1E1E] flex items-center justify-center neo-btn cursor-pointer"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </nav>

          {/* Mobile Menu & Theme */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-lg bg-[#F2EFE9] dark:bg-[#1E1E1E] flex items-center justify-center neo-btn cursor-pointer"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="w-9 h-9 rounded-lg bg-[#F2EFE9] dark:bg-[#1E1E1E] flex items-center justify-center neo-btn cursor-pointer"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t-2 border-[#181818] dark:border-white/20 bg-[#EAE6DF] dark:bg-[#141414] px-4 py-3 flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  activeNav === item.id
                    ? 'bg-[#E06300] text-[#181818] font-semibold neo-btn'
                    : 'bg-[#F2EFE9] dark:bg-[#1E1E1E] border border-[#181818]/30 dark:border-white/20'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ─── HERO SECTION ──────────────────────────────────────────────── */}
      <section id="top" className="neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 py-14 sm:py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-['Space_Grotesk'] font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight">
              Hi, I&apos;m Mohamed Mydeen. I build AI systems and full-stack software.
            </h1>

            <p className="text-base sm:text-lg text-[#181818]/75 dark:text-[#f2efe9]/75 max-w-xl leading-relaxed">
              I&apos;m a Full Stack Developer and B.Tech CSBS student at Francis Xavier Engineering College. I turn ideas
              into fast web applications, AI assistants, and reliable backend systems.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#work"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E06300] text-[#181818] text-sm font-semibold neo-btn"
              >
                <span>See my work</span>
                <ArrowRight size={15} />
              </a>
              <a
                href="/mohamedmydeensd.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F2EFE9] dark:bg-[#1E1E1E] text-sm font-semibold neo-btn"
              >
                <FileDown size={15} />
                <span>Download Resume</span>
              </a>
            </div>
          </div>

          {/* Portrait Card + Tilted Badge */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-72 sm:w-80">
              <div className="rounded-xl overflow-hidden bg-[#DDD8CE] dark:bg-[#1E1E1E] neo-card aspect-[4/4.2]">
                <img
                  src="/my photo.png"
                  alt="Mohamed Mydeen Shahabudeen M (Ukasha)"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-3 -left-3 sm:-left-4 px-3.5 py-1.5 rounded-lg bg-[#F2EFE9] dark:bg-[#181818] text-xs font-mono font-semibold -rotate-3 neo-btn">
                aka Ukasha
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── WORK / PROJECTS SECTION ───────────────────────────────────── */}
      <section id="work" className="bg-[#DDD8CE] dark:bg-[#181818] border-b-2 border-[#181818] dark:border-white/20 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl tracking-tight">Selected Work</h2>
            <p className="text-sm sm:text-base text-[#181818]/70 dark:text-[#f2efe9]/70 mt-1.5">
              Production builds, AI tools, and full-stack applications I&apos;ve shipped.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
            {NEO_PROJECTS.map((proj) => (
              <article
                key={proj.title}
                className="rounded-xl bg-[#F2EFE9] dark:bg-[#202020] overflow-hidden flex flex-col justify-between neo-card"
              >
                {/* Visual Preview Header */}
                <div className="relative h-48 sm:h-52 bg-[#E3DFD7] dark:bg-[#141414] border-b-2 border-[#181818] dark:border-white/20 flex items-center justify-center p-6 overflow-hidden">
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-[#E06300] text-[#181818] text-[11px] font-mono font-bold border border-[#181818]">
                    {proj.status}
                  </span>
                  {proj.image && (
                    <img
                      src={proj.image}
                      alt={proj.title}
                      className="max-h-36 max-w-[80%] object-contain rounded-lg"
                    />
                  )}
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-mono text-[#181818]/65 dark:text-[#f2efe9]/65 mb-1">
                      {proj.tagline}
                    </p>
                    <h3 className="font-['Space_Grotesk'] font-bold text-2xl tracking-tight mb-2.5">
                      {proj.title}
                    </h3>
                    <p className="text-sm text-[#181818]/80 dark:text-[#f2efe9]/80 leading-relaxed mb-4">
                      {proj.description}
                    </p>
                    <p className="text-xs font-mono text-[#181818]/70 dark:text-[#f2efe9]/70 mb-5">
                      {proj.stack.join(' · ')}
                    </p>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      {proj.demo && (
                        <a
                          href={proj.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E06300] text-[#181818] text-xs font-semibold neo-btn"
                        >
                          <span>Visit live</span>
                          <ArrowUpRight size={14} />
                        </a>
                      )}
                      {proj.source ? (
                        <a
                          href={proj.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EAE6DF] dark:bg-[#161616] text-xs font-semibold neo-btn"
                        >
                          <Github size={13} />
                          <span>Source</span>
                        </a>
                      ) : (
                        <a
                          href="#contact"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EAE6DF] dark:bg-[#161616] text-xs font-semibold neo-btn"
                        >
                          <Mail size={13} />
                          <span>Request Repo</span>
                        </a>
                      )}
                    </div>
                    {proj.note && (
                      <p className="text-[11px] font-mono text-[#181818]/60 dark:text-[#f2efe9]/60 mt-3">
                        {proj.note}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SERVICES SECTION ──────────────────────────────────────────── */}
      <section id="services" className="bg-[#DDD8CE] dark:bg-[#181818] border-b-2 border-[#181818] dark:border-white/20 py-14 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl tracking-tight">Services</h2>
            <p className="text-sm sm:text-base text-[#181818]/70 dark:text-[#f2efe9]/70 mt-1">
              How I can help your product or engineering team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SERVICES.map((svc) => (
              <div
                key={svc.title}
                className="rounded-xl bg-[#F2EFE9] dark:bg-[#202020] p-6 flex flex-col justify-between neo-card"
              >
                <div>
                  <h3 className="font-['Space_Grotesk'] font-bold text-xl mb-2.5">{svc.title}</h3>
                  <p className="text-sm text-[#181818]/80 dark:text-[#f2efe9]/80 leading-relaxed mb-6">
                    {svc.body}
                  </p>
                </div>
                <a
                  href={svc.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-[#E06300] decoration-2 underline-offset-4 hover:text-[#E06300] transition-colors w-fit"
                >
                  <span>{svc.cta}</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ABOUT + TIMELINE CARD ─────────────────────────────────────── */}
      <section id="about" className="neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl tracking-tight mb-4">About</h2>
            <p className="text-sm sm:text-base text-[#181818]/85 dark:text-[#f2efe9]/85 leading-relaxed">
              I&apos;m <strong>Mohamed Mydeen Shahabudeen M</strong> (also known as <strong>Ukasha</strong>), born in
              2005 in Melapalayam, Tirunelveli. I focus on software that is fast, dependable, and built with care.
            </p>
            <p className="text-sm sm:text-base text-[#181818]/85 dark:text-[#f2efe9]/85 leading-relaxed">
              After an early turning point in 7th standard and earning the{' '}
              <strong>Best Student of the Year (2022–2023)</strong> award, I joined{' '}
              <strong>Francis Xavier Engineering College</strong> to pursue B.Tech CSBS (graduating 2027).
            </p>
            <p className="text-sm sm:text-base text-[#181818]/85 dark:text-[#f2efe9]/85 leading-relaxed">
              Across four software internships and personal products like Mydeen AI and SafeCheck, I&apos;ve built across
              React, TypeScript, Python (FastAPI), Java (Spring Boot), and SQL/NoSQL systems.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl bg-[#F2EFE9] dark:bg-[#202020] p-6 neo-card">
              <h3 className="font-['Space_Grotesk'] font-bold text-base mb-4">Timeline</h3>
              <div className="divide-y divide-[#181818]/15 dark:divide-white/15">
                {MILESTONES.map((item) => (
                  <div key={item.date} className="py-3 first:pt-0 last:pb-0 flex items-baseline gap-4">
                    <span className="w-16 shrink-0 font-mono text-xs text-[#181818]/60 dark:text-[#f2efe9]/60">
                      {item.date}
                    </span>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold underline decoration-[#E06300] decoration-2 underline-offset-4 hover:text-[#E06300] transition-colors"
                    >
                      {item.label}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SKILLS MATRIX ─────────────────────────────────────────────── */}
      <section id="skills" className="neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl tracking-tight">Skills</h2>
            <p className="text-sm sm:text-base text-[#181818]/70 dark:text-[#f2efe9]/70 mt-1">
              What I use to build and ship software.
            </p>
          </div>

          <div className="rounded-xl bg-[#F2EFE9] dark:bg-[#202020] p-5 sm:p-7 divide-y divide-[#181818]/15 dark:divide-white/15 neo-card">
            {SKILLS_MATRIX.map((row) => (
              <div
                key={row.group}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6"
              >
                <span className="sm:w-32 shrink-0 text-sm font-bold">{row.group}</span>
                <div className="flex flex-wrap gap-2">
                  {row.items.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-md bg-[#EAE6DF] dark:bg-[#141414] border border-[#181818] dark:border-white/40 text-xs font-mono font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BLOG CARDS SECTION ────────────────────────────────────────── */}
      <section id="blog" className="neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl tracking-tight">Mydeen Dev Log</h2>
            <p className="text-sm sm:text-base text-[#181818]/70 dark:text-[#f2efe9]/70 mt-1">
              Engineering articles and notes from building AI systems and web apps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-7">
            {BLOG_POSTS.map((post) => (
              <a
                key={post.title}
                href={post.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#F2EFE9] dark:bg-[#202020] p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-transform neo-card"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md border border-[#181818] dark:border-white/40 bg-[#EAE6DF] dark:bg-[#141414] text-[11px] font-mono mb-3">
                    {post.tag}
                  </span>
                  <h3 className="font-['Space_Grotesk'] font-bold text-lg leading-snug mb-4">{post.title}</h3>
                </div>
                <p className="text-xs font-mono text-[#181818]/60 dark:text-[#f2efe9]/60">{post.meta}</p>
              </a>
            ))}
          </div>

          <a
            href="https://mydeenblog.vercel.app/blog"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F2EFE9] dark:bg-[#202020] text-xs font-semibold neo-btn"
          >
            <span>All posts</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </section>

      {/* ─── ORANGE CONTACT CTA CARD ───────────────────────────────────── */}
      <section id="contact" className="bg-[#DDD8CE] dark:bg-[#181818] border-b-2 border-[#181818] dark:border-white/20 py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-[#E06300] text-[#181818] p-7 sm:p-10 neo-card">
            <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl leading-tight max-w-xl mb-3">
              Got a project, internship, or an idea to build?
            </h2>
            <p className="text-sm sm:text-base text-[#181818]/85 max-w-lg mb-6">
              Reach out directly by email or download my resume. I respond promptly to engineering roles and
              collaborations.
            </p>

            <div className="flex flex-wrap gap-3 mb-7">
              <a
                href="/mohamedmydeensd.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#181818] text-[#F2EFE9] text-xs font-semibold border-2 border-[#181818] hover:opacity-90 transition-opacity"
              >
                <span>View Resume</span>
                <ArrowRight size={14} />
              </a>
            </div>

            <div className="border-t border-[#181818]/30 pt-6">
              <p className="text-xs font-medium text-[#181818]/80 mb-1">Or email me at</p>
              <p className="font-mono font-bold text-lg sm:text-xl mb-4 break-all">mohamedmydeen.sd@gmail.com</p>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F2EFE9] text-[#181818] text-xs font-semibold neo-btn cursor-pointer"
                >
                  {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedEmail ? 'Copied!' : 'Copy email'}</span>
                </button>
                <a
                  href="mailto:mohamedmydeen.sd@gmail.com"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F2EFE9] text-[#181818] text-xs font-semibold neo-btn"
                >
                  <Mail size={14} />
                  <span>Write email</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ────────────────────────────────────────────────────── */}
      <footer className="bg-[#DDD8CE] dark:bg-[#141414] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#181818]/15 dark:border-white/15">
            <div>
              <a href="#top" className="inline-flex items-center gap-2 font-['Space_Grotesk'] font-bold text-base">
                <span className="w-7 h-7 rounded-full bg-[#181818] text-[#F2EFE9] dark:bg-[#E06300] dark:text-[#181818] flex items-center justify-center text-[11px] font-mono">
                  MM
                </span>
                <span>
                  mohamedmydeen<span className="text-[#E06300]">.dev</span>
                </span>
              </a>
              <p className="text-xs text-[#181818]/70 dark:text-[#f2efe9]/70 mt-2">
                Full Stack &amp; AI software built with clarity and craft.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-medium">
              {NAV_ITEMS.map((item) => (
                <a key={item.id} href={item.href} className="hover:text-[#E06300] transition-colors">
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs font-mono text-[#181818]/65 dark:text-[#f2efe9]/65">
              © 2026 Mohamed Mydeen Shahabudeen M
            </p>
            <div className="flex items-center gap-2">
              {[
                { icon: Github, href: 'https://github.com/mohamed-mydeen', label: 'GitHub' },
                { icon: Linkedin, href: 'https://linkedin.com/in/mohamed-mydeen4262', label: 'LinkedIn' },
                { icon: Instagram, href: 'https://instagram.com/mohamed_ukasha', label: 'Instagram' },
                { icon: Globe, href: 'https://about.me/mohamedmydeen', label: 'about.me' },
                { icon: Mail, href: 'mailto:mohamedmydeen.sd@gmail.com', label: 'Email' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-[#F2EFE9] dark:bg-[#202020] flex items-center justify-center neo-btn"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default NeoPortfolio;
