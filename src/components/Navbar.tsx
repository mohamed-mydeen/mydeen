import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, ExternalLink } from 'lucide-react';
import { STUDIO_EASE } from '../utils/motion';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const desktopNavLinks = [
    { name: 'Home', href: '#home', id: 'home' },
    { name: 'About', href: '#about', id: 'about' },
    { name: 'Education', href: '#education', id: 'education' },
    { name: 'Contact', href: '#contact', id: 'contact' },
  ];

  const mobileNavLinks = [
    { name: 'Home', href: '#home', id: 'home' },
    { name: 'About', href: '#about', id: 'about' },
    { name: 'Projects', href: '#projects', id: 'projects' },
    { name: 'Skills', href: '#skills', id: 'skills' },
    { name: 'Education', href: '#education', id: 'education' },
    { name: 'Contact', href: '#contact', id: 'contact' },
  ];

  const navLinks = desktopNavLinks;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);

      // Active section tracking
      const sections = navLinks.map(l => document.getElementById(l.id)).filter(Boolean);
      let current = 'home';
      sections.forEach((section) => {
        if (section) {
          const top = section.getBoundingClientRect().top;
          if (top <= 120) current = section.id;
        }
      });
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (href: string) => {
    setIsOpen(false);
    const element = document.querySelector(href);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'translate-y-0 opacity-100 bg-[#E8D2B5]/90 dark:bg-[#141414]/90 backdrop-blur-md shadow-sm border-b border-[#A5A79B]/20 dark:border-white/10 py-3'
          : 'translate-y-0 opacity-100 bg-[#E8D2B5]/80 dark:bg-[#141414]/80 backdrop-blur-md py-3 lg:-translate-y-full lg:opacity-0 lg:pointer-events-none'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 min-w-0 relative">
          {/* Clean Logo - Hides on mobile when menu opens */}
          <button 
            onClick={() => scrollToSection('#home')}
            className={`flex items-center gap-2 group transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen ? 'max-w-0 opacity-0 overflow-hidden' : 'max-w-[200px] opacity-100'
            } md:max-w-none md:w-auto md:opacity-100 md:overflow-visible`}
          >
            <span className="w-7 h-7 rounded-full bg-[#181818] text-[#E8D2B5] dark:bg-[#E8D2B5] dark:text-[#181818] flex items-center justify-center font-['Space_Grotesk'] font-bold text-xs border border-[#A5A79B]/40 shrink-0">
              /m
            </span>
            <span className="font-bold text-xl text-[#181818] dark:text-white tracking-tight">
              Mydeen
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.name}
                  onClick={() => scrollToSection(link.href)}
                  className={`relative py-1 text-sm font-medium transition-colors hover:text-[#A5A79B] dark:hover:text-[#E8D2B5] ${
                    isActive
                      ? 'text-[#181818] dark:text-[#E8D2B5] font-semibold'
                      : 'text-[#181818]/70 dark:text-slate-300'
                  }`}
                >
                  <span>{link.name}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navActiveIndicator"
                      transition={{ duration: 0.35, ease: STUDIO_EASE }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#A5A79B] dark:bg-[#E8D2B5] rounded-full"
                    />
                  )}
                </button>
              );
            })}
            <a
              href="https://blog.mohamedmydeen.dev/about"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium transition-colors text-[#181818]/70 dark:text-slate-300 hover:text-[#A5A79B] dark:hover:text-[#E8D2B5] inline-flex items-center gap-1.5 group"
            >
              <span>Blog</span>
              <ExternalLink size={13} className="opacity-70 group-hover:opacity-100 transition-opacity" />
            </a>
          </div>

          {/* Mobile Sliding Nav (Horizontal within navbar) */}
          <div
            aria-hidden={!isOpen}
            className={`md:hidden flex items-center overflow-x-auto whitespace-nowrap transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] scrollbar-none ${
              isOpen ? 'flex-1 min-w-0 opacity-100 mr-2' : 'w-0 max-w-0 opacity-0 pointer-events-none overflow-hidden'
            }`}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <style>{`
              .scrollbar-none::-webkit-scrollbar { display: none; }
            `}</style>
            {mobileNavLinks.map((link, idx) => (
              <button
                key={link.name}
                onClick={() => scrollToSection(link.href)}
                className={`shrink-0 text-sm font-medium px-2.5 py-1 transition-all duration-300 ease-out transform ${
                  isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
                } ${
                  activeSection === link.id
                    ? 'text-[#181818] dark:text-[#E8D2B5] font-semibold'
                    : 'text-[#181818]/75 dark:text-slate-300 hover:text-[#A5A79B]'
                }`}
                style={{ transitionDelay: isOpen ? `${idx * 60}ms` : '0ms' }}
              >
                {link.name}
              </button>
            ))}
          </div>

          {/* Right side (Desktop) */}
          <div className="hidden md:flex items-center gap-4">
            {/* ThemeToggle option removed */}
          </div>

          {/* Mobile right (Toggle + Hamburger) */}
          <div className="flex md:hidden items-center gap-2 sm:gap-3 flex-shrink-0">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-700 dark:text-slate-300 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
