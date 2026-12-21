import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Chatbot from './components/Chatbot';
import NeoPortfolio from './pages/NeoPortfolio';
import { useLenis } from './hooks/useLenis';
import { initAnalytics, trackPageView, trackEvent, startHeartbeat } from './utils/analytics';
import { isStandaloneAiHost } from './utils/appMode';
import { useGraduationStatus } from './hooks/useGraduationStatus';
import { syncGraduationMetadata } from './utils/graduationMetadata';

const LegacyPortfolio = lazy(() => import('./pages/LegacyPortfolio'));

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  
  useEffect(() => {
    trackPageView(`${pathname}${hash}`);
    if (hash) {
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function AppInner() {
  // Lenis smooth scroll
  useLenis();
  const location = useLocation();
  const graduated = useGraduationStatus();

  useEffect(() => {
    if (!isStandaloneAiHost()) syncGraduationMetadata(graduated);
  }, [graduated]);

  useEffect(() => {
    initAnalytics();
    const stopHeartbeat = startHeartbeat(() => `${window.location.pathname}${window.location.hash}`);

    const handleGlobalClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a, button');
      if (!target) return;

      const href = target.getAttribute('href') || '';
      const lowerHref = href.toLowerCase();

      if (lowerHref.includes('mydeenresumes.pdf') || target.hasAttribute('download')) {
        trackEvent('resume_downloaded');
      } else if (lowerHref.includes('github.com')) {
        trackEvent('github_clicked', { url: href });
      } else if (lowerHref.includes('linkedin.com')) {
        trackEvent('linkedin_clicked', { url: href });
      } else if (lowerHref.startsWith('mailto:') || lowerHref.startsWith('tel:') || lowerHref.includes('wa.me') || lowerHref === '#contact') {
        trackEvent('contact_clicked', { target: href });
      } else if (
        lowerHref.includes('vercel.app') ||
        lowerHref.includes('streamlit.app') ||
        target.getAttribute('aria-label')?.toLowerCase().includes('project')
      ) {
        trackEvent('project_clicked', { url: href || target.textContent?.trim() });
      }
    };

    const isChatSelection = () => Boolean(window.getSelection()?.anchorNode?.parentElement?.closest('[aria-label="Mohamed Mydeen AI Assistant"]'));
    const preventCopy = (e: Event) => { if (!isChatSelection() && !(e.target instanceof Element && e.target.closest('[aria-label="Mohamed Mydeen AI Assistant"]'))) e.preventDefault(); };
    const preventCut = (e: Event) => { if (!(e.target instanceof Element && e.target.closest('[aria-label="Mohamed Mydeen AI Assistant"]'))) e.preventDefault(); };
    document.addEventListener('click', handleGlobalClick);
    document.addEventListener('copy', preventCopy);
    document.addEventListener('cut', preventCut);
    return () => {
      stopHeartbeat();
      document.removeEventListener('click', handleGlobalClick);
      document.removeEventListener('copy', preventCopy);
      document.removeEventListener('cut', preventCut);
    };
  }, [location.pathname]);

  if (isStandaloneAiHost()) {
    return <Chatbot standalone />;
  }

  if (location.pathname === '/legacy') {
    return (
      <Suspense fallback={null}>
        <LegacyPortfolio />
      </Suspense>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<NeoPortfolio />} />
        <Route path="/v2" element={<NeoPortfolio />} />
        <Route path="/neo" element={<NeoPortfolio />} />
        <Route path="*" element={<NeoPortfolio />} />
      </Routes>
      <Chatbot />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <ScrollToHash />
        <AppInner />
      </Router>
    </ThemeProvider>
  );
}

export default App;
