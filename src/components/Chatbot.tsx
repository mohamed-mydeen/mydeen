import React, { useMemo, useState, useEffect, useRef, useCallback, useContext } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  IosCloseIcon,
  IosExpandIcon,
  IosMenuIcon,
  IosNewChatIcon,
  IosRestoreIcon,
  IosTrashIcon,
} from "./IosChatIcons";
import { ThemeContext } from "../context/ThemeContext";
import { matchEnhancedFaq } from "../data/enhancedFaq";
import { sendPortfolioChatRequest, type ChatTurn } from "../services/portfolioChatApi";
import { ChatMessageBubble, type ChatBubbleMessage } from "./ChatMessageBubble";
import { ChatComposer } from "./ChatComposer";
import { ConversationalContactFlow } from "./ConversationalContactFlow";
import { detectContactIntent } from "../services/contactApi";
import { detectPortfolioAction, type PortfolioActionCard } from "../services/portfolioActions";

type Message = ChatBubbleMessage;

type FAQ = {
  keywords: string[];
  answer: string;
};

const SUGGESTED_PROMPTS = [
  { label: "ServeQR SaaS", query: "Tell me about ServeQR" },
  { label: "BRUTALinux", query: "What is BRUTALinux?" },
  { label: "Internships", query: "Where did Mohamed complete his internships?" },
  { label: "Skills & Stack", query: "What technologies does Mohamed know?" },
  { label: "Mydeen AI", query: "Explain Mydeen AI" },
  { label: "Contact Mohamed", query: "I want to contact Mohamed" },
];

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ── Subtle Thinking Indicator ──
const LoadingIndicator = React.memo(() => {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3 rounded-[20px] rounded-tl-sm bg-[#242424] w-fit">
      <span className="w-1.5 h-1.5 bg-[#A1A1A1] rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
      <span className="w-1.5 h-1.5 bg-[#A1A1A1] rounded-full animate-bounce" style={{ animationDelay: "0.18s" }} />
      <span className="w-1.5 h-1.5 bg-[#A1A1A1] rounded-full animate-bounce" style={{ animationDelay: "0.36s" }} />
      <span className="text-xs font-sans text-[#A1A1A1] ml-1.5">Thinking...</span>
    </div>
  );
});
LoadingIndicator.displayName = "LoadingIndicator";

// ── Main Chatbot Component ──
const Chatbot: React.FC = () => {
  const [open, setOpen] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [thinking, setThinking] = useState<boolean>(false);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isDark = theme === "dark";
  const reduced = useReducedMotion();

  const [messages, setMessages] = useState<Message[]>([]);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [contactFlowActive, setContactFlowActive] = useState<boolean>(false);
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  const [mobileViewport, setMobileViewport] = useState<{ height: number; offsetTop: number } | null>(
    null
  );
  const scrollHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef<number>(0);
  const userScrolledUpRef = useRef<boolean>(false);

  // Freeze background scrolling when chat is opened (iOS Safari safe scroll-lock)
  useEffect(() => {
    const lenis = (window as Window & { lenis?: { stop: () => void; start: () => void } }).lenis;
    if (!open) {
      return;
    }

    const scrollY = window.scrollY;
    const isMobile = window.innerWidth < 640;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    if (isMobile) {
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = "100%";
    }
    if (lenis) lenis.stop();

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      if (isMobile) {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        window.scrollTo(0, scrollY);
      }
      if (lenis) lenis.start();
    };
  }, [open]);

  // VisualViewport tracking for native mobile virtual keyboard resizing
  useEffect(() => {
    if (!open || typeof window === "undefined") {
      setMobileViewport(null);
      return;
    }
    const updateViewport = () => {
      if (window.innerWidth >= 640) {
        setMobileViewport(null);
        return;
      }
      const vv = window.visualViewport;
      if (vv) {
        setMobileViewport({ height: Math.round(vv.height), offsetTop: Math.round(vv.offsetTop) });
      } else {
        setMobileViewport({ height: window.innerHeight, offsetTop: 0 });
      }
    };

    updateViewport();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", updateViewport);
    vv?.addEventListener("scroll", updateViewport);
    window.addEventListener("resize", updateViewport);
    return () => {
      vv?.removeEventListener("resize", updateViewport);
      vv?.removeEventListener("scroll", updateViewport);
      window.removeEventListener("resize", updateViewport);
    };
  }, [open]);

  // Cleanup active request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Restore compact mode on Escape when expanded
  useEffect(() => {
    if (!open || !expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, expanded]);

  // Close floating nav menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  // Comprehensive Original FAQs (Tertiary fallback)
  const faqs: FAQ[] = useMemo(
    () => [
      {
        keywords: ["hi", "hello", "hey", "hii", "hlo", "hai", "vanakkam", "start"],
        answer:
          "Hello! Welcome to Mohamed's portfolio! How can I help you today? You can ask me about his engineering path, role models, future goals, or projects.",
      },
      {
        keywords: ["assalamu alaikum", "assalamualaikum", "salam", "salaam"],
        answer:
          "Wa alaikum assalam wa rahmatullahi wa barakatuh. Welcome to Mydeen's portfolio! Feel free to ask anything.",
      },
      {
        keywords: ["who are you", "about me", "about you", "introduce", "biography", "background", "profile", "summary"],
        answer:
          "Mohamed Mydeen Shahabudeen M (Mohamed Mydeen) is a Full Stack Developer & Aspiring AI Engineer currently pursuing a B.Tech in Computer Science & Business Systems at Francis Xavier Engineering College (expected graduation: 2027). He specializes in React, TypeScript, Python, FastAPI, Spring Boot, and AI architectures.",
      },
      {
        keywords: ["turning point", "childhood", "7th standard", "struggle", "teacher", "story", "transformation", "early life"],
        answer:
          "The Turning Point:\nDuring early school years, studies were a challenge for Mohamed. Everything changed in 7th standard when a caring teacher gave him personal encouragement and direction.\n\nHer guidance ignited his self-belief: by the very next exam, he went from failing to 2nd rank, and soon became a consistent top student!\n\nCore lesson: 'Your circumstances do not define your future. Your faith, mindset, discipline, and determination do.'",
      },
      {
        keywords: ["role model", "role models", "inspiration", "who inspires you", "hero", "idols"],
        answer:
          "Mohamed's Role Models:\n\n1. Life Role Model: Prophet Muhammad (peace be upon him)\nUltimate guide for character, morality, social justice, and leadership.\n\n2. Career Role Model: Sundar Pichai (CEO of Google)\nHumble origins, product leadership, and global impact on the software landscape inspire Mohamed's engineering path.",
      },
      {
        keywords: ["future vision", "future visions", "future", "aim", "goals", "dream", "career goal", "ambition", "politics", "business"],
        answer:
          "Mohamed's Future Visions & Aspirations:\n\n1. Technology & Business: Build and lead dynamic IT software enterprises and premium restaurant networks (e.g. Feast At Night).\n2. Public Service: Aspire to be an honest, dedicated politician and public servant working directly on the ground to bring positive social welfare to the people.\n3. Eternal Equation: 'To achieve meaningful success in this temporary world, while ensuring ultimate success in the hereafter (Aakhirah).'",
      },
      {
        keywords: ["best student", "award", "recognition", "honors", "school award", "best student of the year"],
        answer:
          "Best Student of the Year (2022–2023):\nMohamed was recognized as Best Student of the Year at Time Matric Higher Secondary School. This prestigious honor was awarded through teacher nominations and school-wide voting for consistent character, discipline, responsibility, respectful conduct, and academic excellence.",
      },
      {
        keywords: ["education", "college", "degree", "btech", "university", "cgpa", "school"],
        answer:
          "Academic Background:\n\n• College (2023 – 2027): B.Tech in Computer Science & Business Systems @ Francis Xavier Engineering College (CGPA: 7.81)\n• High School (2021 – 2023): Higher Secondary Certificate (HSC) in Maths & Computer Science @ Time Matric Higher Secondary School (Score: 83.2%, Awarded Best Student)",
      },
      {
        keywords: ["skills", "tech stack", "technologies", "languages", "tools", "mern"],
        answer:
          "Technical Arsenal:\n• Frontend: React.js, TypeScript, Tailwind CSS, HTML5/CSS3, PWA engineering\n• Backend: Java, Spring Boot, Python, FastAPI, Node.js, Express.js\n• Databases: PostgreSQL, MongoDB, MySQL, Supabase\n• AI & ML: LLMs, RAG pipelines, OpenCV Biometrics, Streamlit heuristic scanners\n• Cloud & Tools: AWS, Docker, Git, Playwright test automation",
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
          "url",
        ],
        answer:
          "Official Links & Sources for Mohamed Mydeen:\n\n• Portfolio: [mohamedmydeen.dev](https://mohamedmydeen.dev/)\n• Dev Blog: [blog.mohamedmydeen.dev](https://blog.mohamedmydeen.dev/)\n• Biography: [blog.mohamedmydeen.dev/about](https://blog.mohamedmydeen.dev/about)\n• GitHub: [github.com/mohamed-mydeen](https://github.com/mohamed-mydeen)\n• LinkedIn: [linkedin.com/in/mohamed-mydeen4262](https://linkedin.com/in/mohamed-mydeen4262)\n• about.me: [about.me/mohamedmydeen](https://about.me/mohamedmydeen)\n• Resume: [Download Resume (PDF)](/mohamedmydeensd.pdf)\n• Email: [mohamedmydeen.sd@gmail.com](mailto:mohamedmydeen.sd@gmail.com)",
      },
      {
        keywords: ["source code", "project links", "project link", "github repo", "repos", "repo", "mydeen ai", "safecheck", "feast at night", "pbuh", "peace be upon him"],
        answer:
          "Live Demos & Verified Repositories:\n\n• Mydeen AI — [Live App](https://mydeenai.vercel.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/mydeen)\n• Feast At Night — [Live PWA](https://mpmhub.vercel.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/Food-order-app)\n• SafeCheck ML — [Live Demo](https://seasonal-deceptive-website-detector.streamlit.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector)\n• BRUTALinux — [GitHub Repo](https://github.com/mohamed-mydeen/BrutalLinux)\n• MetricBox — [Live App](https://metricsbox.vercel.app/)",
      },
      {
        keywords: ["projects", "what projects", "apps", "work", "portfolio projects"],
        answer:
          "Key Applications Built by Mohamed:\n\n1. ServeQR — Multi-Tenant Restaurant Management SaaS\n2. Mydeen AI — [Live App](https://mydeenai.vercel.app/) | [Source](https://github.com/mohamed-mydeen/mydeen)\n3. BRUTALinux (v1.0.1) — [Source](https://github.com/mohamed-mydeen/BrutalLinux)\n4. MetricBox — [Live App](https://metricsbox.vercel.app/)\n5. SafeCheck ML — [Source](https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector)\n6. Feast At Night — [Source](https://github.com/mohamed-mydeen/FeastAtNight)",
      },
      {
        keywords: ["blog", "article", "articles", "writing", "news", "mydeenblog"],
        answer:
          "Mohamed publishes engineering journals and tutorials on AI, full-stack systems, and modern web architecture:\n\n• [Mydeen Dev Blog](https://blog.mohamedmydeen.dev/)\n• [About Mohamed Mydeen](https://blog.mohamedmydeen.dev/about)",
      },
      {
        keywords: ["philosophy", "quote", "values", "faith", "motto"],
        answer:
          "'Your circumstances do not define your future. Your faith, mindset, discipline, and determination do.'\n\n'And that there is not for man except that [good] for which he strives.' — Qur'an 53:39",
      },
      {
        keywords: ["resume", "cv", "biodata", "download resume"],
        answer:
          "You can download Mohamed's verified technical resume directly here:\n\n[Download Mohamed's Resume (PDF)](/mohamedmydeensd.pdf)",
      },
      {
        keywords: ["contact", "email", "phone", "whatsapp", "hire", "reach", "instagram", "linkedin", "github", "socials", "social", "about.me"],
        answer:
          "Get in touch directly with Mohamed:\n\n• Email: [mohamedmydeen.sd@gmail.com](mailto:mohamedmydeen.sd@gmail.com)\n• LinkedIn: [linkedin.com/in/mohamed-mydeen4262](https://linkedin.com/in/mohamed-mydeen4262)\n• GitHub: [github.com/mohamed-mydeen](https://github.com/mohamed-mydeen)\n• about.me: [about.me/mohamedmydeen](https://about.me/mohamedmydeen)",
      },
      {
        keywords: ["internship", "experience", "intern", "company"],
        answer:
          "Professional Experience:\n1. Software Developer Intern @ Skill Software Inc (Remote USA, Jan 2026 – Apr 2026): Migrated Selenium suites to Playwright in Python; configured AWS infrastructure.\n2. Full Stack Developer Intern @ Asta Systech Pvt. Ltd (Jul 2025 – Oct 2025): Built CRUD apps with Java Spring Boot, React.js & SQL.",
      },
      {
        keywords: ["certifications", "certificates", "credentials"],
        answer:
          "Verified Credentials:\n• IIT Kharagpur (NPTEL) – Internet of Things (80%)\n• LinkedIn Learning – Java Essentials & Git Essential Training\n• Cisco Networking Academy – Python Essentials 1\n• Udemy – Web Development & C Programming",
      },
      {
        keywords: ["where are you from", "hometown", "native", "melapalayam", "tirunelveli"],
        answer: "Mohamed is from Tirunelveli, Tamil Nadu, India.",
      },
    ],
    []
  );

  const getFallbackReply = useCallback(
    (text: string): string => {
      const enhanced = matchEnhancedFaq(text);
      if (enhanced) return enhanced;

      const query = text.toLowerCase().trim();
      const sortedFaqs = [...faqs].sort((a, b) => {
        const maxA = Math.max(...a.keywords.map((k) => k.length));
        const maxB = Math.max(...b.keywords.map((k) => k.length));
        return maxB - maxA;
      });
      for (const faq of sortedFaqs) {
        for (const key of faq.keywords) {
          if (query.includes(key)) return faq.answer;
        }
      }

      const defaults = [
        "That's a thoughtful question! I can help with Mohamed's skills, internships (Skill Software Inc & Asta Systech), or projects like ServeQR, BRUTALinux, MetricBox, and Mydeen AI.",
        "Feel free to ask about Mohamed's projects, tech stack, education, or technical blog on [blog.mohamedmydeen.dev](https://blog.mohamedmydeen.dev/)!",
      ];
      return defaults[Math.floor(Math.random() * defaults.length)];
    },
    [faqs]
  );

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledUpRef.current = distanceFromBottom > 60;

    setIsScrolling(true);
    if (scrollHideTimerRef.current) clearTimeout(scrollHideTimerRef.current);
    scrollHideTimerRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 900);
  }, []);

  useEffect(() => {
    if (userScrolledUpRef.current) return;
    const timer = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(timer);
  }, [messages, thinking]);

  const stopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
    setThinking(false);
    setMessages((prev) =>
      prev.map((m) => (m.streaming ? { ...m, streaming: false } : m))
    );
  }, []);

  const executePrompt = useCallback(
    async (trimmed: string, historyTurns: ChatTurn[], appendUserMessage: boolean) => {
      if (!trimmed || loading) return;

      const requestId = ++activeRequestIdRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;
      userScrolledUpRef.current = false;

      const botMsgId = makeId();

      if (appendUserMessage) {
        setMessages((prev) => [...prev, { id: makeId(), sender: "user", text: trimmed }]);
        setInput("");
      }
      setLoading(true);
      setThinking(true);

      let botBubbleCreated = false;

      const result = await sendPortfolioChatRequest(
        {
          message: trimmed,
          history: historyTurns,
          stream: true,
          signal: controller.signal,
        },
        {
          onDelta: (deltaText) => {
            if (activeRequestIdRef.current !== requestId) return;
            setThinking(false);
            if (!botBubbleCreated) {
              botBubbleCreated = true;
              setMessages((prev) => [
                ...prev,
                { id: botMsgId, sender: "bot", text: deltaText, streaming: true },
              ]);
            } else {
              setMessages((prev) =>
                prev.map((m) => (m.id === botMsgId ? { ...m, text: m.text + deltaText } : m))
              );
            }
          },
        }
      );

      if (activeRequestIdRef.current !== requestId) return;
      abortControllerRef.current = null;
      setLoading(false);
      setThinking(false);

      if (result.ok) {
        setOfflineMode(false);
        if (!botBubbleCreated) {
          setMessages((prev) => [
            ...prev,
            { id: botMsgId, sender: "bot", text: result.reply, streaming: false },
          ]);
        } else {
          setMessages((prev) =>
            prev.map((m) => (m.id === botMsgId ? { ...m, streaming: false } : m))
          );
        }
        return;
      }

      if (result.aborted) {
        if (botBubbleCreated) {
          setMessages((prev) =>
            prev.map((m) => (m.id === botMsgId ? { ...m, streaming: false } : m))
          );
        }
        return;
      }

      setOfflineMode(true);
      const fallbackText = getFallbackReply(trimmed);
      setMessages((prev) => {
        if (botBubbleCreated) {
          return prev.map((m) =>
            m.id === botMsgId
              ? { ...m, text: fallbackText, streaming: false, offlineFallback: true }
              : m
          );
        }
        return [
          ...prev,
          { id: botMsgId, sender: "bot", text: fallbackText, streaming: false, offlineFallback: true },
        ];
      });
    },
    [loading, getFallbackReply]
  );

  const executeActionCard = useCallback(
    (card: PortfolioActionCard, minimizeAfter = false) => {
      if (card.type === "CHANGE_THEME") {
        toggleTheme();
        return;
      }

      if (card.type === "START_CONTACT_WORKFLOW") {
        setContactFlowActive(true);
        return;
      }

      if (card.type === "DOWNLOAD_RESUME" && card.url) {
        const a = document.createElement("a");
        a.href = card.url;
        a.download = card.downloadFilename || "Mohamed_Mydeen_Resume.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
        return;
      }

      if (card.external && card.url) {
        window.open(card.url, "_blank", "noopener,noreferrer");
        return;
      }

      if (card.sectionId) {
        const scrollToTarget = () => {
          const lenis = (
            window as Window & {
              lenis?: { scrollTo: (target: string | HTMLElement) => void; start: () => void };
            }
          ).lenis;
          if (card.sectionId === "top") {
            if (lenis) {
              lenis.start();
              lenis.scrollTo(0 as unknown as HTMLElement);
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
            return;
          }
          const el = document.getElementById(card.sectionId!);
          if (el) {
            if (lenis) {
              lenis.start();
              lenis.scrollTo(el);
            } else {
              el.scrollIntoView({ behavior: "smooth" });
            }
          }
        };

        if (minimizeAfter) {
          setExpanded(false);
          setOpen(false);
          setTimeout(scrollToTarget, 80);
        } else {
          scrollToTarget();
        }
      }
    },
    [toggleTheme]
  );

  const handleSend = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      if (detectContactIntent(trimmed)) {
        setMessages((prev) => [...prev, { id: makeId(), sender: "user", text: trimmed }]);
        setInput("");
        setContactFlowActive(true);
        return;
      }

      const detectedAction = detectPortfolioAction(trimmed);
      if (detectedAction) {
        setMessages((prev) => [
          ...prev,
          { id: makeId(), sender: "user", text: trimmed },
          {
            id: makeId(),
            sender: "bot",
            text: detectedAction.reply,
            actions: [detectedAction.card],
          },
        ]);
        setInput("");
        if (detectedAction.executeImmediately) {
          executeActionCard(detectedAction.card, detectedAction.minimizeOnExecute);
        }
        return;
      }

      const historyTurns: ChatTurn[] = messages
        .filter((m) => !m.streaming)
        .slice(-4)
        .map((m) => ({
          role: m.sender === "user" ? "user" : "assistant",
          content: m.text,
        }));
      void executePrompt(trimmed, historyTurns, true);
    },
    [loading, messages, executePrompt, executeActionCard]
  );

  const handleRegenerate = useCallback(() => {
    if (loading) return;
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.sender === "user");
    if (lastUserIdx === -1) return;
    const actualUserIdx = messages.length - 1 - lastUserIdx;
    const userPrompt = messages[actualUserIdx].text;
    const priorHistory: ChatTurn[] = messages
      .slice(0, actualUserIdx)
      .filter((m) => !m.streaming)
      .slice(-4)
      .map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      }));
    setMessages((prev) => prev.slice(0, actualUserIdx + 1));
    void executePrompt(userPrompt, priorHistory, false);
  }, [loading, messages, executePrompt]);

  const clearChat = useCallback((): void => {
    abortControllerRef.current?.abort();
    activeRequestIdRef.current += 1;
    setLoading(false);
    setThinking(false);
    setOfflineMode(false);
    setContactFlowActive(false);
    setMessages([]);
    setInput("");
  }, []);

  const lastBotIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].sender === "bot") return i;
    }
    return -1;
  }, [messages]);

  return (
    <>
      {/* ─── FLOATING LAUNCHER BUTTON (Preserves Portfolio Neo-Brutalist Style) ─── */}
      <button
        type="button"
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
        aria-label="Open Mohamed AI Assistant"
      >
        <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border-2 border-[#181818] dark:border-white/80">
          <img
            src="/my-photo.jpg"
            alt="Mohamed Mydeen"
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#F2EFE9] dark:border-[#1A1A1A]" />
        </div>

        <div className="hidden sm:flex flex-col items-start text-left max-w-0 overflow-hidden opacity-0 whitespace-nowrap transition-all duration-300 ease-out group-hover:max-w-[160px] group-hover:opacity-100 group-hover:pl-2.5 group-hover:pr-2">
          <div className="text-xs font-['Space_Grotesk'] font-bold">
            <span>Ask Mydeen AI</span>
          </div>
          <span className="text-[10px] font-mono opacity-70">Portfolio Assistant</span>
        </div>
      </button>

      {/* ─── PORTALED CHAT WORKSPACE (PREVENTS CLIPPING & TRANSFORM CONFLICTS) ─ */}
      {typeof document !== "undefined" &&
        createPortal(
          <div
            style={
              open && mobileViewport
                ? {
                    top: `${mobileViewport.offsetTop}px`,
                    height: `${mobileViewport.height}px`,
                    maxHeight: `${mobileViewport.height}px`,
                  }
                : undefined
            }
            className={
              expanded && open
                ? "fixed inset-0 z-[100] flex items-center justify-center sm:p-6 pointer-events-auto"
                : open
                ? "fixed inset-x-0 top-0 z-[100] sm:inset-auto sm:bottom-4 sm:right-4 pointer-events-auto"
                : "fixed z-[100] inset-0 sm:inset-auto sm:bottom-4 sm:right-4 pointer-events-none"
            }
          >
            {/* Frosted Glass Backdrop (Expanded Desktop Mode) */}
            <AnimatePresence>
              {open && expanded && (
                <motion.div
                  initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setExpanded(false)}
                  aria-hidden="true"
                  className="hidden sm:block fixed inset-0 bg-black/35 backdrop-blur-md"
                />
              )}
            </AnimatePresence>

            {/* Chat Window */}
            <motion.div
              initial={false}
              animate={{
                opacity: open ? 1 : 0,
                scale: open ? 1 : 0.96,
              }}
              transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-label="Mohamed Mydeen AI Assistant"
              className={`relative z-10 flex flex-col select-none font-sans overflow-hidden ${
                expanded
                  ? "w-full h-full sm:w-[min(880px,calc(100vw-48px))] sm:h-[min(760px,calc(100dvh-64px))] sm:max-h-[calc(100dvh-64px)] sm:rounded-[24px]"
                  : "w-full h-full sm:w-[400px] sm:h-[min(584px,calc(100dvh-2rem))] sm:max-h-[calc(100dvh-2rem)] sm:rounded-[24px]"
              } pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:pt-0 sm:pb-0 border-0 sm:border sm:border-white/10 bg-[#191919] text-[#F5F5F5] sm:shadow-[0_24px_64px_rgba(0,0,0,0.45)]`}
            >
        {/* ─── iOS-INSPIRED FLOATING NAVIGATION BAR ─────────────────────────── */}
        <div className="relative h-[72px] px-5 sticky top-0 z-20 shrink-0 flex items-center justify-between">
          {/* Left Circular Frosted Glass Menu Button */}
          <div ref={menuRef} className="relative">
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.92 }}
              transition={{ type: "spring", stiffness: 450, damping: 28 }}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open chat menu"
              aria-expanded={menuOpen}
              className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-xl border border-white/10 bg-[#252525]/90 text-[#F5F5F5] shadow-[0_4px_14px_rgba(0,0,0,0.35)] hover:bg-[#2E2E2E] transition-colors cursor-pointer"
            >
              <IosMenuIcon size={20} />
            </motion.button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  role="menu"
                  className="absolute left-0 top-13 w-60 rounded-[20px] border border-white/10 bg-[#252525]/92 text-[#F5F5F5] backdrop-blur-2xl divide-y divide-white/8 overflow-hidden z-30 shadow-[0_16px_40px_rgba(0,0,0,0.48)]"
                >
                  <motion.button
                    type="button"
                    role="menuitem"
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      setExpanded((prev) => !prev);
                      setMenuOpen(false);
                    }}
                    className="hidden sm:flex w-full items-center justify-between px-4 py-3 text-[14px] font-normal hover:bg-white/8 active:bg-white/12 transition-colors cursor-pointer"
                  >
                    <span>{expanded ? "Restore compact view" : "Expand workspace"}</span>
                    {expanded ? (
                      <IosRestoreIcon size={20} className="text-[#A1A1A1]" />
                    ) : (
                      <IosExpandIcon size={20} className="text-[#A1A1A1]" />
                    )}
                  </motion.button>
                  <motion.button
                    type="button"
                    role="menuitem"
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      clearChat();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-normal hover:bg-white/8 active:bg-white/12 transition-colors cursor-pointer"
                  >
                    <span>New conversation</span>
                    <IosNewChatIcon size={20} className="text-[#A1A1A1]" />
                  </motion.button>
                  <motion.button
                    type="button"
                    role="menuitem"
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      clearChat();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-normal text-[#FF453A] hover:bg-white/8 active:bg-white/12 transition-colors cursor-pointer"
                  >
                    <span>Clear conversation</span>
                    <IosTrashIcon size={20} className="text-[#FF453A]" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Precisely Centered Title & Subtle Online Status */}
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 flex flex-col items-center text-center">
            <h3 className="text-[18px] font-semibold tracking-tight font-sans text-[#F5F5F5] leading-tight">
              Mydeen AI
            </h3>
            <p className="text-[11px] font-sans text-[#A1A1A1] flex items-center gap-1.5 mt-0.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  offlineMode ? "bg-[#E9D18B]" : "bg-emerald-500"
                }`}
              />
              <span>{offlineMode ? "Offline FAQ" : "Online"}</span>
            </p>
          </div>

          {/* Right Circular Frosted Glass Close Button */}
          <motion.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 450, damping: 28 }}
            onClick={() => setOpen(false)}
            aria-label="Close chat"
            className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-xl border border-white/10 bg-[#252525]/90 text-[#F5F5F5] shadow-[0_4px_14px_rgba(0,0,0,0.35)] hover:bg-[#2E2E2E] transition-colors cursor-pointer"
          >
            <IosCloseIcon size={20} />
          </motion.button>
        </div>

        {/* Dedicated Scrollable Message Area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          data-lenis-prevent="true"
          className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 ios-chat-scroll ${
            isScrolling ? "is-scrolling" : ""
          } flex flex-col`}
        >
          <div
            className={`w-full flex-1 flex flex-col space-y-4 ${
              expanded ? "sm:max-w-[720px] sm:mx-auto" : ""
            }`}
          >
            {messages.length === 0 ? (
              /* Centered Welcome Screen */
              <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-4">
                <h4 className="text-[18px] font-sans font-semibold tracking-tight text-[#F5F5F5]">
                  How can I help you?
                </h4>
                <p className="text-[13px] text-[#A1A1A1] mt-1.5 max-w-[290px] leading-relaxed">
                  Ask about Mohamed&apos;s projects, internships, technical skills, or experience.
                </p>

                <div className="grid grid-cols-2 gap-2 w-full mt-6">
                  {SUGGESTED_PROMPTS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleSend(item.query)}
                      className="text-left px-3.5 py-2.5 rounded-2xl border border-white/10 bg-[#242424] hover:bg-[#2C2C2C] hover:border-white/20 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <span className="block font-sans font-semibold text-[#F5F5F5] truncate">
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-[#A1A1A1] truncate mt-0.5">
                        {item.query}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <ChatMessageBubble
                    key={msg.id}
                    msg={msg}
                    canRegenerate={idx === lastBotIndex && !loading}
                    onRegenerate={handleRegenerate}
                    onExecuteAction={(card) => executeActionCard(card, Boolean(card.sectionId))}
                  />
                ))}
                {thinking && <LoadingIndicator />}
                {contactFlowActive && (
                  <ConversationalContactFlow
                    onCancel={() => {
                      setContactFlowActive(false);
                      setMessages((prev) => [
                        ...prev,
                        {
                          id: makeId(),
                          sender: "bot",
                          text: "Contact form cancelled. Let me know if you have any other questions about Mohamed's portfolio!",
                        },
                      ]);
                    }}
                    onComplete={(summaryText) => {
                      setContactFlowActive(false);
                      setMessages((prev) => [
                        ...prev,
                        { id: makeId(), sender: "bot", text: summaryText },
                      ]);
                    }}
                  />
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </div>

        {/* Liquid Glass Composer with Contextual Autocomplete */}
        <div className={`w-full shrink-0 ${expanded ? "sm:max-w-[720px] sm:mx-auto" : ""}`}>
          <ChatComposer
            value={input}
            onChange={setInput}
            onSend={handleSend}
            onStop={stopGeneration}
            loading={loading}
            isDark={isDark}
            recentContext={messages.slice(-2).map((m) => m.text).join(" ")}
            autoFocusTrigger={open}
            onStartContact={() => {
              if (!contactFlowActive) {
                setMessages((prev) => [
                  ...prev,
                  { id: makeId(), sender: "user", text: "I want to contact Mohamed" },
                ]);
                setContactFlowActive(true);
              }
            }}
          />
          </div>
        </motion.div>
          </div>,
          document.body
        )}
    </>
  );
};

export default Chatbot;
