import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Github, FolderGit2, ChevronLeft, ChevronRight, Mail } from 'lucide-react';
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

const Projects: React.FC<ProjectsProps> = ({ limit }) => {
  const projectsRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [isVisible, setIsVisible] = useState(!limit);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!limit) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    const node = projectsRef.current;
    if (node) {
      observer.observe(node);
    }

    return () => {
      if (node) {
        observer.unobserve(node);
      }
    };
  }, [limit]);

  const filteredProjects =
    selectedCategory === 'all'
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());

  const safeIndex = activeIndex < filteredProjects.length ? activeIndex : 0;
  const activeProject = filteredProjects[safeIndex] || filteredProjects[0];

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setActiveIndex(0);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + filteredProjects.length) % filteredProjects.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % filteredProjects.length);
  };

  useEffect(() => {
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
  }, [safeIndex, selectedCategory]);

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
                Explore individual builds in the workspace below—spanning AI systems, full-stack web apps, and software tools.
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

          {/* ─── OS SPLIT-PANE PROJECT WORKSPACE ─────────────────────────────────── */}
          <div className="rounded-2xl bg-[#dbc3a4]/65 dark:bg-[#1a1a1a] border border-black/15 dark:border-white/10 shadow-2xl overflow-hidden backdrop-blur-md">
            {/* Window Title Bar */}
            <div className="h-9 sm:h-10 bg-[#181818] dark:bg-[#101010] text-[#E8D2B5] dark:text-[#f2efe9] border-b border-black/15 dark:border-white/10 px-4 sm:px-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block" />
                <span className="ml-3 text-xs font-mono font-semibold opacity-80 hidden sm:inline">
                  ~/projects/workspace
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono opacity-80">
                <span>
                  {String(safeIndex + 1).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Split-Pane Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Pane: Project Explorer List (horizontal strip on mobile, full list on desktop) */}
              <div className="lg:col-span-5 min-w-0 border-b lg:border-b-0 lg:border-r border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-black/20 p-3 sm:p-4 lg:h-[415px] flex flex-col justify-center">
                <div className="flex items-center justify-between gap-2 px-1.5 pb-2 shrink-0">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-55">
                    Project Index
                  </p>
                  <span className="text-[10px] font-mono opacity-55 truncate">
                    <span className="hidden sm:inline">Click a project or use </span>‹ ›
                  </span>
                </div>
                <div ref={listRef} className="relative w-full min-w-0 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {filteredProjects.map((project, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={project.title}
                        ref={(el) => { itemRefs.current[idx] = el; }}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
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

              {/* Right Pane: Active Project Inspector (fixed equal height across all projects) */}
              {activeProject && (
                <div className="lg:col-span-7 min-w-0 p-5 sm:p-8 flex flex-col justify-between min-h-[430px] sm:h-[400px] lg:h-[415px] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeProject.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: STUDIO_EASE }}
                      className="min-w-0"
                    >
                      <div className="flex items-center justify-between gap-3 mb-2.5">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-widest opacity-60">
                          // {activeProject.category}
                        </span>
                        <span className="text-[11px] font-mono opacity-50">
                          Build #{String(safeIndex + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-bold font-['Space_Grotesk'] tracking-tight text-[#181818] dark:text-[#f2efe9] mb-2.5 line-clamp-2 min-h-[3.5rem]">
                        {activeProject.title}
                      </h3>

                      <p className="text-xs sm:text-sm leading-relaxed opacity-85 mb-4 line-clamp-4 min-h-[5.25rem]">
                        {activeProject.description}
                      </p>

                      <div className="space-y-2">
                        <p className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-55">
                          Stack
                        </p>
                        <div className="flex flex-wrap gap-1.5 content-start min-h-[4.25rem]">
                          {activeProject.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 rounded-md bg-[#E8D2B5]/80 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[11px] font-mono font-medium text-[#181818]/85 dark:text-[#f2efe9]/85"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Bottom Actions & Prev/Next Controls */}
                  <div className="pt-5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {activeProject.demo && (
                        <Magnetic strength={0.18}>
                          <a
                            href={activeProject.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#181818] text-[#E8D2B5] dark:bg-[#E8D2B5] dark:text-[#181818] text-xs font-semibold hover:opacity-90 transition-opacity shadow-sm"
                          >
                            <ExternalLink size={13} />
                            <span>Live Demo</span>
                          </a>
                        </Magnetic>
                      )}
                      {activeProject.github ? (
                        <Magnetic strength={0.18}>
                          <a
                            href={activeProject.github}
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

                    <div className="flex items-center gap-1.5 font-mono text-xs">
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
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
