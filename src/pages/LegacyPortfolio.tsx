import React from 'react';
import Navbar from '../components/Navbar';
import { CustomCursor } from '../components/MotionPrimitives';
import Hero from '../components/Hero';
import About from '../components/About';
import Projects from '../components/Projects';
import Skills from '../components/Skills';
import Education from '../components/Education';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import GithubStats from '../components/GithubStats';
import LeetCodeStats from '../components/LeetCodeStats';
import FeaturedProducts from '../components/FeaturedProducts';
import Contact from '../components/Contact';
import ScrollProgress from '../components/ScrollProgress';
import { useReveal } from '../hooks/useReveal';

const LegacyPortfolio: React.FC = () => {
  useReveal('[data-reveal]');

  return (
    <div className="min-h-screen overflow-x-clip bg-[#E8D2B5] dark:bg-[#141414] text-[#181818] dark:text-[#f2efe9] transition-colors duration-500 flex flex-col">
      <CustomCursor />
      <ScrollProgress />
      <Navbar />
      <main className="flex-grow">
        <Hero />
        <About />
        <div className="lg:hidden">
          <Projects limit={4} />
        </div>
        <div className="lg:hidden">
          <Skills />
        </div>
        <div className="lg:hidden">
          <FeaturedProducts />
        </div>
        <Education />
        <GithubStats />
        <LeetCodeStats />
        <Contact />
        <Chatbot />
      </main>
      <Footer />
    </div>
  );
};

export default LegacyPortfolio;
