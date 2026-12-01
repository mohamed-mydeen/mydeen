import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ExternalLink, Github, FolderGit2, ChevronLeft, ChevronRight, Mail, BookOpen } from 'lucide-react';
import { Magnetic } from './MotionPrimitives';
import { STUDIO_EASE } from '../utils/motion';

interface ProjectsProps {
  limit?: number;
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
    category: 'web',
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
    title: 'Music Player Using Data Structures',
    description:
      'Custom desktop music player built with a doubly circular linked list model and GUI to demonstrate practical data-structure engineering.',
    category: 'Software',
    technologies: ['Python', 'Data Structures', 'PyGame', 'Tkinter'],
    github: 'https://github.com/M-Mohamed-Mydeen-Shahabudeen/Music-Player-Using-Double-Linked-List',
  },
  {
    title: 'Symposium Website',
    description:
      'Responsive event and activity tracking application with customizable schedules and real-time analytics.',
    category: 'web',
    technologies: ['React Native', 'Firebase', 'Redux', 'Chart.js'],
  },
  {
    title: "Mydeen's Portfolio",
    description:
      'Centralized personal developer portfolio showcasing projects, internships, technical skills, and writing.',
    category: 'web',
    technologies: ['React.js', 'TypeScript', 'Tailwind CSS', 'Vite'],
  },
];

const CATEGORIES = ['all', 'AI', 'Software', 'web'];

interface BookPageProps {
  project: ProjectItem;
  index: number;
  total: number;
  scrollXProgress: MotionValue<number>;
  prefersReducedMotion: boolean;
}

const BookPage: React.FC<BookPageProps> = ({
  project,
  index,
  total,
  scrollXProgress,
  prefersReducedMotion,
}) => {
  const step = total > 1 ? 1 / (total - 1) : 1;
  const center = total > 1 ? index / (total - 1) : 0;

  let inputRange: number[];
  let rotateYRange: number[];
  let scaleRange: number[];
  let opacityRange: number[];
  let shadowRange: number[];

  if (total <= 1) {
    inputRange = [0, 1];
    rotateYRange = [0, 0];
    scaleRange = [1, 1];
    opacityRange = [1, 1];
    shadowRange = [0, 0];
  } else if (index === 0) {
    inputRange = [0, step];
    rotateYRange = prefersReducedMotion ? [0, 0] : [0, -24];
    scaleRange = prefersReducedMotion ? [1, 1] : [1, 0.96];
    opacityRange = [1, 0.58];
    shadowRange = prefersReducedMotion ? [0, 0] : [0, 0.16];
  } else if (index === total - 1) {
    inputRange = [Math.max(0, 1 - step), 1];
    rotateYRange = prefersReducedMotion ? [0, 0] : [18, 0];
    scaleRange = prefersReducedMotion ? [1, 1] : [0.96, 1];
    opacityRange = [0.58, 1];
    shadowRange = prefersReducedMotion ? [0, 0] : [0.14, 0];
  } else {
    inputRange = [Math.max(0, center - step), center, Math.min(1, center + step)];
    rotateYRange = prefersReducedMotion ? [0, 0, 0] : [18, 0, -24];
    scaleRange = prefersReducedMotion ? [1, 1, 1] : [0.96, 1, 0.96];
    opacityRange = [0.58, 1, 0.58];
    shadowRange = prefersReducedMotion ? [0, 0, 0] : [0.14, 0, 0.16];
  }

  const rotateY = useTransform(scrollXProgress, inputRange, rotateYRange);
  const scale = useTransform(scrollXProgress, inputRange, scaleRange);
  const opacity = useTransform(scrollXProgress, inputRange, opacityRange);
  const foldShadowOpacity = useTransform(scrollXProgress, inputRange, shadowRange);

  return (
    <article
      aria-label={`Project ${index + 1} of ${total}: ${project.title}`}
      className="w-full shrink-0 snap-center snap-always relative [perspective:1200px]"
    >
      <motion.div
        style={{
          transformOrigin: 'left center',
          rotateY,
          scale,
          opacity,
        }}
        className="relative h-full min-h-[365px] sm:h-[345px] lg:h-[358px] p-5 sm:p-7 flex flex-col justify-between will-change-transform"
      >
        {/* Subtle Paper Fold / Page-Turn Shadow */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: foldShadowOpacity }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/25 via-transparent to-black/15 dark:from-black/50 dark:via-transparent dark:to-black/30"
        />

        <div className="relative z-10 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest opacity-60">
              // {project.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono opacity-55">
              <BookOpen size={11} />
              <span>
                Page {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold font-['Space_Grotesk'] tracking-tight text-[#181818] dark:text-[#f2efe9] mb-2.5 line-clamp-2 min-h-[3.25rem]">
            {project.title}
          </h3>

          <p className="text-xs sm:text-sm leading-relaxed opacity-85 mb-4 line-clamp-4 min-h-[5rem]">
            {project.description}
          </p>

          <div className="space-y-1.5">
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-55">
              Stack
            </p>
            <div className="flex flex-wrap gap-1.5 content-start min-h-[3.75rem]">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-md bg-[#E8D2B5]/80 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[11px] font-mono font-medium text-[#181818]/85 dark:text-[#f2efe9]/85"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Page Actions */}
        <div className="relative z-10 pt-3 flex flex-wrap items-center gap-2.5">
          {project.demo && (
            <Magnetic strength={0.18}>
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#181818] text-[#E8D2B5] dark:bg-[#E8D2B5] dark:text-[#181818] text-xs font-semibold hover:opacity-90 transition-opacity shadow-sm"
              >
                <ExternalLink size={13} />
                <span>Live Demo</span>
              </a>
            </Magnetic>
          )}
          {project.github ? (
            <Magnetic strength={0.18}>
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/15 dark:border-white/15 text-xs font-semibold transition-colors"
              >
                <Github size={13} />
                <span>Source Code</span>
              </a>
            </Magnetic>
          ) : (
            <Magnetic strength={0.18}>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#181818] text-[#E8D2B5] dark:bg-[#E8D2B5] dark:text-[#181818] text-xs font-semibold hover:opacity-90 transition-opacity shadow-sm"
              >
                <Mail size={13} />
                <span>Contact for Repo</span>
              </a>
            </Magnetic>
          )}
        </div>
      </motion.div>
    </article>
  );
};

const Projects: React.FC<ProjectsProps> = ({ limit }) => {
  const prefersReducedMotion = !!useReducedMotion();
  const projectsRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const bookScrollRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const peekRafRef = useRef<number | null>(null);
  const hasPeekedRef = useRef(false);
  const userInteractedRef = useRef(false);
  const dragStateRef = useRef<{ active: boolean; startX: number; startScrollLeft: number }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
  });

  const [isVisible, setIsVisible] = useState(!limit);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPeeking, setIsPeeking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const { scrollXProgress } = useScroll({ container: bookScrollRef });

  const cancelPeek = useCallback(() => {
    userInteractedRef.current = true;
    if (peekRafRef.current !== null) {
      cancelAnimationFrame(peekRafRef.current);
      peekRafRef.current = null;
    }
    setIsPeeking(false);
  }, []);

  useEffect(() => {
    const node = projectsRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.unobserve(node);
  }, []);

  const filteredProjects =
    selectedCategory === 'all'
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());

  const safeIndex = activeIndex < filteredProjects.length ? activeIndex : 0;

  // Initial subtle light scroll-peek when entering Projects for the first time
  useEffect(() => {
    if (!isVisible || hasPeekedRef.current || prefersReducedMotion || filteredProjects.length < 2) {
      return;
    }

    hasPeekedRef.current = true;
    const startTimeout = window.setTimeout(() => {
      if (userInteractedRef.current) return;
      const bookEl = bookScrollRef.current;
      const listEl = listRef.current;
      if (!bookEl) return;

      setIsPeeking(true);
      const bookStartLeft = bookEl.scrollLeft;
      const listStartLeft = listEl ? listEl.scrollLeft : 0;
      const canScrollListX = !!listEl && listEl.scrollWidth > listEl.clientWidth;
      const peekDistanceBook = Math.min(52, Math.max(28, bookEl.clientWidth * 0.14));
      const peekDistanceList = canScrollListX ? 38 : 0;
      const duration = 950;
      let startTime: number | null = null;

      const step = (ts: number) => {
        if (userInteractedRef.current) {
          setIsPeeking(false);
          peekRafRef.current = null;
          return;
        }
        if (startTime === null) startTime = ts;
        const t = Math.min(1, (ts - startTime) / duration);
        // Gentle bell curve: peeks out and settles cleanly back to Page 01
        const bell = Math.sin(Math.PI * t);
        const easedBell = Math.pow(bell, 1.35);

        bookEl.scrollLeft = bookStartLeft + peekDistanceBook * easedBell;
        if (listEl && canScrollListX) {
          listEl.scrollLeft = listStartLeft + peekDistanceList * easedBell;
        }

        if (t < 1) {
          peekRafRef.current = requestAnimationFrame(step);
        } else {
          bookEl.scrollLeft = bookStartLeft;
          if (listEl && canScrollListX) {
            listEl.scrollLeft = listStartLeft;
          }
          peekRafRef.current = null;
          setIsPeeking(false);
        }
      };

      peekRafRef.current = requestAnimationFrame(step);
    }, 420);

    return () => {
      window.clearTimeout(startTimeout);
      if (peekRafRef.current !== null) {
        cancelAnimationFrame(peekRafRef.current);
        peekRafRef.current = null;
      }
    };
  }, [isVisible, prefersReducedMotion, filteredProjects.length]);

  const scrollBookToIndex = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    cancelPeek();
    setActiveIndex(index);
    const el = bookScrollRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior });
  }, [cancelPeek]);

  const handleCategoryChange = (category: string) => {
    cancelPeek();
    setSelectedCategory(category);
    setActiveIndex(0);
    if (bookScrollRef.current) {
      bookScrollRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const handlePrev = () => {
    const targetIdx = (safeIndex - 1 + filteredProjects.length) % filteredProjects.length;
    scrollBookToIndex(targetIdx);
  };

  const handleNext = () => {
    const targetIdx = (safeIndex + 1) % filteredProjects.length;
    scrollBookToIndex(targetIdx);
  };

  const handleBookScroll = () => {
    if (isPeeking) return;
    const el = bookScrollRef.current;
    if (!el || el.clientWidth <= 0) return;
    const approx = el.scrollLeft / el.clientWidth;
    const nextIdx = Math.max(0, Math.min(filteredProjects.length - 1, Math.round(approx)));
    if (nextIdx !== activeIndex) {
      setActiveIndex(nextIdx);
    }
  };

  // Mouse drag support for desktop/responsive book turning
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    const el = bookScrollRef.current;
    if (!el) return;

    cancelPeek();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
  };

  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!dragStateRef.current.active) return;
      const el = bookScrollRef.current;
      if (!el) return;
      const deltaX = dragStateRef.current.startX - e.clientX;
      el.scrollLeft = dragStateRef.current.startScrollLeft + deltaX;
    };

    const handleWindowMouseUp = (e: MouseEvent) => {
      if (!dragStateRef.current.active) return;
      const el = bookScrollRef.current;
      const deltaX = dragStateRef.current.startX - e.clientX;
      dragStateRef.current.active = false;
      setIsDragging(false);

      if (!el || el.clientWidth <= 0) return;
      const width = el.clientWidth;
      const startPage = Math.round(dragStateRef.current.startScrollLeft / width);
      let targetPage = Math.round(el.scrollLeft / width);
      if (Math.abs(deltaX) > 36 && targetPage === startPage) {
        targetPage = deltaX > 0 ? startPage + 1 : startPage - 1;
      }
      targetPage = Math.max(0, Math.min(filteredProjects.length - 1, targetPage));
      el.scrollTo({ left: targetPage * width, behavior: 'smooth' });
      setActiveIndex(targetPage);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [filteredProjects.length]);

  // Keep active page aligned cleanly on viewport resize
  useEffect(() => {
    const handleResize = () => {
      const el = bookScrollRef.current;
      if (!el) return;
      el.scrollTo({ left: safeIndex * el.clientWidth, behavior: 'auto' });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [safeIndex]);

  // Center the active index button in Project Index strip
  useEffect(() => {
    if (isPeeking) return;
    const container = listRef.current;
    const activeEl = itemRefs.current[safeIndex];
    if (!container || !activeEl) return;

    if (container.scrollWidth > container.clientWidth) {
      const targetLeft = activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
    if (container.scrollHeight > container.clientHeight) {
      const targetTop = activeEl.offsetTop - container.clientHeight / 2 + activeEl.clientHeight / 2;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }
  }, [safeIndex, selectedCategory, isPeeking]);

  return (
    <section
      id="projects"
      ref={projectsRef}
      className="relative w-full py-16 lg:py-24 bg-[#E8D2B5] dark:bg-[#141414] text-[#181818] dark:text-[#f2efe9] border-t border-black/10 dark:border-white/10 transition-colors duration-500"
    >
      <div className="container mx-auto max-w-6xl xl:max-w-7xl px-4 sm:px-6 lg:px-8 xl:px-12 relative z-10">
        <div
          className={`transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Section Header — Left-aligned matching About */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A5A79B]/25 dark:bg-white/5 border border-[#181818]/15 dark:border-white/10 text-xs font-mono font-semibold uppercase tracking-wider mb-1.5">
                <FolderGit2 size={12} className="text-[#181818] dark:text-[#E8D2B5]" />
                <span>Selected Work</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold font-['Space_Grotesk'] tracking-tight text-[#181818] dark:text-[#f2efe9]">
                Featured Projects
              </h2>
              <p className="text-xs sm:text-sm opacity-80 mt-1 max-w-xl font-normal">
                Flip through builds like an engineering notebook—swipe, scroll, or pick a chapter below.
              </p>
            </div>

            {/* Category Filter Pills with Shared-Layout Indicator */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryChange(category)}
                    className={`relative px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold uppercase tracking-wider transition-colors duration-200 border cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'text-[#E8D2B5] dark:text-[#181818] border-[#181818] dark:border-[#E8D2B5]'
                        : 'bg-black/5 dark:bg-white/5 text-[#181818]/80 dark:text-[#f2efe9]/80 border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="projectCategoryPill"
                        transition={{ duration: 0.3, ease: STUDIO_EASE }}
                        className="absolute inset-0 bg-[#181818] dark:bg-[#E8D2B5] -z-0"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ─── OS SPLIT-PANE BOOK WORKSPACE ─────────────────────────────────── */}
          <div className="rounded-2xl bg-[#dbc3a4]/65 dark:bg-[#1a1a1a] border border-black/15 dark:border-white/10 shadow-2xl overflow-hidden backdrop-blur-md">
            {/* Window Title Bar */}
            <div className="h-9 sm:h-10 bg-[#181818] dark:bg-[#101010] text-[#E8D2B5] dark:text-[#f2efe9] border-b border-black/15 dark:border-white/10 px-4 sm:px-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block" />
                <span className="ml-3 text-xs font-mono font-semibold opacity-80 hidden sm:inline">
                  ~/projects/notebook
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono opacity-80">
                <span>
                  {String(safeIndex + 1).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Split-Pane Book Spread */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Page / Index */}
              <div className="lg:col-span-5 min-w-0 border-b lg:border-b-0 lg:border-r border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-black/20 p-3 sm:p-4 lg:h-[420px] flex flex-col justify-center">
                <div className="flex items-center justify-between gap-2 px-1.5 pb-2 shrink-0">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-55">
                    Project Index
                  </p>
                  <span className="text-[10px] font-mono opacity-55 truncate">
                    Scroll / swipe pages ‹ ›
                  </span>
                </div>
                <div
                  ref={listRef}
                  onTouchStart={cancelPeek}
                  onWheel={cancelPeek}
                  className="relative w-full min-w-0 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {filteredProjects.map((project, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={project.title}
                        ref={(el) => { itemRefs.current[idx] = el; }}
                        type="button"
                        onClick={() => scrollBookToIndex(idx)}
                        className={`shrink-0 lg:shrink lg:w-full text-left px-3 py-2 rounded-xl transition-all duration-200 flex items-center justify-between gap-2.5 cursor-pointer border ${
                          isActive
                            ? 'bg-[#181818] text-[#E8D2B5] border-[#181818] dark:bg-[#E8D2B5] dark:text-[#181818] dark:border-[#E8D2B5] shadow-sm'
                            : 'bg-black/[0.03] lg:bg-transparent border-black/5 lg:border-transparent hover:bg-black/5 dark:hover:bg-white/5 text-[#181818] dark:text-[#f2efe9]'
                        }`}
                      >
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className={`text-[11px] font-mono shrink-0 ${isActive ? 'opacity-70' : 'opacity-45'}`}>
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-semibold whitespace-nowrap lg:whitespace-normal lg:truncate">
                            {project.title}
                          </span>
                        </div>
                        <span
                          className={`hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider shrink-0 px-1.5 py-0.5 rounded ${
                            isActive
                              ? 'bg-white/15 dark:bg-black/15'
                              : 'bg-black/5 dark:bg-white/10 opacity-70'
                          }`}
                        >
                          {project.category}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Page: Scroll-Snap 3D Turning Book Viewport */}
              <div className="lg:col-span-7 min-w-0 relative flex flex-col justify-between bg-transparent lg:h-[420px]">
                {/* Book Spine Gutter Shadow on Left Edge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/[0.07] via-black/[0.02] to-transparent dark:from-black/35 dark:via-black/10 dark:to-transparent z-20"
                />

                {/* Stacked Paper Edge Hint on Right */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-2 right-0 w-1.5 bg-gradient-to-l from-black/[0.08] to-transparent dark:from-white/[0.07] z-20"
                />

                {/* Horizontal Scrollable Book Pages Container */}
                <div
                  ref={bookScrollRef}
                  onScroll={handleBookScroll}
                  onTouchStart={cancelPeek}
                  onWheel={cancelPeek}
                  onMouseDown={handleMouseDown}
                  style={{
                    scrollSnapType: isPeeking || isDragging ? 'none' : 'x mandatory',
                  }}
                  className={`relative w-full min-w-0 flex overflow-x-auto touch-pan-x touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                    isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
                  }`}
                >
                  {filteredProjects.map((project, idx) => (
                    <BookPage
                      key={project.title}
                      project={project}
                      index={idx}
                      total={filteredProjects.length}
                      scrollXProgress={scrollXProgress}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  ))}
                </div>

                {/* Book Folio Footer: Page Dots & Turn Controls */}
                <div className="px-5 sm:px-7 py-3.5 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3 bg-black/[0.02] dark:bg-white/[0.02]">
                  {/* Interactive Chapter Page Dots */}
                  <div className="flex items-center gap-1.5 overflow-hidden" aria-label="Book pages">
                    {filteredProjects.map((project, idx) => {
                      const isCurrent = idx === safeIndex;
                      return (
                        <button
                          key={project.title}
                          type="button"
                          onClick={() => scrollBookToIndex(idx)}
                          aria-label={`Turn to page ${idx + 1}: ${project.title}`}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            isCurrent
                              ? 'w-6 bg-[#181818] dark:bg-[#E8D2B5]'
                              : 'w-1.5 bg-[#181818]/25 dark:bg-white/25 hover:bg-[#181818]/50 dark:hover:bg-white/50'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-xs shrink-0">
                    <span className="hidden sm:inline text-[11px] opacity-55 mr-1">
                      Swipe or turn
                    </span>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous project"
                      className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next project"
                      className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
