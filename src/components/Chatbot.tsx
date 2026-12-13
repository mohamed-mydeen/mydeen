import React, { useMemo, useState, useEffect, useRef, useCallback, useContext } from "react";
import { Send, X, Trash2, Sparkles } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

type Sender = "user" | "bot";

type Message = {
  sender: Sender;
  text: string;
};

type FAQ = {
  keywords: string[];
  answer: string;
};

const QUICK_ACTIONS = [
  "About Me",
  "Skills & Stack",
  "Projects",
  "Role Models",
  "Future Visions",
  "Education",
  "Blog",
  "Contact"
];

// ── Link Tokenizer for Clickable Markdown, URLs & Emails ──
const TOKEN_REGEX =
  /\[([^\]]+)\]\(((?:https?:\/\/|\/|mailto:)[^)\s]+)\)|(https?:\/\/[^\s<)]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

function renderMessageWithLinks(text: string, isUser: boolean, isDark: boolean): React.ReactNode {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  const linkClass = isUser
    ? "underline underline-offset-2 font-semibold text-white hover:opacity-85 break-all transition-opacity"
    : isDark
    ? "underline underline-offset-2 font-semibold text-[#ff8b38] hover:text-white break-words transition-colors"
    : "underline underline-offset-2 font-semibold text-[#E06300] hover:opacity-80 break-words transition-opacity";

  for (const match of text.matchAll(TOKEN_REGEX)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      nodes.push(text.slice(lastIndex, matchIndex));
    }

    const [, mdLabel, mdUrl, bareUrl, email] = match;
    if (mdLabel && mdUrl) {
      nodes.push(
        <a
          key={`${matchIndex}-${mdUrl}`}
          href={mdUrl}
          target={mdUrl.startsWith("mailto:") ? undefined : "_blank"}
          rel={mdUrl.startsWith("mailto:") ? undefined : "noopener noreferrer"}
          className={linkClass}
        >
          {mdLabel}
        </a>
      );
    } else if (bareUrl) {
      const cleanUrl = bareUrl.replace(/[.,!?;:]+$/, "");
      const trailing = bareUrl.slice(cleanUrl.length);
      nodes.push(
        <React.Fragment key={`${matchIndex}-${cleanUrl}`}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    } else if (email) {
      nodes.push(
        <a
          key={`${matchIndex}-${email}`}
          href={`mailto:${email}`}
          className={linkClass}
        >
          {email}
        </a>
      );
    }

    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : text;
}

// ── Clean Message Item ──
const MessageItem = React.memo<{ msg: Message; isDark: boolean }>(({ msg, isDark }) => {
  const isUser = msg.sender === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} will-change-transform`}>
      <div
        className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-[13px] leading-relaxed whitespace-pre-wrap select-text transition-all ${
          isUser
            ? "bg-[#E06300] text-white border-2 border-[#181818] dark:border-white/80 rounded-br-none shadow-[2px_2px_0_#181818] dark:shadow-[2px_2px_0_rgba(255,255,255,0.25)] font-medium"
            : isDark
            ? "bg-[#1E1E1E] text-[#f2efe9] border-2 border-white/25 rounded-tl-none shadow-[2px_2px_0_rgba(255,255,255,0.16)]"
            : "bg-[#F2EFE9] text-[#181818] border-2 border-[#181818] rounded-tl-none shadow-[2px_2px_0_#181818]"
        }`}
      >
        {renderMessageWithLinks(msg.text, isUser, isDark)}
      </div>
    </div>
  );
});
MessageItem.displayName = "MessageItem";

// ── Typing Indicator ──
const LoadingIndicator = React.memo<{ isDark: boolean }>(({ isDark }) => {
  return (
    <div className="flex justify-start will-change-transform">
      <div
        className={`rounded-xl rounded-tl-none px-3.5 py-2.5 flex items-center gap-1.5 border-2 ${
          isDark
            ? "bg-[#1E1E1E] border-white/25 shadow-[2px_2px_0_rgba(255,255,255,0.16)]"
            : "bg-[#F2EFE9] border-[#181818] shadow-[2px_2px_0_#181818]"
        }`}
      >
        <span className="w-1.5 h-1.5 bg-[#E06300] rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
        <span className="w-1.5 h-1.5 bg-[#E06300] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
        <span className="w-1.5 h-1.5 bg-[#E06300] rounded-full animate-bounce" style={{ animationDelay: "0.4s" }} />
      </div>
    </div>
  );
});
LoadingIndicator.displayName = "LoadingIndicator";

// ── Clean Horizontal Scrollable FAQ Chips ──
const QuickActions = React.memo<{
  isDark: boolean;
  onActionClick: (action: string) => void;
}>(({ isDark, onActionClick }) => {
  return (
    <div className="px-4 pb-2.5 pt-1">
      <div className="flex flex-wrap gap-1.5 items-center">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            onClick={() => onActionClick(action)}
            className={`font-mono text-[11px] font-semibold px-2.5 py-1 rounded-lg border-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isDark
                ? "border-white/30 text-[#f2efe9] bg-[#1E1E1E] shadow-[2px_2px_0_rgba(255,255,255,0.18)] hover:bg-[#E06300] hover:border-white/80 hover:text-white"
                : "border-[#181818] text-[#181818] bg-[#F2EFE9] shadow-[2px_2px_0_#181818] hover:bg-[#E06300] hover:text-white"
            }`}
          >
            {action}
          </button>
        ))}
      </div>
    </div>
  );
});
QuickActions.displayName = "QuickActions";

// ── Main Chatbot Component ──
const Chatbot: React.FC = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "dark";

  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hi! I'm Mydeen FAQs 👋 Feel free to ask anything about Mohamed's projects, background, role models, or choose a topic below."
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Freeze background scrolling when chat is opened
  useEffect(() => {
    const lenis = (window as Window & { lenis?: { stop: () => void; start: () => void } }).lenis;
    if (open) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      if (lenis) lenis.stop();
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      if (lenis) lenis.start();
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      if (lenis) lenis.start();
    };
  }, [open]);

  // Comprehensive FAQs curated from https://blog.mohamedmydeen.dev/about and portfolio
  const faqs: FAQ[] = useMemo(
    () => [
      {
        keywords: ["hi", "hello", "hey", "hii", "hlo", "hai", "vanakkam", "start"],
        answer: "Hello! Welcome to Mydeen FAQs! 🚀 How can I help you today? You can ask me about Mohamed's engineering path, role models, future goals, or projects."
      },
      {
        keywords: ["assalamu alaikum", "assalamualaikum", "salam", "salaam"],
        answer: "Wa alaikum assalam wa rahmatullahi wa barakatuh 🤍 Welcome to Mydeen's portfolio! Feel free to ask anything."
      },
      {
        keywords: ["who are you", "about me", "about you", "introduce", "biography", "background", "profile", "summary"],
        answer: "Mohamed Mydeen Shahabudeen M (Mohamed Mydeen) is a Full Stack Developer & Aspiring AI Engineer currently pursuing a B.Tech in Computer Science & Business Systems at Francis Xavier Engineering College (expected graduation: 2027). He specializes in React, TypeScript, Python, FastAPI, Spring Boot, and AI architectures."
      },
      {
        keywords: ["turning point", "childhood", "7th standard", "struggle", "teacher", "story", "transformation", "early life"],
        answer: "The Turning Point:\nDuring early school years, studies were a challenge for Mohamed. Everything changed in 7th standard when a caring teacher gave him personal encouragement and direction.\n\nHer guidance ignited his self-belief: by the very next exam, he went from failing to 2nd rank, and soon became a consistent top student!\n\nCore lesson: 'Your circumstances do not define your future. Your faith, mindset, discipline, and determination do.'"
      },
      {
        keywords: ["role model", "role models", "inspiration", "who inspires you", "hero", "idols"],
        answer: "Mohamed's Role Models:\n\n1. Life Role Model: Prophet Muhammad (peace be upon him)\nUltimate guide for character, morality, social justice, and leadership.\n\n2. Career Role Model: Sundar Pichai (CEO of Google)\nHumble origins, product leadership, and global impact on the software landscape inspire Mohamed's engineering path."
      },
      {
        keywords: ["future vision", "future visions", "future", "aim", "goals", "dream", "career goal", "ambition", "politics", "business"],
        answer: "Mohamed's Future Visions & Aspirations:\n\n1. Technology & Business: Build and lead dynamic IT software enterprises and premium restaurant networks (e.g. Feast At Night).\n2. Public Service: Aspire to be an honest, dedicated politician and public servant working directly on the ground to bring positive social welfare to the people.\n3. Eternal Equation: 'To achieve meaningful success in this temporary world, while ensuring ultimate success in the hereafter (Aakhirah).'"
      },
      {
        keywords: ["best student", "award", "recognition", "honors", "school award", "best student of the year"],
        answer: "Best Student of the Year (2022–2023):\nMohamed was recognized as Best Student of the Year at Time Matric Higher Secondary School. This prestigious honor was awarded through teacher nominations and school-wide voting for consistent character, discipline, responsibility, respectful conduct, and academic excellence."
      },
      {
        keywords: ["education", "college", "degree", "btech", "university", "cgpa", "school"],
        answer: "Academic Background:\n\n• College (2023 – 2027): B.Tech in Computer Science & Business Systems @ Francis Xavier Engineering College (CGPA: 7.81)\n• High School (2021 – 2023): Higher Secondary Certificate (HSC) in Maths & Computer Science @ Time Matric Higher Secondary School (Score: 83.17%, Awarded Best Student)"
      },
      {
        keywords: ["skills", "tech stack", "technologies", "languages", "tools", "mern"],
        answer: "Technical Arsenal:\n• Frontend: React.js, TypeScript, Tailwind CSS, HTML5/CSS3, PWA engineering\n• Backend: Java, Spring Boot, Python, FastAPI, Node.js, Express.js\n• Databases: PostgreSQL, MongoDB, MySQL, Supabase\n• AI & ML: LLMs, RAG pipelines, OpenCV Biometrics, Streamlit heuristic scanners\n• Cloud & Tools: AWS, Docker, Git, Playwright test automation"
      },
      {
        keywords: [
          "portfolio link",
          "website link",
          "official link",
          "all links",
          "portfolio",
          "website",
          "sources",
          "source",
          "links",
          "link",
          "urls",
          "url"
        ],
        answer:
          "Official Links & Sources for Mohamed Mydeen:\n\n• Portfolio: [mohamedmydeen.dev](https://mohamedmydeen.dev/)\n• Dev Blog: [blog.mohamedmydeen.dev](https://blog.mohamedmydeen.dev/)\n• Biography: [blog.mohamedmydeen.dev/about](https://blog.mohamedmydeen.dev/about)\n• GitHub: [github.com/mohamed-mydeen](https://github.com/mohamed-mydeen)\n• LinkedIn: [linkedin.com/in/mohamed-mydeen4262](https://linkedin.com/in/mohamed-mydeen4262)\n• about.me: [about.me/mohamedmydeen](https://about.me/mohamedmydeen)\n• Instagram: [instagram.com/mohamed_ukasha](https://instagram.com/mohamed_ukasha)\n          • Resume: [Download Resume (PDF)](/mydeenresumes.pdf)\n• Email: [mohamedmydeen.sd@gmail.com](mailto:mohamedmydeen.sd@gmail.com)"
      },
      {
        keywords: ["source code", "project links", "project link", "github repo", "repos", "repo", "mydeen ai", "safecheck", "feast at night", "pbuh", "peace be upon him"],
        answer:
          "Live Demos & Verified Repositories:\n\n• Mydeen AI — [Live App](https://mydeenai.vercel.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/mydeen)\n• Feast At Night — [Live PWA](https://mpmhub.vercel.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/Food-order-app)\n• SafeCheck ML — [Live Demo](https://seasonal-deceptive-website-detector.streamlit.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector)\n• Peace Be Upon Him (PBUH) — [Live Web App](https://pbuh.vercel.app/)\n• Business Card Extractor — [GitHub Repo](https://github.com/M-Mohamed-Mydeen-Shahabudeen/Intelligent-Business-Card-Data-Extractor-and-Manager)\n• Face Authentication — [GitHub Repo](https://github.com/M-Mohamed-Mydeen-Shahabudeen/Real-time-Face-Detection-and-Authentication-System-Using-OpenCV-)\n• Music Player (DSA) — [GitHub Repo](https://github.com/M-Mohamed-Mydeen-Shahabudeen/Music-Player-Using-Double-Linked-List)\n\nFor private or unlisted repositories, please reach out via [mohamedmydeen.sd@gmail.com](mailto:mohamedmydeen.sd@gmail.com)."
      },
      {
        keywords: ["projects", "what projects", "apps", "work", "portfolio projects"],
        answer:
          "Key Applications Built by Mohamed:\n\n1. Mydeen AI — [Live App](https://mydeenai.vercel.app/) | [Source](https://github.com/mohamed-mydeen/mydeen)\n2. SafeCheck ML — [Live Demo](https://seasonal-deceptive-website-detector.streamlit.app/) | [Source](https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector)\n3. Feast At Night — [Live PWA](https://mpmhub.vercel.app/) | [Source](https://github.com/mohamed-mydeen/Food-order-app)\n4. Peace Be Upon Him (PBUH) — [Live App](https://pbuh.vercel.app/)\n5. Business Card OCR & Face Authentication — [OCR Repo](https://github.com/M-Mohamed-Mydeen-Shahabudeen/Intelligent-Business-Card-Data-Extractor-and-Manager) | [OpenCV Repo](https://github.com/M-Mohamed-Mydeen-Shahabudeen/Real-time-Face-Detection-and-Authentication-System-Using-OpenCV-)"
      },
      {
        keywords: ["blog", "article", "articles", "writing", "news", "mydeenblog"],
        answer: "Mohamed publishes engineering journals and tutorials on AI, full-stack systems, and modern web architecture:\n\n• [Mydeen Dev Blog](https://blog.mohamedmydeen.dev/)\n• [About Mohamed Mydeen](https://blog.mohamedmydeen.dev/about)"
      },
      {
        keywords: ["philosophy", "quote", "values", "faith", "motto"],
        answer: "'Your circumstances do not define your future. Your faith, mindset, discipline, and determination do.'\n\n'And that there is not for man except that [good] for which he strives.' — Qur'an 53:39"
      },
      {
        keywords: ["resume", "cv", "biodata", "download resume"],
        answer: "You can download Mohamed's verified technical resume directly here:\n\n        📄 [Download Mohamed's Resume (PDF)](/mydeenresumes.pdf)"
      },
      {
        keywords: ["contact", "email", "phone", "whatsapp", "hire", "reach", "instagram", "linkedin", "github", "socials", "social", "about.me"],
        answer:
          "Get in touch directly with Mohamed:\n\n• Email: [mohamedmydeen.sd@gmail.com](mailto:mohamedmydeen.sd@gmail.com)\n• LinkedIn: [linkedin.com/in/mohamed-mydeen4262](https://linkedin.com/in/mohamed-mydeen4262)\n• GitHub: [github.com/mohamed-mydeen](https://github.com/mohamed-mydeen)\n• Instagram: [Mohamed Mydeen on Instagram](https://instagram.com/mohamed_ukasha)\n• about.me: [about.me/mohamedmydeen](https://about.me/mohamedmydeen)"
      },
      {
        keywords: ["internship", "experience", "intern", "company"],
        answer: "Professional Experience:\n1. Software Developer Intern @ Skill Software Inc (Remote USA): Migrated Selenium suites to Playwright in Python; automated AWS deployment workflows.\n2. Full Stack Developer Intern @ Asta Systech Pvt. Ltd: Architected Java Spring Boot REST APIs with React.js & MySQL.\n3. Internships @ Gateway Software Solutions & IPCS Global."
      },
      {
        keywords: ["certifications", "certificates", "credentials"],
        answer: "Verified Credentials:\n• IIT Kharagpur (NPTEL) – Internet of Things (80% Elite Score)\n• LinkedIn Learning – Java Essentials & Git Essential Training\n• Cisco Networking Academy – Python Programming\n• Udemy – Web Development & C Systems Programming"
      },
      {
        keywords: ["where are you from", "hometown", "native", "melapalayam", "tirunelveli"],
        answer: "Mohamed is from Melapalayam, Tirunelveli, Tamil Nadu, India — the hometown where his childhood memories, friendships, and early resilience were nurtured."
      }
    ],
    []
  );

  const getBotReply = useCallback((text: string): string => {
    const query = text.toLowerCase().trim();

    const sortedFaqs = [...faqs].sort((a, b) => {
      const maxA = Math.max(...a.keywords.map(k => k.length));
      const maxB = Math.max(...b.keywords.map(k => k.length));
      return maxB - maxA;
    });

    for (const faq of sortedFaqs) {
      for (const key of faq.keywords) {
        if (query.includes(key)) return faq.answer;
      }
    }

    const fallbacks = [
      "That's a thoughtful question! I know all about Mohamed's childhood turning point, role models (Prophet Muhammad ﷺ & Sundar Pichai), future visions, tech stack, and projects. Ask me about any of these!",
      "I'm here to share Mohamed's story and technical milestones! Would you like to know about his Best Student recognition, college education, or future aspirations?",
      "Feel free to ask about Mohamed's projects like Mydeen AI, SafeCheck ML, Feast At Night, or his technical writing on [blog.mohamedmydeen.dev](https://blog.mohamedmydeen.dev/)!"
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }, [faqs]);

  // Auto scroll to bottom
  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(timer);
  }, [messages, loading]);

  const handleSend = useCallback((text: string): void => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages(prev => [...prev, { sender: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: "bot", text: getBotReply(trimmed) }]);
      setLoading(false);
    }, 550);
  }, [loading, getBotReply]);

  const clearChat = useCallback((): void => {
    setMessages([
      {
        sender: "bot",
        text: "Hi! I'm Mydeen FAQs 👋 Feel free to ask anything about Mohamed's projects, background, role models, or choose a topic below."
      }
    ]);
    setInput("");
  }, []);

  return (
    <>
      {/* ─── FLOATING LAUNCHER BUTTON ─────────────────────────────────────────── */}
      <button
        onClick={() => setOpen(true)}
        className={`group fixed bottom-6 right-6 z-50 flex items-center p-1.5 rounded-full border-2 transition-all duration-300 select-none cursor-pointer ${
          isDark
            ? "bg-[#1A1A1A] border-white/80 text-[#f2efe9] shadow-[3px_3px_0_rgba(255,255,255,0.28)] hover:shadow-[4px_4px_0_rgba(255,255,255,0.35)] hover:-translate-x-0.5 hover:-translate-y-0.5"
            : "bg-[#F2EFE9] border-[#181818] text-[#181818] shadow-[3px_3px_0_#181818] hover:shadow-[4px_4px_0_#181818] hover:-translate-x-0.5 hover:-translate-y-0.5"
        } ${
          open
            ? "opacity-0 scale-75 pointer-events-none translate-y-4"
            : "opacity-100 scale-100 pointer-events-auto translate-y-0 active:translate-x-0.5 active:translate-y-0.5"
        }`}
        aria-label="Open Mydeen FAQs Assistant"
      >
        <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border-2 border-[#181818] dark:border-white/80">
          <img
            src="/my%20photo.png"
            alt="Mohamed Mydeen"
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#F2EFE9] dark:border-[#1A1A1A]" />
        </div>

        <div className="hidden sm:flex flex-col items-start text-left max-w-0 overflow-hidden opacity-0 whitespace-nowrap transition-all duration-300 ease-out group-hover:max-w-[160px] group-hover:opacity-100 group-hover:pl-2.5 group-hover:pr-2">
          <div className="flex items-center gap-1 text-xs font-['Space_Grotesk'] font-bold">
            <Sparkles size={11} className="text-[#E06300] shrink-0" />
            <span>Mydeen FAQs</span>
          </div>
          <span className="text-[10px] font-mono opacity-70">Ask Anything</span>
        </div>
      </button>

      {/* ─── NEO-BRUTALIST CHAT WINDOW ────────────────────────────────────────── */}
      <div
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-32px)] sm:w-[380px] h-[520px] sm:h-[560px] rounded-xl border-2 overflow-hidden z-[100] flex flex-col transition-all duration-300 select-none font-sans ${
          isDark
            ? "bg-[#141414] border-white/80 text-[#f2efe9] shadow-[5px_5px_0_rgba(255,255,255,0.24)]"
            : "bg-[#EAE6DF] border-[#181818] text-[#181818] shadow-[5px_5px_0_#181818]"
        } ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-8 pointer-events-none"
        }`}
      >
        {/* Header Bar */}
        <div
          className={`h-14 px-4 flex items-center justify-between border-b-2 shrink-0 ${
            isDark ? "bg-[#1C1C1C] border-white/20" : "bg-[#F2EFE9] border-[#181818]"
          }`}
        >
          {/* Avatar & Title */}
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[#181818] dark:border-white/80 shrink-0">
              <img
                src="/my%20photo.png"
                alt="Mydeen FAQs Logo"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#F2EFE9] dark:border-[#1C1C1C]" />
            </div>

            <div className="text-left leading-tight">
              <h3 className="text-sm font-['Space_Grotesk'] font-bold text-[#181818] dark:text-[#f2efe9]">
                Mydeen FAQs
              </h3>
              <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Online &bull; Full Stack &amp; AI</span>
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 text-[#181818]/75 dark:text-white/75">
            <button
              onClick={clearChat}
              className="p-1.5 rounded-lg border border-transparent hover:border-[#181818] dark:hover:border-white/50 hover:bg-[#E06300] hover:text-white transition-colors cursor-pointer"
              title="Clear Conversation"
            >
              <Trash2 size={15} />
            </button>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg border border-transparent hover:border-[#181818] dark:hover:border-white/50 hover:bg-[#E06300] hover:text-white transition-colors cursor-pointer"
              title="Close"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Messages Body */}
        <div
          data-lenis-prevent="true"
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-3 scrollbar-thin"
        >
          {messages.map((msg, idx) => (
            <MessageItem key={idx} msg={msg} isDark={isDark} />
          ))}
          {loading && <LoadingIndicator isDark={isDark} />}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Action FAQ Chips (Horizontal Scrollable) */}
        {messages.length < 5 && !loading && (
          <QuickActions isDark={isDark} onActionClick={handleSend} />
        )}

        {/* Clean Input Bar */}
        <div
          className={`p-3 border-t-2 shrink-0 ${
            isDark ? "bg-[#1C1C1C] border-white/20" : "bg-[#F2EFE9] border-[#181818]"
          }`}
        >
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 transition-all ${
              isDark
                ? "bg-[#121212] border-white/30 focus-within:border-[#E06300]"
                : "bg-white border-[#181818] focus-within:border-[#E06300]"
            }`}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
              placeholder="Ask a question..."
              className="flex-1 outline-none text-xs sm:text-[13px] bg-transparent text-[#181818] dark:text-[#f2efe9] placeholder:text-[#181818]/45 dark:placeholder:text-white/40 font-normal"
            />
            <button
              onClick={() => handleSend(input)}
              disabled={!input.trim() || loading}
              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
                !input.trim() || loading
                  ? "opacity-35 cursor-not-allowed border-transparent bg-black/10 dark:bg-white/10 text-black/50 dark:text-white/50"
                  : "bg-[#E06300] border-[#181818] dark:border-white/80 text-white shadow-[2px_2px_0_#181818] dark:shadow-[2px_2px_0_rgba(255,255,255,0.25)] hover:bg-[#c95800] active:translate-x-0.5 active:translate-y-0.5"
              }`}
              title="Send Message"
            >
              <Send size={12} className="ml-0.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
