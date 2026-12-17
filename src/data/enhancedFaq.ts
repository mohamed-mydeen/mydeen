export interface EnhancedFAQ {
  id: string;
  keywords: string[];
  answer: string;
}

/**
 * Deterministic offline FAQ knowledge generated strictly from
 * knowledge/sanitized/about-me.md and knowledge/sanitized/projects.md.
 */
export const ENHANCED_FAQS: EnhancedFAQ[] = [
  {
    id: 'assistant-identity',
    keywords: ['who are you', 'what are you', 'introduce yourself', 'what can you do', 'how can you help'],
    answer:
      "I'm **Mydeen AI**, Mohamed Mydeen's personal AI assistant. I help recruiters, employers, and visitors explore his projects, internships, technical skills, and resume—or reach out to him directly.",
  },
  {
    id: 'serveqr',
    keywords: ['serveqr', 'qr restaurant', 'kitchen display', 'kds', 'razorpay', 'multi-tenant restaurant'],
    answer:
      '**ServeQR** is a multi-tenant QR-based restaurant ordering SaaS platform.\n\n- **Stack:** React, TypeScript, Node.js, Express.js, PostgreSQL, Prisma ORM, Socket.IO, Razorpay, Docker, Jenkins, Vitest\n- **Key Features:** Table QR menu ordering, Owner Dashboard, 7-stage Kitchen Display System (KDS) with real-time Socket.IO updates, Super-Admin portal, RBAC tenant isolation, and Razorpay checkout\n- **GitHub:** [QR--Based-Order](https://github.com/mohamed-mydeen/QR--Based-Order)',
  },
  {
    id: 'brutalinux',
    keywords: ['brutalinux', 'brutal linux', 'linux desktop', 'cinnamon', 'gtk css'],
    answer:
      '**BRUTALinux** (`v1.0.1`) is an open-source Linux Mint Cinnamon desktop customization project with a Neo-Brutalist visual identity and a macOS-inspired dock/panel.\n\n- **Stack:** Linux Mint Cinnamon, Bash, GTK CSS, Git, GitHub\n- **Features:** Dual light/dark themes, user-level install/uninstall scripts, configuration backup/restore, dry-run support, and asset optimizations\n- **GitHub:** [mohamed-mydeen/BrutalLinux](https://github.com/mohamed-mydeen/BrutalLinux)',
  },
  {
    id: 'metricbox',
    keywords: ['metricbox', 'metricsbox', 'mydeen analytics', 'analytics saas', 'contact inbox'],
    answer:
      '**MetricBox** is a live multi-tenant Website Analytics & Contact Inbox SaaS.\n\n- **Stack:** React, TypeScript, Tailwind CSS, Vercel Serverless Functions, Supabase (Auth, PostgreSQL, Row-Level Security)\n- **Features:** Per-user `ml_live_...` API keys, strict RLS data isolation, real-time contact inbox, and lightweight pageview/event tracking\n- **Live App:** [metricsbox.vercel.app](https://metricsbox.vercel.app)\n- **GitHub:** [mohamed-mydeen/mydeenlabs](https://github.com/mohamed-mydeen/mydeenlabs)',
  },
  {
    id: 'mydeen-ai',
    keywords: ['mydeen ai', 'mydeen.ai', 'groq', 'conversational ai', 'ocr', 'pdf analysis'],
    answer:
      '**Mydeen AI** is a full-stack conversational AI assistant built with React.js, TypeScript, Python FastAPI, Supabase, PostgreSQL, and Groq LLM APIs.\n\n- **Capabilities:** Real-time chat, persistent chat history, web search integration, PDF analysis, and OCR text extraction (Tesseract/EasyOCR)\n- **Live Demo:** [mydeenai.vercel.app](https://mydeenai.vercel.app)\n- **GitHub:** [mohamed-mydeen/Mydeen-AI](https://github.com/mohamed-mydeen/Mydeen-AI)',
  },
  {
    id: 'feast-at-night',
    keywords: ['feast at night', 'food ordering', 'tidb', 'sequelize', 'pwa'],
    answer:
      '**Feast At Night** is a mobile-first food ordering Progressive Web App (PWA) for late-night delivery.\n\n- **Stack:** React.js, Vite, Tailwind CSS, Node.js, Express.js, TiDB/MySQL, Sequelize ORM, Firebase, JWT, bcrypt\n- **Features:** Offline-first service worker caching, order lifecycle tracking (`Pending -> Preparing -> Out for Delivery -> Delivered`), admin menu/inventory management, and Firebase push notifications\n- **GitHub:** [mohamed-mydeen/FeastAtNight](https://github.com/mohamed-mydeen/FeastAtNight)',
  },
  {
    id: 'safecheck',
    keywords: ['safecheck', 'deceptive website', 'phishing', 'url risk', 'fraudulent'],
    answer:
      '**SafeCheck** (Seasonal Deceptive Website Detection System) is a cybersecurity tool that evaluates suspicious URLs and displays an explainable risk score.\n\n- **Stack:** Python, Streamlit, SQLite, URL/domain analysis, SSL validation, domain-age & redirection checks\n- **GitHub:** [seasonal-deceptive-website-detector](https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector)',
  },
  {
    id: 'internships-detail',
    keywords: ['skill software', 'asta systech', 'playwright', 'selenium', 'internship', 'internships', 'experience'],
    answer:
      '**Internship Experience:**\n\n1. **Software Developer Intern — Skill Software Inc, USA** (Remote, Jan 2026 – Apr 2026)\n   - Migrated legacy Selenium test suites to Playwright (Python), reducing test execution time by ~30–40%.\n   - Configured AWS infrastructure (EC2, S3, Lambda, RDS) and deployment workflows.\n2. **Full Stack Developer Intern — Asta Systech Pvt. Ltd, India** (Jul 2025 – Oct 2025)\n   - Built CRUD full-stack applications with Java, Spring Boot, React.js, and SQL, integrating RESTful APIs.',
  },
  {
    id: 'fxec-hub-filemind',
    keywords: ['fxec', 'msme', 'incubation', 'filemind', 'ipfs', 'filecoin', 'business card'],
    answer:
      'Additional engineering & architecture work includes:\n\n- **FXEC–MSME Business Incubation Hub:** Multi-layer institutional workflow architecture (React + Vite, FastAPI, PostgreSQL, Docker).\n- **FileMind AI:** Team hackathon project for decentralized document storage and Q&A using Filecoin/IPFS.\n- **Intelligent Business Card Data Extractor:** Python, EasyOCR, MySQL, and Streamlit ([GitHub](https://github.com/mohamed-mydeen/Intelligent-Business-Card-Data-Extractor-and-Manager)).',
  },
  {
    id: 'dsa-leetcode',
    keywords: ['dsa', 'leetcode', 'geeksforgeeks', 'problem solving', 'coding practice'],
    answer:
      'Mohamed has solved **150 DSA problems** across LeetCode and GeeksforGeeks (primarily in Java), covering OOP, arrays, linked lists, stacks, queues, sorting, and searching.',
  },
];

export function matchEnhancedFaq(query: string): string | null {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return null;

  let bestMatch: { score: number; answer: string } | null = null;
  for (const item of ENHANCED_FAQS) {
    let score = 0;
    for (const kw of item.keywords) {
      if (normalized.includes(kw)) {
        score += kw.length;
      }
    }
    if (score > 0 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { score, answer: item.answer };
    }
  }

  return bestMatch ? bestMatch.answer : null;
}
