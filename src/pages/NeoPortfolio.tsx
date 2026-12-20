import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileCode,
  FileDown,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { trackEvent } from '../utils/analytics';

interface ContactFormState {
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const INITIAL_CONTACT_FORM: ContactFormState = {
  full_name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function getContactEndpoint(): string {
  const configured = import.meta.env.VITE_CONTACT_API_URL as string | undefined;
  if (configured) return configured;
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return 'http://localhost:5174/api/contact';
  }
  return 'https://metricsbox.vercel.app/api/contact';
}

interface ProjectItem {
  title: string;
  description: string;
  category: string;
  technologies: string[];
  github?: string;
  demo?: string;
}

const PROJECTS_DATA: ProjectItem[] = [
  {
    title: 'Mydeen AI – Conversational Platform',
    description:
      'Full-stack conversational AI assistant supporting real-time streaming responses, contextual memory, web-grounded search, image analysis, OCR document understanding, and an installable PWA experience.',
    category: 'AI',
    technologies: ['React.js', 'FastAPI', 'Groq API', 'Supabase', 'PostgreSQL', 'YOLOv8', 'PWA'],
    github: 'https://github.com/mohamed-mydeen/mydeen',
    demo: 'https://mydeenai.vercel.app/',
  },
  {
    title: 'Food Ordering PWA',
    description:
      'Full-stack Progressive Web Application for food delivery with AI-driven recommendations, secure authentication flows, real-time cart management, and a mobile-first interface.',
    category: 'Web',
    technologies: ['React.js', 'Node.js', 'MongoDB', 'Tailwind CSS', 'PWA'],
    github: 'https://github.com/mohamed-mydeen/Food-order-app',
    demo: 'https://mpmhub.vercel.app/',
  },
  {
    title: 'Deceptive Website Detection System',
    description:
      'Event-driven security tool to detect seasonal fraudulent websites using URL analysis, SSL validation, domain age checks, redirection detection, and explainable risk scoring.',
    category: 'Software',
    technologies: ['Python', 'Cybersecurity', 'Risk Analysis', 'Streamlit', 'SQLite'],
    github: 'https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector',
    demo: 'https://seasonal-deceptive-website-detector.streamlit.app/',
  },
  {
    title: 'Music Player Using Data Structures',
    description:
      'Custom desktop music player built with a doubly circular linked list model and GUI to demonstrate practical data-structure engineering.',
    category: 'Software',
    technologies: ['Python', 'Data Structures', 'PyGame', 'Tkinter'],
    github: 'https://github.com/M-Mohamed-Mydeen-Shahabudeen/Music-Player-Using-Double-Linked-List',
  },
  {
    title: 'Intelligent Business Card Extractor',
    description:
      'Application that extracts structured contact details from business cards using OCR technology with database storage and real-time processing.',
    category: 'Software',
    technologies: ['Python', 'EasyOCR', 'MySQL', 'Streamlit'],
    github: 'https://github.com/M-Mohamed-Mydeen-Shahabudeen/Intelligent-Business-Card-Data-Extractor-and-Manager',
  },
  {
    title: 'Face Detection & Authentication System',
    description:
      'Real-time face detection and authentication system using computer vision techniques with credential validation.',
    category: 'AI',
    technologies: ['Python', 'OpenCV', 'Tkinter', 'pandas'],
    github: 'https://github.com/M-Mohamed-Mydeen-Shahabudeen/Real-time-Face-Detection-and-Authentication-System-Using-OpenCV-',
  },
  {
    title: 'Symposium Website',
    description:
      'Responsive event and activity tracking application with customizable schedules and real-time analytics.',
    category: 'Web',
    technologies: ['React Native', 'Firebase', 'Redux', 'Chart.js'],
  },
  {
    title: "Mydeen's Portfolio",
    description:
      'Centralized personal developer portfolio showcasing projects, internships, technical skills, and writing.',
    category: 'Web',
    technologies: ['React.js', 'TypeScript', 'Tailwind CSS', 'Vite'],
  },
];

const SKILLS_MATRIX = [
  { key: 'programming_languages', group: 'Languages', items: ['Java', 'C', 'Python', 'JavaScript'] },
  { key: 'web_technologies', group: 'Web Tech', items: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Bootstrap'] },
  { key: 'backend_and_frameworks', group: 'Backend', items: ['Spring Boot', 'REST APIs', 'Node.js'] },
  { key: 'databases', group: 'Databases', items: ['PostgreSQL', 'MongoDB', 'MySQL', 'TiDB'] },
  { key: 'tools_and_platforms', group: 'Tools', items: ['Git', 'Docker', 'Postman', 'VS Code', 'MySQL Workbench'] },
  {
    key: 'core_competencies',
    group: 'Competencies',
    items: [
      'Problem Solving & Analytical Thinking',
      'Team Collaboration & Adaptability',
      'Time Management & Technical Leadership',
    ],
  },
];

const INTERNSHIPS = [
  {
    period: 'Remote USA • 1 Month',
    title: 'Software Developer Intern',
    company: 'Skill Software Inc',
    location: 'USA (Remote)',
    desc: 'Migrated Selenium tests to Python Playwright, improving test execution speed and cloud pipeline reliability.',
    tech: ['Python', 'Playwright', 'Selenium', 'AWS'],
  },
  {
    period: 'Jun 2024 – Jul 2024',
    title: 'Java Full Stack Intern',
    company: 'Asta Systech Pvt. Ltd',
    location: 'Tamil Nadu, India',
    desc: 'Built a full-stack CRUD application with Spring Boot, React.js, and RESTful APIs.',
    tech: ['Java', 'Spring Boot', 'React.js', 'MySQL', 'REST API'],
  },
  {
    period: 'Jun 2025 – Jul 2025',
    title: 'Python Full Stack Intern',
    company: 'Gateway Software Solutions',
    location: 'Coimbatore, India',
    desc: 'Developed responsive web interfaces, backend APIs, and database integrations.',
    tech: ['Python', 'React.js', 'JavaScript', 'REST API', 'MySQL'],
  },
  {
    period: '2024 (1 Month)',
    title: 'Machine Learning Intern',
    company: 'IPCS Global',
    location: 'Tamil Nadu, India',
    desc: 'Built a responsive Python and Streamlit application with MySQL and automated data processing.',
    tech: ['Python', 'Streamlit', 'MySQL', 'HTML/CSS'],
  },
];

const EDUCATION = [
  {
    period: '2023 – 2027',
    degree: 'B.Tech in Computer Science & Business Systems',
    institution: 'Francis Xavier Engineering College',
    location: 'Tirunelveli, Tamil Nadu',
    scoreLabel: 'CGPA',
    score: '7.81',
    logo: '/education/clg.jpg',
    desc: 'Algorithms, software engineering, database architecture, distributed systems, cloud infrastructure and AI.',
  },
  {
    period: '2021 – 2023',
    degree: 'Higher Secondary Certificate (HSC)',
    institution: 'Time Matric Higher Secondary School',
    location: 'Tamil Nadu, India',
    scoreLabel: 'Percentage',
    score: '83.17%',
    logo: '/education/scl.jpg',
    desc: 'Mathematics & Computer Science, fundamental programming and algorithms.',
    honors: 'Best Student of the Year (2022-2023)',
    honorsDetail: 'For character, discipline, consistency and academic excellence.',
  },
];

const CERTIFICATIONS = [
  { name: 'Internet of Things – IIT Kharagpur', issuer: 'NPTEL', detail: '80% Score (Elite)' },
  { name: 'Java Essentials', issuer: 'LinkedIn Learning', detail: 'Verified' },
  { name: 'Git Essential Training', issuer: 'LinkedIn Learning', detail: 'Verified' },
  { name: 'Web Development & C Programming', issuer: 'Udemy', detail: 'Verified' },
  { name: 'Python Programming', issuer: 'Cisco Networking Academy', detail: 'Verified' },
];

const NAV_ITEMS = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

const NeoPortfolio: React.FC = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const [activeNav, setActiveNav] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedSkills, setCopiedSkills] = useState(false);
  const [form, setForm] = useState<ContactFormState>(INITIAL_CONTACT_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ContactFormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const inFlightRef = useRef(false);

  const isMobileViewport = (): boolean =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;

  const handleFieldChange = <K extends keyof ContactFormState>(field: K, value: ContactFormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
    if (submitSuccess) setSubmitSuccess(false);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || submitting) return;

    setSubmitError(null);
    setSubmitSuccess(false);

    const errors: Partial<Record<keyof ContactFormState, string>> = {};
    const isMobile = isMobileViewport();

    if (!form.full_name.trim() || form.full_name.trim().length < 2) {
      errors.full_name = 'Please enter your name (at least 2 characters).';
    }
    if (!form.email.trim() || !EMAIL_REGEX.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!isMobile && (!form.subject.trim() || form.subject.trim().length < 2)) {
      errors.subject = 'Please enter a subject.';
    }
    if (!form.message.trim() || form.message.trim().length < 5) {
      errors.message = 'Please write at least 5 characters.';
    }

    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      requestAnimationFrame(() => document.getElementById(`neo-${firstInvalid.replace('_', '-')}`)?.focus());
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);

    const trimmedMessage = form.message.trim();
    const preview = trimmedMessage.replace(/\s+/g, ' ').slice(0, 60);
    const effectiveSubject = isMobile
      ? `Mobile Enquiry: ${preview}${trimmedMessage.length > 60 ? '...' : ''}`
      : form.subject.trim();
    const effectiveCategory = 'General Enquiry';

    try {
      const response = await fetch(getContactEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          phone: isMobile ? undefined : form.phone.trim() || undefined,
          enquiry_category: effectiveCategory,
          subject: effectiveSubject,
          message: trimmedMessage,
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || 'Unable to send your message right now. Please try again.');
      }

      trackEvent('contact_clicked', { category: effectiveCategory, method: 'contact_form' });
      setSubmitSuccess(true);
      setForm(INITIAL_CONTACT_FORM);
      setFieldErrors({});
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveNav('');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 120) {
          setActiveNav('');
          return;
        }
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const getInputClass = (hasError?: boolean) =>
    `block w-full h-10 px-3 py-1.5 rounded-md bg-[#F2EFE9] dark:bg-[#181818] border-2 font-['Space_Grotesk'] font-medium tracking-tight text-base sm:text-sm leading-snug text-[#181818] dark:text-[#f2efe9] focus:outline-none focus:ring-1 disabled:opacity-60 motion-safe:transition-colors ${hasError
      ? 'border-red-600 dark:border-red-400 placeholder:text-red-700 dark:placeholder:text-red-300 focus:ring-red-500'
      : 'border-[#181818]/80 dark:border-white/55 placeholder:text-[#181818]/50 dark:placeholder:text-[#f2efe9]/50 hover:border-[#181818] dark:hover:border-white/80 focus:border-[#E06300] focus:ring-[#E06300]'
    }`;

  const contactLabelClass = "block mb-1 text-[13px] font-medium leading-snug text-[#181818] dark:text-[#f2efe9]";
  const contactHints: Record<keyof ContactFormState, { empty: string; filled: string }> = {
    full_name: { empty: 'Enter your full name', filled: 'Min. 2 chars' },
    email: { empty: 'Enter a valid email', filled: 'Invalid email' },
    phone: { empty: 'Enter a valid number', filled: 'Invalid phone' },
    subject: { empty: 'Enter a subject', filled: 'Min. 2 chars' },
    message: { empty: 'Write your message', filled: 'Min. 5 chars' },
  };
  const hasFilledContactError = (field: keyof ContactFormState) => Boolean(fieldErrors[field] && form[field].length);
  const contactPlaceholder = (field: keyof ContactFormState, normal: string) => fieldErrors[field] ? contactHints[field].empty : normal;
  const renderContactError = (field: keyof ContactFormState) => fieldErrors[field] ? (
    <>
      <span id={`neo-${field.replace('_', '-')}-error`} className="sr-only">{fieldErrors[field]}</span>
      {hasFilledContactError(field) && (
        <span aria-hidden="true" className={`pointer-events-none absolute right-2 text-[10px] sm:text-xs font-semibold text-red-700 dark:text-red-300 ${field === 'message' ? 'bottom-2' : 'top-1/2 -translate-y-1/2'}`}>
          {contactHints[field].filled}
        </span>
      )}
    </>
  ) : null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('mohamedmydeen.sd@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = 'mailto:mohamedmydeen.sd@gmail.com';
    }
  };

  const handleCopySkills = async () => {
    const skillsObject = Object.fromEntries(SKILLS_MATRIX.map((row) => [row.key, row.items]));
    try {
      await navigator.clipboard.writeText(JSON.stringify(skillsObject, null, 2));
      setCopiedSkills(true);
      setTimeout(() => setCopiedSkills(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const renderProjectRow = (proj: ProjectItem) => (
    <article
      key={proj.title}
      className="group relative grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center gap-3 lg:gap-8 px-4 py-5 sm:px-6 sm:py-6 lg:px-7 motion-safe:transition-colors hover:bg-[#EAE6DF]/70 dark:hover:bg-white/[0.035] focus-within:bg-[#EAE6DF]/70 dark:focus-within:bg-white/[0.035]"
    >
      <div className="min-w-0">
        <p className="mb-1.5 flex items-center gap-2 text-xs font-medium text-[#181818]/70 dark:text-[#f2efe9]/70">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-[#E06300]" />
          {proj.category}
        </p>
        <h3 className="font-['Space_Grotesk'] font-bold text-[19px] sm:text-[23px] leading-tight tracking-tight">
          {proj.title}
        </h3>
        <p className="mt-2 max-w-2xl text-[13px] sm:text-sm text-[#181818]/80 dark:text-[#f2efe9]/80 leading-relaxed">
          {proj.description}
        </p>
        <p className="mt-2.5 text-xs leading-relaxed font-medium text-[#181818]/65 dark:text-[#f2efe9]/65">
          {proj.technologies.join(' · ')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 lg:min-w-[10rem] lg:flex-col lg:items-end lg:gap-y-1">
        {proj.demo && (
          <a
            href={proj.demo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Live demo of ${proj.title}`}
            className="group/demo inline-flex min-h-10 items-center gap-1.5 rounded-sm text-[13px] font-semibold underline decoration-2 decoration-[#E06300] underline-offset-4 hover:text-[#A64800] dark:hover:text-[#F18A35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300]"
          >
            <span>Live demo</span>
            <ArrowUpRight size={16} aria-hidden="true" className="text-[#E06300] motion-safe:transition-transform motion-safe:group-hover/demo:-translate-y-0.5 motion-safe:group-hover/demo:translate-x-0.5" />
          </a>
        )}
        {proj.github ? (
          <a
            href={proj.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Source code for ${proj.title}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-sm text-[13px] font-semibold text-[#181818]/80 dark:text-[#f2efe9]/80 hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300]"
          >
            <Github size={16} aria-hidden="true" />
            <span>Source code</span>
          </a>
        ) : (
          <a
            href="#contact"
            aria-label={`Contact for ${proj.title} repository`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-sm text-[13px] font-semibold text-[#181818]/80 dark:text-[#f2efe9]/80 hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300]"
          >
            <Mail size={16} aria-hidden="true" />
            <span>Contact for code</span>
          </a>
        )}
      </div>
    </article>
  );

  const renderInternshipEntry = (intern: (typeof INTERNSHIPS)[number]) => (
    <li
      key={`${intern.company}-${intern.period}`}
      className="relative pl-4 sm:pl-7 last:[&>article]:border-b-0"
    >
      <span aria-hidden="true" className="absolute top-4 sm:top-5 -left-[6px] h-2.5 w-2.5 rounded-[2px] border-2 border-[#181818] bg-[#E06300] dark:border-[#f2efe9]" />
      <article className="grid gap-1.5 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-6 border-b border-[#181818]/20 dark:border-white/15 py-3 sm:py-4">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 lg:flex-col lg:gap-1">
          <p className="text-[11px] sm:text-xs font-semibold text-[#A64800] dark:text-[#F5A15A] leading-snug">{intern.period.startsWith('Remote USA') ? '1 month' : intern.period}</p>
          <p className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#181818]/70 dark:text-[#f2efe9]/70 leading-snug">
            <MapPin size={12} aria-hidden="true" className="shrink-0" />
            {intern.location}
          </p>
        </div>
        <div className="min-w-0">
          <h3 className="font-['Space_Grotesk'] font-bold text-[16px] sm:text-xl tracking-tight leading-snug">{intern.title}</h3>
          <p className="mt-0.5 text-[13px] sm:text-sm font-semibold text-[#181818]/85 dark:text-[#f2efe9]/85">{intern.company}</p>
          <p className="mt-1.5 text-xs sm:text-sm text-[#181818]/80 dark:text-[#f2efe9]/80 leading-relaxed max-w-3xl">
            {intern.desc}
          </p>
          <p className="mt-1.5 text-[11px] sm:text-xs leading-relaxed font-medium text-[#181818]/70 dark:text-[#f2efe9]/70">
            {intern.tech.join(' · ')}
          </p>
        </div>
      </article>
    </li>
  );

  return (
    <div
      className="min-h-screen bg-[#EAE6DF] dark:bg-[#121212] text-[#181818] dark:text-[#f2efe9] selection:bg-[#E06300] selection:text-white transition-colors duration-300"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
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
        @keyframes heroEnter {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .hero-enter {
          animation: heroEnter 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .hero-enter-delay {
          animation: heroEnter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-enter,
          .hero-enter-delay {
            animation: none;
          }
        }
      `}</style>

      {/* ─── TOP STICKY NAVBAR ──────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 transform-gpu bg-[#EAE6DF]/95 dark:bg-[#121212]/95 backdrop-blur-sm border-b-2 border-[#181818] dark:border-white/20">
        <div className="max-w-6xl mx-auto px-4 max-[359px]:px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 max-[359px]:gap-2">
          <a href="#top" className="inline-flex items-center gap-2.5 max-[359px]:gap-1.5 font-['Space_Grotesk'] font-bold text-base max-[359px]:text-sm tracking-tight">
            <span className="w-8 h-8 rounded-full bg-[#181818] text-[#F2EFE9] dark:bg-[#E06300] dark:text-[#181818] flex items-center justify-center text-xs font-['Space_Grotesk'] font-bold border-2 border-[#181818]">
              /m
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
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${isActive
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
              aria-expanded={mobileMenuOpen}
              className="w-9 h-9 rounded-lg bg-[#F2EFE9] dark:bg-[#1E1E1E] flex items-center justify-center neo-btn cursor-pointer"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Overlay Drawer (fixed GPU layer below header, fades/scales in place without scroll jitter) */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`md:hidden fixed top-16 left-0 right-0 z-40 transform-gpu border-b-2 border-[#181818] dark:border-white/20 bg-[#EAE6DF] dark:bg-[#141414] shadow-[0_6px_0_rgba(24,24,24,0.16)] px-2.5 py-2.5 flex flex-nowrap items-center justify-between gap-1 origin-top transition-all duration-300 ease-out ${mobileMenuOpen
          ? 'opacity-100 scale-100 pointer-events-auto visible'
          : 'opacity-0 scale-[0.97] pointer-events-none invisible'
          }`}
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            onClick={() => {
              setActiveNav(item.id);
              setMobileMenuOpen(false);
            }}
            className={`px-2 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap text-center transition-colors ${activeNav === item.id
              ? 'bg-[#E06300] text-[#181818] font-semibold neo-btn'
              : 'bg-[#F2EFE9] dark:bg-[#1E1E1E] border border-[#181818]/30 dark:border-white/20 hover:border-[#181818]'
              }`}
          >
            {item.label}
          </a>
        ))}
      </div>

      {/* ─── HERO SECTION ──────────────────────────────────────────────── */}
      <section
        id="top"
        aria-labelledby="hero-heading"
        className="neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 min-h-[calc(100svh-4rem)] flex items-center py-7 sm:py-12 lg:py-16"
      >
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-12 items-center">
          <div className="min-w-0 lg:col-span-7 hero-enter">
            <h1 id="hero-heading" className="font-['Space_Grotesk'] font-bold tracking-tight">
              <span className="block text-[15px] max-[359px]:text-[13px] sm:text-lg lg:text-xl leading-snug font-medium text-[#181818]/80 dark:text-[#f2efe9]/80">
                Hi, I&apos;m Mohamed Mydeen Shahabudeen M.
              </span>
              <span className="mt-2 sm:mt-3 block text-[clamp(2.15rem,9vw,3.4rem)] sm:text-[clamp(3rem,6vw,4.25rem)] lg:text-[clamp(3.5rem,5.5vw,4.5rem)] leading-[1.025] tracking-[-0.055em]">
                Full Stack<br className="hidden lg:block" /> Developer<span className="text-[#E06300]">.</span>
              </span>
            </h1>

            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-[#181818]/80 dark:text-[#f2efe9]/80 max-w-lg leading-relaxed">
              I build practical software, robust web applications and AI-powered experiences.
            </p>

            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2.5 max-[359px]:gap-2 sm:gap-3">
              <a
                href="#work"
                className="group inline-flex items-center justify-center gap-2 min-h-11 px-3 max-[359px]:px-2 sm:px-5 rounded-lg bg-[#E06300] text-[#181818] text-xs sm:text-sm font-semibold neo-btn focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300]"
              >
                <span>See my work</span>
                <ArrowRight size={15} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
              </a>
              <a
                href="/mohamedmydeensd.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-11 px-3 max-[359px]:px-2 sm:px-5 rounded-lg bg-[#F2EFE9] dark:bg-[#1E1E1E] text-xs sm:text-sm font-semibold neo-btn focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300]"
              >
                <FileDown size={15} />
                <span>Download Resume</span>
              </a>
            </div>

            <a
              href="https://ai.mohamedmydeen.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-3 sm:mt-5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold underline decoration-[#E06300]/70 decoration-2 underline-offset-4 hover:decoration-[#E06300] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300] rounded-sm"
            >
              Ask Mydeen AI <ArrowUpRight size={15} className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
            </a>

            <blockquote className="mt-4 sm:mt-7 border-l-2 border-[#E06300] pl-3 text-[12px] sm:text-sm text-[#181818]/70 dark:text-[#f2efe9]/70 max-w-lg leading-relaxed">
              &ldquo;Whoever travels a path in search of knowledge, GOD will make easy for him a path to Paradise.&rdquo;
            </blockquote>
          </div>

          {/* Framed portrait, location and direct social links */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end hero-enter-delay">
            <figure className="w-full max-w-[12.25rem] sm:max-w-[19rem] lg:max-w-[21rem] rounded-xl bg-[#F2EFE9] dark:bg-[#1E1E1E] neo-card p-1.5 sm:p-2.5 group">
              <div className="aspect-[1/1.02] rounded-lg overflow-hidden border border-[#181818]/30 dark:border-white/20 bg-[#DDD8CE] dark:bg-[#181818]">
                <img
                  src="/my-photo.jpg"
                  alt="Mohamed Mydeen Shahabudeen M"
                  width={900}
                  height={973}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
                />
              </div>
              <figcaption className="flex items-center gap-1.5 px-1 pt-2 pb-1 sm:pt-3 sm:pb-2 text-[11px] sm:text-xs font-medium text-[#181818]/80 dark:text-[#f2efe9]/80">
                <MapPin size={13} className="text-[#E06300] shrink-0" aria-hidden="true" />
                Tirunelveli, Tamil Nadu
              </figcaption>
            </figure>

            <div className="mt-3 sm:mt-5 w-full max-w-[12.25rem] sm:max-w-[19rem] lg:max-w-[21rem] flex items-center justify-center gap-2.5 sm:gap-3">
              {[
                { icon: Github, href: 'https://github.com/mohamed-mydeen', label: 'GitHub' },
                { icon: Linkedin, href: 'https://linkedin.com/in/mohamed-mydeen4262', label: 'LinkedIn' },
                { icon: Mail, href: 'mailto:mohamedmydeen.sd@gmail.com', label: 'Mail' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  title={label}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#F2EFE9] dark:bg-[#1E1E1E] hover:bg-[#E06300] hover:text-[#181818] dark:hover:bg-[#E06300] dark:hover:text-[#181818] flex items-center justify-center neo-btn transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300]"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── WORK / PROJECTS SECTION (ALL 8 ORIGINAL PROJECTS) ────────── */}
      <section id="work" aria-labelledby="work-heading" className="bg-[#DDD8CE] dark:bg-[#181818] border-b-2 border-[#181818] dark:border-white/20 py-10 sm:py-14 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div className="mb-5 sm:mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="work-heading" className="font-['Space_Grotesk'] font-bold text-[clamp(1.9rem,5vw,2.75rem)] leading-tight tracking-[-0.045em]">
              Featured Projects<span className="text-[#E06300]">.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#181818]/70 dark:text-[#f2efe9]/70">
              AI, web applications and software engineering
            </p>
          </div>

          <div className="neo-card rounded-xl bg-[#F2EFE9] dark:bg-[#202020] overflow-hidden">
            <div className="divide-y divide-[#181818]/20 dark:divide-white/15">
              {PROJECTS_DATA.slice(0, 4).map(renderProjectRow)}
            </div>

            <div id="more-projects" hidden={!showAllProjects} className="border-t border-[#181818]/20 dark:border-white/15 divide-y divide-[#181818]/20 dark:divide-white/15">
              {PROJECTS_DATA.slice(4).map(renderProjectRow)}
            </div>

            <div className="border-t-2 border-[#181818] dark:border-white/20 bg-[#EAE6DF]/60 dark:bg-[#181818]/70 px-4 sm:px-6 lg:px-7 py-3 flex items-center justify-between gap-3 flex-wrap">
              <p className="text-xs text-[#181818]/70 dark:text-[#f2efe9]/70" aria-live="polite">
                {showAllProjects ? `All ${PROJECTS_DATA.length} projects` : `Showing 4 of ${PROJECTS_DATA.length} projects`}
              </p>
              <button
                type="button"
                aria-expanded={showAllProjects}
                aria-controls="more-projects"
                onClick={() => setShowAllProjects((shown) => !shown)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border-2 border-[#181818] dark:border-white/60 px-3 sm:px-4 text-xs sm:text-sm font-semibold bg-[#F2EFE9] dark:bg-[#202020] hover:bg-[#E06300] hover:text-[#181818] cursor-pointer motion-safe:transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300]"
              >
                <span>{showAllProjects ? 'Show fewer' : 'View all projects'}</span>
                <ChevronDown size={16} aria-hidden="true" className={`motion-safe:transition-transform ${showAllProjects ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── COMPACT OPEN-SOURCE RELEASE: BRUTALINUX ────────────────────── */}
      <section className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8 border-t border-[#181818]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="neo-card rounded-xl bg-[#181818] text-[#F2EFE9] dark:bg-[#242424] p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#E06300] text-[#181818] font-bold border border-[#181818]">
                  Open Source • v1.0.1
                </span>
                <h3 className="font-['Space_Grotesk'] font-bold text-base sm:text-lg">
                  BRUTALinux
                </h3>
              </div>
              <p className="text-xs sm:text-sm opacity-80 leading-relaxed max-w-3xl">
                Neo-Brutalist Linux desktop customization with user-level install/uninstall, backup management, dry-run support, and versioned GitHub releases.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Bash', 'Linux', 'GTK', 'Git', 'GitHub'].map((tech) => (
                  <span
                    key={tech}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#262626] text-[#F2EFE9] border border-white/20"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <a
              href="https://github.com/mohamed-mydeen/BrutalLinux"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#E06300] text-[#181818] text-xs font-bold neo-btn shrink-0 self-start md:self-center"
            >
              <span>View on GitHub</span>
            </a>
          </div>
        </div>
      </section>

      {/* ─── ABOUT SECTION (EXACT ORIGINAL CONTENT) ────────────────────── */}
      <section id="about" className="neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#E06300] mb-1.5">
                // PERSONAL INTRODUCTION
              </p>
              <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl tracking-tight">
                Building useful software with clarity, discipline, and steady curiosity.
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#181818]/85 dark:text-[#f2efe9]/85 leading-relaxed">
              I&apos;m <strong>Mohamed Mydeen Shahabudeen M</strong> (<span>Mohamed Mydeen</span>), a Full Stack
              Developer studying <strong>B.Tech CSBS</strong> at <strong>Francis Xavier Engineering College</strong>{' '}
              (expected <strong>2027</strong>). I build practical web and AI applications that solve real problems.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div className="space-y-1.5">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider">Beyond Technology</h3>
                <p className="text-sm text-[#181818]/80 dark:text-[#f2efe9]/80 leading-relaxed">
                  I value discipline, curiosity, and exploring nature. Recognized as{' '}
                  <strong>Best Student of the Year (2022–2023)</strong> for character and consistency.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider">How I Work</h3>
                <p className="text-sm text-[#181818]/80 dark:text-[#f2efe9]/80 leading-relaxed">
                  Understand the problem first, keep code clean, learn from mistakes, and focus on tools people enjoy
                  using.
                </p>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider">Technical Journey</h3>
              <p className="text-sm text-[#181818]/80 dark:text-[#f2efe9]/80 leading-relaxed">
                Experience across React, TypeScript, Python (FastAPI), Java (Spring Boot), and SQL/NoSQL databases
                through four software internships and projects like Mydeen AI and SafeCheck.
              </p>
            </div>
          </div>

          {/* Right Profile Terminal Card (Original About Terminal & CTAs) */}
          <div className="lg:col-span-5">
            <div className="rounded-xl bg-[#F2EFE9] dark:bg-[#202020] p-6 space-y-5 neo-card">
              <div className="rounded-lg bg-[#181818] text-[#E8D2B5] p-4 font-mono text-xs border border-[#181818]">
                <p className="text-white/50 mb-2">~/profile/about-mydeen.md</p>
                <p className="text-emerald-400 mb-1">$ cat philosophy.txt</p>
                <p className="leading-relaxed opacity-90">
                  &ldquo;Whoever travels a path in search of knowledge, GOD will make easy for him a path to
                  Paradise.&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href="/mohamedmydeensd.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E06300] text-[#181818] text-xs font-semibold neo-btn"
                >
                  <FileDown size={14} />
                  <span>Resume</span>
                </a>
                <a
                  href="https://blog.mohamedmydeen.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#EAE6DF] dark:bg-[#161616] text-xs font-semibold neo-btn"
                >
                  <BookOpen size={14} />
                  <span>Read Blog</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SKILLS (JSON IDE) & CERTIFICATIONS (ORANGE CARD) ────────────── */}
      <section id="skills" className="neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-['Space_Grotesk'] font-bold text-3xl sm:text-4xl tracking-tight">
              Skills &amp; Certifications
            </h2>
            <p className="text-sm sm:text-base text-[#181818]/70 dark:text-[#f2efe9]/70 mt-1">
              A structured JSON overview of programming languages, frameworks, and tools alongside verified credentials.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Old Design JSON IDE Terminal */}
            <div className="lg:col-span-7 rounded-xl bg-[#0d1117] text-slate-200 overflow-hidden flex flex-col justify-between neo-card">
              {/* IDE Window Bar */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#161b22] border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                  <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                  <span className="w-3 h-3 rounded-full bg-[#27c93f]" />

                  <div className="ml-2 flex items-center gap-1.5 px-2.5 py-1 bg-[#0d1117] rounded-md border border-slate-800 text-xs font-mono text-slate-300">
                    <FileCode className="w-3.5 h-3.5 text-[#E06300]" />
                    <span>skills.json</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopySkills}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono text-slate-300 hover:text-white bg-slate-800/60 hover:bg-[#E06300] border border-slate-700 rounded-md transition-colors cursor-pointer"
                  title="Copy JSON string"
                >
                  {copiedSkills ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>

              {/* JSON Code Body */}
              <div className="p-5 sm:p-6 font-mono text-xs sm:text-[13px] leading-relaxed overflow-x-auto select-text flex-1">
                <div className="flex">
                  <div className="pr-4 text-slate-600 text-right select-none space-y-1">
                    <div>1</div>
                    {SKILLS_MATRIX.map((_, i) => (
                      <React.Fragment key={i}>
                        <div>{i * 2 + 2}</div>
                        <div>{i * 2 + 3}</div>
                      </React.Fragment>
                    ))}
                    <div>{SKILLS_MATRIX.length * 2 + 2}</div>
                  </div>

                  <div className="flex-1 space-y-1">
                    <div>
                      <span className="text-amber-300 font-bold">{'{'}</span>
                    </div>

                    {SKILLS_MATRIX.map((cat, i) => (
                      <div key={cat.key} className="pl-3 sm:pl-5 hover:bg-slate-800/40 rounded transition-colors py-0.5">
                        <span className="text-indigo-400 font-semibold">&quot;{cat.key}&quot;</span>
                        <span className="text-slate-400">: </span>
                        <span className="text-sky-300 font-semibold">[</span>
                        {cat.items.map((val, j) => (
                          <span key={val}>
                            <span className="text-emerald-400 hover:text-[#ff8b38] transition-colors">&quot;{val}&quot;</span>
                            {j < cat.items.length - 1 && <span className="text-slate-400">, </span>}
                          </span>
                        ))}
                        <span className="text-sky-300 font-semibold">]</span>
                        {i < SKILLS_MATRIX.length - 1 && <span className="text-slate-400">,</span>}
                      </div>
                    ))}

                    <div>
                      <span className="text-amber-300 font-bold">{'}'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Terminal Footer Bar */}
              <div className="px-4 py-2.5 bg-[#161b22] border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    JSON Validated
                  </span>
                  <span>UTF-8</span>
                </div>
                <span>{SKILLS_MATRIX.length} Schema Categories</span>
              </div>
            </div>

            {/* Right: Certifications — a compact, readable credential list */}
            <section aria-labelledby="certifications-heading" className="min-w-0 lg:col-span-5 self-start w-full rounded-xl bg-[#F2EFE9] dark:bg-[#202020] text-[#181818] dark:text-[#f2efe9] neo-card overflow-hidden">
              <header className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 border-b-2 border-[#181818] dark:border-white/20 bg-[#E06300] text-[#181818]">
                <Award size={18} aria-hidden="true" className="shrink-0" />
                <h3 id="certifications-heading" className="font-['Space_Grotesk'] font-bold text-lg sm:text-xl tracking-tight">
                  Certifications.
                </h3>
              </header>

              <ul className="divide-y divide-[#181818]/15 dark:divide-white/15">
                {CERTIFICATIONS.map((cert) => (
                  <li
                    key={cert.name}
                    className={`min-w-0 flex flex-col gap-0.5 px-3.5 sm:px-4 py-2.5 sm:py-3 motion-safe:transition-colors ${cert.detail === 'Verified' ? 'hover:bg-[#EAE6DF]/70 dark:hover:bg-white/[0.035]' : 'bg-[#E06300]/[0.07] dark:bg-[#E06300]/10'}`}
                  >
                    <p className="font-['Space_Grotesk'] font-bold text-sm sm:text-[15px] leading-snug tracking-tight break-words">
                      {cert.name}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs leading-snug">
                      <span className="min-w-0 font-medium text-[#A64800] dark:text-[#F5A15A]">{cert.issuer}</span>
                      <span className={`inline-flex items-center gap-1 font-medium ${cert.detail === 'Verified' ? 'text-[#276443] dark:text-[#91CCA6]' : 'text-[#A64800] dark:text-[#F5A15A]'}`}>
                        {cert.detail === 'Verified' && <Check size={12} aria-hidden="true" className="shrink-0" />}
                        {cert.detail}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </section>

      {/* ─── EXPERIENCE & EDUCATION (EXACT ORIGINAL DATA) ───────────────── */}
      <section id="experience" className="bg-[#DDD8CE] dark:bg-[#181818] border-b-2 border-[#181818] dark:border-white/20 py-10 sm:py-14 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9 sm:space-y-12">
          <div aria-labelledby="experience-heading">
            <div className="mb-2.5 sm:mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 id="experience-heading" className="font-['Space_Grotesk'] font-bold text-[clamp(1.9rem,5vw,2.75rem)] leading-tight tracking-[-0.045em]">
                Work Experience<span className="text-[#E06300]">.</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#181818]/70 dark:text-[#f2efe9]/70 font-medium">{INTERNSHIPS.length} internships</p>
            </div>

            <ol id="internship-timeline" className="ml-1 sm:ml-2 border-l-2 border-[#E06300]/65 dark:border-[#E06300]/55">
              {INTERNSHIPS.map(renderInternshipEntry)}
            </ol>
          </div>

          <section aria-labelledby="education-heading">
            <h2 id="education-heading" className="font-['Space_Grotesk'] font-bold text-[clamp(1.9rem,5vw,2.75rem)] leading-tight tracking-[-0.045em] mb-3 sm:mb-4">
              Education<span className="text-[#E06300]">.</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 rounded-xl bg-[#F2EFE9] dark:bg-[#202020] neo-card overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#181818]/20 dark:divide-white/15">
              {EDUCATION.map((edu) => (
                <article key={edu.degree} className="min-w-0 flex flex-col p-3.5 sm:p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-white rounded-full ring-1 ring-[#181818]/15 dark:ring-white/20 overflow-hidden" aria-hidden="true">
                      <img src={edu.logo} alt="" loading="lazy" decoding="async" width={64} height={64} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-['Space_Grotesk'] font-bold text-[15px] sm:text-lg leading-snug tracking-tight">{edu.degree}</h3>
                      <p className="text-xs sm:text-sm font-medium leading-snug mt-0.5 text-[#181818]/80 dark:text-[#f2efe9]/80">{edu.institution}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mt-3 pb-2 border-b border-[#181818]/15 dark:border-white/15">
                    <span className="text-xs font-mono font-semibold text-[#A64800] dark:text-[#F5A15A]">{edu.period}</span>
                    <span className="inline-flex items-baseline gap-1.5 text-xs font-medium">
                      {edu.scoreLabel} <strong className="font-['Space_Grotesk'] text-[15px] font-bold tabular-nums text-[#A64800] dark:text-[#F5A15A]">{edu.score}</strong>
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#181818]/75 dark:text-[#f2efe9]/75">{edu.location}</p>
                  <p className="mt-0.5 text-xs sm:text-sm leading-relaxed text-[#181818]/80 dark:text-[#f2efe9]/80">{edu.desc}</p>
                  {edu.honors && (
                    <div className="mt-3 pt-2.5 border-t border-[#181818]/15 dark:border-white/15">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold leading-snug text-[#181818] dark:text-[#f2efe9]">
                        <Award size={13} aria-hidden="true" className="shrink-0 text-[#A64800] dark:text-[#F5A15A]" />
                        {edu.honors}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#181818]/75 dark:text-[#f2efe9]/75">{edu.honorsDetail}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>

      {/* ─── CONTACT SECTION (COMPACT SIDE-BY-SIDE CARD + FORM) ────────── */}
      <section id="contact" className="bg-[#EAE6DF] dark:bg-[#121212] neo-grid-bg border-b-2 border-[#181818] dark:border-white/20 py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* Left Compact Orange Direct Contact Card */}
          <div className="min-w-0 lg:col-span-5 rounded-xl bg-[#E06300] text-[#181818] p-5 sm:p-6 flex flex-col justify-between neo-card">
            <div>
              <h2 className="font-['Space_Grotesk'] font-bold text-2xl leading-tight mb-2">
                Let&apos;s build something meaningful together.
              </h2>
              <p className="text-xs sm:text-sm text-[#181818]/85 mb-4 leading-relaxed">
                Open to software engineering internships, full-stack roles, and project collaborations.
              </p>

              <a
                href="/mohamedmydeensd.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#181818] text-[#F2EFE9] text-xs font-semibold border-2 border-[#181818] hover:opacity-90 transition-opacity mb-5"
              >
                <span>View Resume</span>
                <ArrowRight size={13} />
              </a>
            </div>

            <div className="border-t border-[#181818]/30 pt-4">
              <p className="text-[11px] font-medium text-[#181818]/80 mb-0.5">Or email me at</p>
              <p className="font-mono font-bold text-sm sm:text-base mb-3 break-all">mohamedmydeen.sd@gmail.com</p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2EFE9] text-[#181818] text-xs font-semibold neo-btn cursor-pointer"
                >
                  {copiedEmail ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedEmail ? 'Copied!' : 'Copy email'}</span>
                </button>
                <a
                  href="mailto:mohamedmydeen.sd@gmail.com"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2EFE9] text-[#181818] text-xs font-semibold neo-btn"
                >
                  <Mail size={13} />
                  <span>Write email</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Compact Neo-Brutalist Contact Form */}
          <form
            onSubmit={handleContactSubmit}
            noValidate
            aria-labelledby="contact-form-heading"
            aria-busy={submitting}
            className="min-w-0 lg:col-span-7 px-0.5 sm:px-1 lg:pl-5 lg:pr-0 lg:self-center"
          >
            <h3 id="contact-form-heading" className="mb-3 font-['Space_Grotesk'] font-bold text-xl sm:text-2xl tracking-tight">
              Send a message
            </h3>

            <fieldset disabled={submitting} className="min-w-0">
              <legend className="sr-only">Contact details and message</legend>
              <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="min-w-0">
                <label htmlFor="neo-full-name" className={contactLabelClass}>
                  Full name <span className="text-[#A64800] dark:text-[#F5A15A]" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                <input
                  id="neo-full-name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.full_name}
                  onChange={(e) => handleFieldChange('full_name', e.target.value)}
                  placeholder={contactPlaceholder('full_name', 'Your full name')}
                  aria-invalid={Boolean(fieldErrors.full_name)}
                  aria-describedby={fieldErrors.full_name ? 'neo-full-name-error' : undefined}
                  className={`${getInputClass(Boolean(fieldErrors.full_name))} ${hasFilledContactError('full_name') ? 'pr-24' : ''}`}
                />
                {renderContactError('full_name')}
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="neo-email" className={contactLabelClass}>
                  Email address <span className="text-[#A64800] dark:text-[#F5A15A]" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                <input
                  id="neo-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={form.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder={contactPlaceholder('email', 'you@example.com')}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'neo-email-error' : undefined}
                  className={`${getInputClass(Boolean(fieldErrors.email))} ${hasFilledContactError('email') ? 'pr-24' : ''}`}
                />
                {renderContactError('email')}
                </div>
              </div>
            </div>

            <div className="hidden sm:grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label htmlFor="neo-phone" className={contactLabelClass}>
                  Phone <span className="font-normal opacity-65">(optional)</span>
                </label>
                <input
                  id="neo-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="Your phone number"
                  className={getInputClass(false)}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="neo-subject" className={contactLabelClass}>
                  Subject <span className="text-[#A64800] dark:text-[#F5A15A]" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                <input
                  id="neo-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => handleFieldChange('subject', e.target.value)}
                  placeholder={contactPlaceholder('subject', 'What is this about?')}
                  aria-invalid={Boolean(fieldErrors.subject)}
                  aria-describedby={fieldErrors.subject ? 'neo-subject-error' : undefined}
                  className={`${getInputClass(Boolean(fieldErrors.subject))} ${hasFilledContactError('subject') ? 'pr-24' : ''}`}
                />
                {renderContactError('subject')}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="neo-message" className={contactLabelClass}>
                Message <span className="text-[#A64800] dark:text-[#F5A15A]" aria-hidden="true">*</span>
              </label>
              <div className="relative">
              <textarea
                id="neo-message"
                name="message"
                rows={3}
                required
                value={form.message}
                onChange={(e) => handleFieldChange('message', e.target.value)}
                placeholder={contactPlaceholder('message', 'Your message')}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'neo-message-error' : undefined}
                className={`${getInputClass(Boolean(fieldErrors.message))} min-h-[5rem] h-20 resize-none align-top ${hasFilledContactError('message') ? 'pb-6' : ''}`}
              />
              {renderContactError('message')}
              </div>
            </div>
              </div>
            </fieldset>

            {submitError && (
              <div role="alert" className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-red-100 dark:bg-red-950/40 border border-red-500 text-xs sm:text-sm text-red-700 dark:text-red-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{submitError} <a className="underline font-semibold" href="mailto:mohamedmydeen.sd@gmail.com">Email me instead</a>.</span>
              </div>
            )}

            {submitSuccess && (
              <div role="status" className="mt-4 flex items-center gap-2 p-3 rounded-lg border border-emerald-600/50 bg-emerald-50 dark:bg-emerald-950/40 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 size={17} className="shrink-0" aria-hidden="true" />
                <span>Message sent successfully. Thank you for reaching out!</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || submitSuccess}
              className={`mt-3 min-h-10 inline-flex items-center justify-center px-4 py-2 rounded-md text-sm font-semibold neo-btn cursor-pointer disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E06300] motion-safe:transition-colors ${submitSuccess ? 'bg-emerald-600 text-white' : 'bg-[#E06300] text-[#181818]'}`}
            >
              <span>{submitting ? 'Sending…' : submitSuccess ? 'Message sent' : 'Send message'}</span>
            </button>
          </form>
        </div>
      </section>

      {/* ─── FOOTER ────────────────────────────────────────────────────── */}
      <footer className="bg-[#DDD8CE] dark:bg-[#141414] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#181818]/15 dark:border-white/15">
            <div>
              <a href="#top" className="inline-flex items-center gap-2 font-['Space_Grotesk'] font-bold text-base">
                <span className="w-7 h-7 rounded-full bg-[#181818] text-[#F2EFE9] dark:bg-[#E06300] dark:text-[#181818] flex items-center justify-center text-[11px] font-['Space_Grotesk'] font-bold">
                  /m
                </span>
                <span>
                  mohamedmydeen<span className="text-[#E06300]">.dev</span>
                </span>
              </a>
              <p className="text-xs text-[#181818]/70 dark:text-[#f2efe9]/70 mt-2">
                Full Stack Developer · Tirunelveli, Tamil Nadu, India
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-medium">
              {NAV_ITEMS.map((item) => (
                <a key={item.id} href={item.href} className="hover:text-[#E06300] transition-colors">
                  {item.label}
                </a>
              ))}
              <a
                href="https://blog.mohamedmydeen.dev/about"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#E06300] transition-colors"
              >
                <BookOpen size={13} />
                <span>Blog</span>
              </a>
            </div>
          </div>

          <div className="py-4 border-b border-[#181818]/15 dark:border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#181818]/85 dark:text-[#f2efe9]/85">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="italic">
                &ldquo;Traveler by heart, explorer by soul &mdash; discovering nature &amp; new experiences 🌿✈️&rdquo;
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="https://blog.mohamedmydeen.dev/about"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-[#E06300] hover:underline underline-offset-4"
              >
                <BookOpen size={13} />
                <span>Blog &amp; Articles</span>
                <ArrowUpRight size={12} />
              </a>
              <span className="opacity-30">•</span>
              <a
                href="https://www.google.com/maps/contrib/100933190595032532131/reviews/@10.100966,77.1627555,577893m/data=!3m2!1e3!4b1!4m3!8m2!3m1!1e1?authuser=1&entry=ttu&g_ep=EgoyMDI2MTExNy4wIKXMDSoASAFQAw%3D%3D"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-[#E06300] hover:underline underline-offset-4"
              >
                <MapPin size={13} />
                <span>Google Maps Contributions</span>
                <ArrowUpRight size={12} />
              </a>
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
                { icon: BookOpen, href: 'https://blog.mohamedmydeen.dev/about', label: 'Blog & Articles' },
                {
                  icon: MapPin,
                  href: 'https://www.google.com/maps/contrib/100933190595032532131/reviews/@10.100966,77.1627555,577893m/data=!3m2!1e3!4b1!4m3!8m2!3m1!1e1?authuser=1&entry=ttu&g_ep=EgoyMDI2MTExNy4wIKXMDSoASAFQAw%3D%3D',
                  label: 'Google Maps Contributions',
                },
                { icon: Mail, href: 'mailto:mohamedmydeen.sd@gmail.com', label: 'Email' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  title={label}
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
