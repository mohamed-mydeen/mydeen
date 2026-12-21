import React from 'react';
import { 
  Download, 
  ExternalLink, 
  BookOpen, 
  Terminal,
} from 'lucide-react';
import { Magnetic } from './MotionPrimitives';
import { GRADUATION_MONTH } from '../utils/graduation';
import { useGraduationStatus } from '../hooks/useGraduationStatus';

const About: React.FC = () => {
  const graduated = useGraduationStatus();
  return (
    <section
      id="about"
      className="relative w-full bg-[#A5A79B] dark:bg-[#141414] text-[#181818] dark:text-[#f2efe9] transition-colors duration-200 border-t border-black/10 dark:border-white/10 lg:min-h-screen flex flex-col justify-center py-16 lg:py-24 px-4 sm:px-6 lg:px-8 xl:px-12 scroll-mt-0"
    >
      <div className="container mx-auto max-w-6xl xl:max-w-7xl w-full flex flex-col justify-center relative z-10">
        
        {/* Section Header — Clean Left-Aligned Hierarchy */}
        <div className="mb-5 text-left shrink-0" data-reveal>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8D2B5]/40 dark:bg-white/5 border border-[#181818]/15 dark:border-white/10 text-xs font-mono font-semibold uppercase tracking-wider mb-1.5">
            <Terminal size={12} className="text-[#181818] dark:text-[#E8D2B5]" />
            <span>Profile &amp; Biography</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-['Space_Grotesk'] tracking-tight text-[#181818] dark:text-[#f2efe9]">
            About Mohamed Mydeen
          </h2>
          <p className="text-xs sm:text-sm opacity-80 mt-1 max-w-2xl font-normal text-left">
            Software developer, student, and builder focused on turning everyday ideas into practical, reliable web applications.
          </p>
        </div>

        {/* ─── OS DEVELOPER WINDOW INSPECTOR ────────────────────────────────────── */}
        <div 
          className="rounded-2xl bg-[#E8D2B5]/95 dark:bg-[#1a1a1a] border border-black/15 dark:border-white/10 shadow-2xl overflow-hidden backdrop-blur-md flex flex-col"
          data-reveal
        >
          {/* Window Header Bar */}
          <div className="h-9 sm:h-10 bg-[#dbc3a4] dark:bg-[#252525] border-b border-black/10 dark:border-white/10 px-4 sm:px-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block shadow-xs" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block shadow-xs" />
              <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block shadow-xs" />
              <span className="ml-3 text-xs font-mono font-semibold opacity-75 hidden sm:inline">
                ~/profile/about-mydeen.md
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono opacity-70">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Full-Stack Developer</span>
            </div>
          </div>

          {/* Window Content Grid */}
          <div className="p-5 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start flex-1 min-h-0">
            
            {/* Left Column: Actions & Philosophy Terminal */}
            <div className="lg:col-span-4 xl:col-span-4 min-w-0 flex flex-col gap-3.5">
              {/* Interactive Terminal Philosophy Block */}
              <div className="w-full p-4 rounded-xl bg-[#141414] text-[#dfdbd2] font-mono text-xs border border-black/20 dark:border-white/10 shadow-inner text-left">
                <div className="flex items-center gap-2 opacity-50 mb-1.5 text-[10px]">
                  <span>bash</span>
                  <span>&bull;</span>
                  <span>mydeen@desktop:~$</span>
                </div>
                <p className="text-emerald-400 font-semibold text-[11px]">
                  $ cat philosophy.txt
                </p>
                <p className="italic opacity-85 mt-1.5 leading-relaxed text-[11px]">
                  "Whoever travels a path in search of knowledge, GOD will make easy for him a path to Paradise."
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 w-full">
                <Magnetic strength={0.16} className="flex-1">
                  <a
                    href="/mydeenresumes.pdf"
                    download="mydeenresumes.pdf"
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#181818] text-[#E8D2B5] dark:bg-[#E8D2B5] dark:text-[#181818] text-xs font-semibold hover:opacity-90 transition-all shadow-sm cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Resume</span>
                  </a>
                </Magnetic>

                <Magnetic strength={0.16} className="flex-1">
                  <a
                    href="https://blog.mohamedmydeen.dev/about"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/15 dark:border-white/15 text-xs font-semibold transition-all"
                  >
                    <BookOpen size={14} />
                    <span>Read Blog</span>
                    <ExternalLink size={12} className="opacity-60" />
                  </a>
                </Magnetic>
              </div>

            </div>

            {/* Right Column: Balanced Human & Technical Biography */}
            <div className="lg:col-span-8 xl:col-span-8 min-w-0 flex flex-col justify-between space-y-5 text-left">
              
              <div>
                <p className="text-xs font-mono font-bold tracking-widest text-[#5d5f54] dark:text-[#E8D2B5] uppercase mb-1">
                  // PERSONAL INTRODUCTION
                </p>
                <h3 className="text-xl sm:text-2xl font-bold font-['Space_Grotesk'] tracking-tight leading-snug text-[#181818] dark:text-[#f2efe9]">
                  Building useful software with clarity, discipline, and steady curiosity.
                </h3>
              </div>

              {/* Concise, Scannable Biography */}
              <div className="space-y-4 text-xs sm:text-sm lg:text-[14px] leading-relaxed opacity-90 text-left font-normal">
                <p>
                  I&apos;m <strong className="font-bold underline decoration-[#A5A79B] underline-offset-4">Mohamed Mydeen Shahabudeen M</strong> (<span className="font-semibold">Mohamed Mydeen</span>), a Full Stack Developer {graduated ? 'who completed' : 'studying'} <strong>B.Tech CSBS</strong> at <strong>Francis Xavier Engineering College</strong> ({graduated ? 'graduated' : 'expected'} <strong>{GRADUATION_MONTH}</strong>). I build practical web and AI applications that solve real problems.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#181818] dark:text-[#E8D2B5]">
                      Beyond Technology
                    </h4>
                    <p className="text-xs sm:text-[13px] opacity-85 leading-relaxed">
                      I value discipline, curiosity, and exploring nature. Recognized as <strong>Best Student of the Year (2022–2023)</strong> for character and consistency.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#181818] dark:text-[#E8D2B5]">
                      How I Work
                    </h4>
                    <p className="text-xs sm:text-[13px] opacity-85 leading-relaxed">
                      Understand the problem first, keep code clean, learn from mistakes, and focus on tools people enjoy using.
                    </p>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#181818] dark:text-[#E8D2B5]">
                    Technical Journey
                  </h4>
                  <p className="text-xs sm:text-[13px] opacity-85 leading-relaxed">
                    Experience across React, TypeScript, Python (FastAPI), Java (Spring Boot), and SQL/NoSQL databases through four software internships and projects like Mydeen AI and SafeCheck.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default About;
