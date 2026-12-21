import React, { useMemo, useState, useEffect, useRef, useCallback, useContext } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import {
  IosArrowUpRightIcon,
  IosCloseIcon,
  IosExpandIcon,
  IosMenuIcon,
  IosNewChatIcon,
  IosRestoreIcon,
} from "./IosChatIcons";
import { PORTFOLIO_URL, STANDALONE_AI_URL } from "../utils/appMode";
import { ThemeContext } from "../context/ThemeContext";
import { GRADUATION_MONTH } from "../utils/graduation";
import { useGraduationStatus } from "../hooks/useGraduationStatus";
import { matchEnhancedFaq } from "../data/enhancedFaq";
import { sendPortfolioChatRequest, type ChatTurn } from "../services/portfolioChatApi";
import { ChatMessageBubble, type ChatBubbleMessage } from "./ChatMessageBubble";
import { ChatComposer } from "./ChatComposer";
import { ConversationalContactFlow } from "./ConversationalContactFlow";
import { detectContactIntent } from "../services/contactApi";
import { detectPortfolioAction, type PortfolioActionCard } from "../services/portfolioActions";
import { clarifyAiProductLinks, getAiProductReply } from "../../supabase/functions/_shared/aiProducts.ts";

type Message = ChatBubbleMessage;

type FAQ = {
  keywords: string[];
  answer: string;
};

const MYDEEN_BOT_LOTTIE_SRC = "/mydeen-bot.lottie";
const INTRO_SEEN_KEY = "mydeen-ai-intro-v2-seen";

const SUGGESTED_PROMPTS = [
  { label: "ServeQR SaaS", query: "Tell me about ServeQR" },
  { label: "BRUTALinux", query: "What is BRUTALinux?" },
  { label: "Internships", query: "Where did Mohamed complete his internships?" },
  { label: "Skills & Stack", query: "What technologies does Mohamed know?" },
  { label: "AI Projects", query: "How are Portfolio AI and Mydeen AI different?" },
  { label: "Contact Mohamed", query: "I want to contact Mohamed" },
];

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ── Subtle Thinking Indicator ──
const LoadingIndicator = React.memo(
  ({ reduced, lottieData }: { reduced: boolean; lottieData: ArrayBuffer | null }) => {
    return (
      <div className="flex items-center gap-2 px-3.5 py-2 rounded-[20px] rounded-tl-sm bg-[#242424] w-fit">
        <div className="w-6 h-6 shrink-0 flex items-center justify-center pointer-events-none">
          <DotLottieReact
            src={lottieData ? undefined : MYDEEN_BOT_LOTTIE_SRC}
            data={lottieData ?? undefined}
            loop={!reduced}
            autoplay={!reduced}
            className="w-full h-full"
          />
        </div>
        <span className="text-xs font-sans text-[#A1A1A1]">Thinking...</span>
      </div>
    );
  }
);
LoadingIndicator.displayName = "LoadingIndicator";

interface ChatbotProps {
  standalone?: boolean;
}

// ── Main Chatbot Component ──
const Chatbot: React.FC<ChatbotProps> = ({ standalone = false }) => {
  const graduated = useGraduationStatus();
  const [open, setOpen] = useState<boolean>(standalone);
  const [expanded, setExpanded] = useState<boolean>(false);
  const isOpen = standalone ? true : open;
  const isExpanded = standalone ? false : expanded;
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [thinking, setThinking] = useState<boolean>(false);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isDark = theme === "dark";
  const reduced = useReducedMotion();
  const [showIntro, setShowIntro] = useState(() => {
    if (!standalone || typeof window === "undefined") return false;
    if (new URLSearchParams(window.location.search).get("intro") === "1") return true;
    try { return window.localStorage.getItem(INTRO_SEEN_KEY) !== "1"; }
    catch { return true; }
  });

  const dismissIntro = useCallback(() => {
    try { window.localStorage.setItem(INTRO_SEEN_KEY, "1"); } catch { /* Storage may be unavailable. */ }
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(dismissIntro, 3000);
    return () => window.clearTimeout(timer);
  }, [showIntro, dismissIntro]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [contactFlowActive, setContactFlowActive] = useState<boolean>(false);
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  const [mobileViewport, setMobileViewport] = useState<{
    height: number;
    offsetTop: number;
    keyboardOpen: boolean;
  } | null>(null);
  const [lottieData, setLottieData] = useState<ArrayBuffer | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch(MYDEEN_BOT_LOTTIE_SRC)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (active && buf) setLottieData(buf);
      })
      .catch(() => {
        // Fallback to src prop if preload fails
      });
    return () => {
      active = false;
    };
  }, [isOpen]);
  const scrollHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef<number>(0);
  const userScrolledUpRef = useRef<boolean>(false);
  const baselineViewportHeightRef = useRef<number>(0);

  // Freeze background scrolling when chat is opened (iOS Safari safe scroll-lock)
  useEffect(() => {
    const lenis = (window as Window & { lenis?: { stop: () => void; start: () => void } }).lenis;
    if (!isOpen) {
      return;
    }

    const scrollY = window.scrollY;
    const isFullscreenViewport = window.innerWidth < 1024;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    if (isFullscreenViewport) {
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = "100%";
    }
    if (lenis) lenis.stop();

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      if (isFullscreenViewport) {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        window.scrollTo(0, scrollY);
      }
      if (lenis) lenis.start();
    };
  }, [isOpen]);

  // VisualViewport tracking for native mobile virtual keyboard resizing
  useEffect(() => {
    if (!isOpen || typeof window === "undefined") {
      setMobileViewport(null);
      baselineViewportHeightRef.current = 0;
      return;
    }

    let rafId: number | null = null;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    const applyViewport = () => {
      if (window.innerWidth >= 1024) {
        setMobileViewport(null);
        return;
      }
      const vv = window.visualViewport;
      const currentHeight = vv ? Math.round(vv.height) : window.innerHeight;
      const offsetTop = vv ? Math.round(vv.offsetTop) : 0;

      if (baselineViewportHeightRef.current === 0 || currentHeight > baselineViewportHeightRef.current) {
        baselineViewportHeightRef.current = currentHeight;
      }
      const baseline = Math.max(baselineViewportHeightRef.current, window.innerHeight);
      const keyboardOpen = currentHeight < baseline - 100;

      setMobileViewport({
        height: currentHeight,
        offsetTop,
        keyboardOpen,
      });
    };

    const scheduleViewportUpdate = () => {
      applyViewport();
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyViewport);
      if (settleTimer !== null) clearTimeout(settleTimer);
      settleTimer = setTimeout(applyViewport, 80);
    };

    scheduleViewportUpdate();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", scheduleViewportUpdate);
    vv?.addEventListener("scroll", scheduleViewportUpdate);
    window.addEventListener("resize", scheduleViewportUpdate);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (settleTimer !== null) clearTimeout(settleTimer);
      vv?.removeEventListener("resize", scheduleViewportUpdate);
      vv?.removeEventListener("scroll", scheduleViewportUpdate);
      window.removeEventListener("resize", scheduleViewportUpdate);
    };
  }, [isOpen]);

  // Cleanup active request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Restore compact mode on Escape when expanded
  useEffect(() => {
    if (!isOpen || !isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isExpanded]);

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
          "Hello! I'm **Mydeen AI**, Mohamed Mydeen's personal AI assistant. Feel free to ask about his projects, internships, technical skills, or how to get in touch with him.",
      },
      {
        keywords: ["assalamu alaikum", "assalamualaikum", "salam", "salaam"],
        answer:
          "Wa alaikum assalam! I'm **Mydeen AI**, Mohamed Mydeen's personal AI assistant. How can I help you explore his projects, experience, or skills today?",
      },
      {
        keywords: ["about mohamed", "who is mohamed", "biography", "background", "profile", "summary"],
        answer:
          `Mohamed Mydeen Shahabudeen M (Mohamed Mydeen) is a Full Stack Developer & Aspiring AI Engineer ${graduated ? "who completed" : "pursuing"} a B.Tech in Computer Science & Business Systems at Francis Xavier Engineering College (${graduated ? "graduated" : "expected graduation"}: ${GRADUATION_MONTH}). He specializes in React, TypeScript, Python, FastAPI, Spring Boot, and AI architectures.`,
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
        keywords: ["graduation", "graduated", "degree completion", "education", "college", "degree", "btech", "university", "cgpa", "school"],
        answer:
          `Academic Background:\n\n• College (2023 – Apr 2027, ${graduated ? "completed" : "expected"}): B.Tech in Computer Science & Business Systems @ Francis Xavier Engineering College (CGPA: 7.81)\n• High School (2021 – 2023): Higher Secondary Certificate (HSC) in Maths & Computer Science @ Time Matric Higher Secondary School (Score: 83.2%, Awarded Best Student)`,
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
          "Live Demos & Verified Repositories:\n\n- Portfolio AI Assistant — [Open assistant](https://ai.mohamedmydeen.dev/)\n- Mydeen AI Conversational Platform — [Separate project demo](https://mydeenai.vercel.app/)\n- Feast At Night — [Live PWA](https://mpmhub.vercel.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/Food-order-app)\n- SafeCheck ML — [Live Demo](https://seasonal-deceptive-website-detector.streamlit.app/) | [GitHub Repo](https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector)\n- BRUTALinux — [GitHub Repo](https://github.com/mohamed-mydeen/BrutalLinux)\n- MetricBox — [Live App](https://metricsbox.vercel.app/)",
      },
      {
        keywords: ["projects", "what projects", "apps", "work", "portfolio projects"],
        answer:
          "Key Applications Built by Mohamed:\n\n1. ServeQR — Multi-Tenant Restaurant Management SaaS\n2. Portfolio AI Assistant — [Open assistant](https://ai.mohamedmydeen.dev/)\n3. Mydeen AI Conversational Platform — [Separate project demo](https://mydeenai.vercel.app/)\n4. BRUTALinux (v1.0.1) — [Source](https://github.com/mohamed-mydeen/BrutalLinux)\n5. MetricBox — [Live App](https://metricsbox.vercel.app/)\n6. SafeCheck ML — [Source](https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector)\n7. Feast At Night — [Source](https://github.com/mohamed-mydeen/FeastAtNight)",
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
          "Professional Experience:\n1. Software Developer Intern @ Skill Software Inc (Remote USA, 2 months): Migrated Selenium suites to Playwright in Python; configured AWS infrastructure.\n2. Java Full Stack Intern @ Asta Systech Pvt. Ltd (Jul 2025 – Oct 2025): Built CRUD apps with Java Spring Boot, React.js & SQL.",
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
    [graduated]
  );

  const getFallbackReply = useCallback(
    (text: string): string => {
      const identity = getAiProductReply(text);
      if (identity) return identity;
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

      return "I'm temporarily unable to answer that question. Please try again, or visit [Mohamed's portfolio](https://mohamedmydeen.dev/) for verified information.";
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
    activeRequestIdRef.current += 1;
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

      const identityReply = getAiProductReply(trimmed);
      if (identityReply) {
        userScrolledUpRef.current = false;
        setMessages((prev) => [
          ...prev,
          ...(appendUserMessage ? [{ id: makeId(), sender: "user" as const, text: trimmed }] : []),
          { id: makeId(), sender: "bot", text: identityReply },
        ]);
        if (appendUserMessage) setInput("");
        return;
      }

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
        const reply = clarifyAiProductLinks(result.reply);
        if (!botBubbleCreated) {
          setMessages((prev) => [
            ...prev,
            { id: botMsgId, sender: "bot", text: reply, streaming: false },
          ]);
        } else {
          setMessages((prev) =>
            prev.map((m) => (m.id === botMsgId ? { ...m, text: reply, streaming: false } : m))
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
      const fallbackText = clarifyAiProductLinks(getFallbackReply(trimmed));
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
        if (standalone) {
          const targetUrl =
            card.sectionId === "top" ? PORTFOLIO_URL : `${PORTFOLIO_URL}/#${card.sectionId}`;
          window.open(targetUrl, "_blank", "noopener,noreferrer");
          return;
        }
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
    [toggleTheme, standalone]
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

      if (getAiProductReply(trimmed)) {
        void executePrompt(trimmed, [], true);
        return;
      }

      const detectedAction = detectPortfolioAction(trimmed);
      if (detectedAction) {
        const resolvedCard: PortfolioActionCard =
          standalone && detectedAction.card.sectionId
            ? {
                ...detectedAction.card,
                url:
                  detectedAction.card.sectionId === "top"
                    ? PORTFOLIO_URL
                    : `${PORTFOLIO_URL}/#${detectedAction.card.sectionId}`,
                external: true,
              }
            : detectedAction.card;
        const resolvedReply =
          standalone && detectedAction.card.sectionId
            ? `Click below to open **${detectedAction.card.title}** on Mohamed’s portfolio.`
            : detectedAction.reply;
        const shouldExecuteNow =
          standalone && detectedAction.card.sectionId ? false : detectedAction.executeImmediately;

        setMessages((prev) => [
          ...prev,
          { id: makeId(), sender: "user", text: trimmed },
          {
            id: makeId(),
            sender: "bot",
            text: resolvedReply,
            actions: [resolvedCard],
          },
        ]);
        setInput("");
        if (shouldExecuteNow) {
          executeActionCard(resolvedCard, detectedAction.minimizeOnExecute);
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
    [loading, messages, executePrompt, executeActionCard, standalone]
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
      {standalone && typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {showIntro && (
            <motion.div
              key="mydeen-intro"
              role="dialog"
              aria-modal="true"
              aria-label="Welcome to Mydeen AI"
              initial={false}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.28, ease: "easeOut" }}
              className="fixed inset-0 z-[110] isolate flex flex-col overflow-hidden bg-[#191919] text-[#F5F5F5]"
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(233,209,139,0.10),transparent_58%)]" />
              <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-6 pb-2 text-center">
                <motion.div
                  initial={reduced ? false : { opacity: 0, scale: 0.82, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: reduced ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex h-[clamp(128px,46vw,176px)] w-[clamp(128px,46vw,176px)] shrink-0 items-center justify-center mix-blend-screen"
                >
                  <motion.div aria-hidden="true" initial={reduced ? false : { scale: 0.86, opacity: 0 }} animate={{ scale: 1.16, opacity: 1 }} transition={{ duration: reduced ? 0 : 1.15, ease: "easeOut" }} className="absolute inset-0 rounded-full border border-[#E9D18B]/15" />
                  <img src="/mydeenai-original.png" alt="Mydeen AI logo" className="relative h-full w-full object-contain invert" draggable={false} />
                </motion.div>
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-8"
                >
                  <h1 className="font-['Space_Grotesk'] text-[clamp(30px,9vw,44px)] font-semibold leading-none tracking-[-0.045em]">Mydeen <span className="text-[#E9D18B]">AI</span></h1>
                  <p className="mx-auto mt-3 max-w-[260px] text-sm leading-relaxed text-[#B8B8B8]">Discover Mohamed&apos;s projects, skills and experience.</p>
                </motion.div>
              </div>
              <div className="relative mx-auto w-full max-w-[340px] shrink-0 px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
                <button type="button" onClick={dismissIntro} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#E9D18B] px-5 text-sm font-semibold text-[#191919] transition-colors hover:bg-[#F3E1AC] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9D18B]">
                  Skip intro <span aria-hidden="true">→</span>
                </button>
                <div aria-hidden="true" className="mx-auto mt-4 h-0.5 w-24 overflow-hidden rounded-full bg-white/15">
                  <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduced ? 0 : 3, ease: "linear" }} className="h-full origin-left rounded-full bg-[#E9D18B]" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>, document.body
      )}
      {/* ─── FLOATING LAUNCHER BUTTON (Preserves Portfolio Neo-Brutalist Style) ─── */}
      {!standalone && (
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
      )}

      {/* ─── PORTALED CHAT WORKSPACE (PREVENTS CLIPPING & TRANSFORM CONFLICTS) ─ */}
      {!showIntro && typeof document !== "undefined" &&
        createPortal(
          <div
            style={
              isOpen && mobileViewport
                ? {
                    top: `${mobileViewport.offsetTop}px`,
                    height: `${mobileViewport.height}px`,
                    maxHeight: `${mobileViewport.height}px`,
                  }
                : undefined
            }
            className={
              standalone
                ? "fixed inset-0 z-[100] flex flex-col pointer-events-auto bg-[#191919]"
                : isExpanded && isOpen
                ? "fixed inset-0 z-[100] flex items-center justify-center lg:p-6 pointer-events-auto"
                : isOpen
                ? "fixed inset-x-0 top-0 z-[100] lg:inset-auto lg:bottom-4 lg:right-4 pointer-events-auto"
                : "fixed z-[100] inset-0 lg:inset-auto lg:bottom-4 lg:right-4 pointer-events-none"
            }
          >
            {/* Opaque Mobile & Tablet Backing: never expose underlying portfolio during keyboard animations */}
            {isOpen && (
              <div
                aria-hidden="true"
                className="lg:hidden fixed inset-0 bg-[#191919] pointer-events-none"
              />
            )}
            {/* Frosted Glass Backdrop (Expanded Desktop Mode) */}
            <AnimatePresence>
              {!standalone && isOpen && isExpanded && (
                <motion.div
                  initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setExpanded(false)}
                  aria-hidden="true"
                  className="hidden lg:block fixed inset-0 bg-black/35 backdrop-blur-md"
                />
              )}
            </AnimatePresence>

            {/* Chat Window */}
            <motion.div
              initial={false}
              animate={{
                opacity: isOpen ? 1 : 0,
                scale: isOpen ? 1 : 0.96,
              }}
              transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-label="Mohamed Mydeen AI Assistant"
              className={`relative z-10 flex flex-col font-sans overflow-hidden ${
                standalone
                  ? "w-full h-full rounded-none border-0"
                  : isExpanded
                  ? "w-full h-full lg:w-[min(880px,calc(100vw-48px))] lg:h-[min(760px,calc(100dvh-64px))] lg:max-h-[calc(100dvh-64px)] lg:rounded-[24px] border-0 lg:border lg:border-white/10 lg:shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
                  : "w-full h-full lg:w-[400px] lg:h-[min(584px,calc(100dvh-2rem))] lg:max-h-[calc(100dvh-2rem)] lg:rounded-[24px] border-0 lg:border lg:border-white/10 lg:shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
              } pt-[env(safe-area-inset-top)] ${
                mobileViewport?.keyboardOpen ? "pb-0" : "pb-[env(safe-area-inset-bottom)]"
              } lg:pt-0 lg:pb-0 bg-[#191919] text-[#F5F5F5]`}
            >
        {/* ─── iOS-INSPIRED FLOATING NAVIGATION BAR ─────────────────────────── */}
        <div className="relative h-[72px] px-5 sticky top-0 z-20 shrink-0 flex items-center justify-between">
          {/* Left Circular Liquid Glass Menu Button */}
          <div ref={menuRef} className="relative">
            <motion.button
              type="button"
              whileHover={reduced ? undefined : { scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.92 }}
              transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.7 }}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open chat menu"
              aria-expanded={menuOpen}
              className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.14] text-[#F5F5F5] shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.22),inset_0_-1px_1px_rgba(0,0,0,0.18),0_2px_10px_rgba(0,0,0,0.22)] transition-colors cursor-pointer"
            >
              <IosMenuIcon size={20} />
            </motion.button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -4 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 480, damping: 32, mass: 0.8 }
                  }
                  role="menu"
                  className="origin-top-left absolute left-0 top-[calc(100%+8px)] w-56 max-w-[calc(100vw-40px)] rounded-[16px] border border-white/[0.08] bg-[#242424]/95 text-[#F5F5F5] backdrop-blur-xl divide-y divide-white/[0.06] overflow-hidden z-30 shadow-[0_12px_32px_rgba(0,0,0,0.38)]"
                >
                  {!standalone && (
                  <motion.button
                    type="button"
                    role="menuitem"
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      setExpanded((prev) => !prev);
                      setMenuOpen(false);
                    }}
                    className="hidden lg:flex w-full h-11 items-center justify-between gap-3 px-4 text-left text-[14px] font-medium hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
                  >
                    <span className="truncate">
                      {isExpanded ? "Restore workspace" : "Expand workspace"}
                    </span>
                    {isExpanded ? (
                      <IosRestoreIcon size={20} className="shrink-0 text-[#A1A1A1]" />
                    ) : (
                      <IosExpandIcon size={20} className="shrink-0 text-[#A1A1A1]" />
                    )}
                  </motion.button>
                  )}
                  <motion.button
                    type="button"
                    role="menuitem"
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      clearChat();
                      setMenuOpen(false);
                    }}
                    className="flex w-full h-11 items-center justify-between gap-3 px-4 text-left text-[14px] font-medium hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
                  >
                    <span className="truncate">New conversation</span>
                    <IosNewChatIcon size={20} className="shrink-0 text-[#A1A1A1]" />
                  </motion.button>
                  <motion.button
                    type="button"
                    role="menuitem"
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      window.open(
                        standalone ? PORTFOLIO_URL : STANDALONE_AI_URL,
                        "_blank",
                        "noopener,noreferrer"
                      );
                      setMenuOpen(false);
                    }}
                    className="flex w-full h-11 items-center justify-between gap-3 px-4 text-left text-[14px] font-medium hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
                  >
                    <span className="truncate">
                      {standalone ? "Visit Portfolio" : "Open Mydeen AI"}
                    </span>
                    <IosArrowUpRightIcon size={20} className="shrink-0 text-[#A1A1A1]" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Precisely Centered Title */}
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 flex flex-col items-center text-center">
            <h3 className="text-[18px] font-semibold tracking-tight font-sans text-[#F5F5F5] leading-tight">
              Mydeen AI
            </h3>
            {offlineMode && (
              <p className="text-[11px] font-sans text-[#A1A1A1] flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E9D18B]" />
                <span>Offline FAQ</span>
              </p>
            )}
          </div>

          {/* Right Circular Liquid Glass Close Button (Hidden in Standalone Mode) */}
          {standalone ? (
            <div className="w-11 h-11 shrink-0" aria-hidden="true" />
          ) : (
          <motion.button
            type="button"
            whileHover={reduced ? undefined : { scale: 1.04 }}
            whileTap={reduced ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.7 }}
            onClick={() => setOpen(false)}
            aria-label="Close chat"
            className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.14] text-[#F5F5F5] shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.22),inset_0_-1px_1px_rgba(0,0,0,0.18),0_2px_10px_rgba(0,0,0,0.22)] transition-colors cursor-pointer"
          >
            <IosCloseIcon size={20} />
          </motion.button>
          )}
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
              isExpanded || standalone
                ? "sm:max-w-[720px] sm:mx-auto"
                : "md:max-w-[720px] md:mx-auto lg:max-w-none"
            }`}
          >
            {messages.length === 0 ? (
              /* Centered Welcome Screen */
              <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-4">
                <div className="w-20 h-20 mb-2 flex items-center justify-center pointer-events-none">
                  <DotLottieReact
                    src={lottieData ? undefined : MYDEEN_BOT_LOTTIE_SRC}
                    data={lottieData ?? undefined}
                    loop={!reduced}
                    autoplay={!reduced}
                    className="w-full h-full"
                  />
                </div>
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
                      title={item.query}
                      aria-label={item.query}
                      onClick={() => handleSend(item.query)}
                      className="text-left px-3.5 py-2.5 rounded-2xl border border-white/10 bg-[#242424] hover:bg-[#2C2C2C] hover:border-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E9D18B] text-xs font-medium transition-colors cursor-pointer"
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
                {thinking && <LoadingIndicator reduced={Boolean(reduced)} lottieData={lottieData} />}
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
        <div
          className={`w-full shrink-0 ${
            isExpanded || standalone
              ? "sm:max-w-[720px] sm:mx-auto"
              : "md:max-w-[720px] md:mx-auto lg:max-w-none"
          }`}
        >
          <ChatComposer
            value={input}
            onChange={setInput}
            onSend={handleSend}
            onStop={stopGeneration}
            loading={loading}
            isDark={isDark}
            recentContext={messages.slice(-2).map((m) => m.text).join(" ")}
            autoFocusTrigger={isOpen && !standalone}
            keyboardOpen={Boolean(mobileViewport?.keyboardOpen)}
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
