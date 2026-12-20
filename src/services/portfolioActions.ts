import { PORTFOLIO_ASSISTANT_URL, CONVERSATIONAL_AI_URL } from '../../supabase/functions/_shared/aiProducts.ts';

export type PortfolioActionType =
  | 'DOWNLOAD_RESUME'
  | 'VIEW_RESUME'
  | 'NAVIGATE_HOME'
  | 'NAVIGATE_ABOUT'
  | 'NAVIGATE_PROJECTS'
  | 'NAVIGATE_SKILLS'
  | 'NAVIGATE_EXPERIENCE'
  | 'NAVIGATE_CONTACT'
  | 'OPEN_PROJECT'
  | 'OPEN_GITHUB'
  | 'OPEN_LINKEDIN'
  | 'START_CONTACT_WORKFLOW'
  | 'SCROLL_TO_TOP'
  | 'CHANGE_THEME';

export interface PortfolioActionCard {
  type: PortfolioActionType;
  title: string;
  description: string;
  sectionId?: string;
  url?: string;
  downloadFilename?: string;
  external?: boolean;
}

export interface DetectedActionResult {
  reply: string;
  executeImmediately: boolean;
  minimizeOnExecute: boolean;
  card: PortfolioActionCard;
}

export const RESUME_URL = '/mydeenresumes.pdf';
export const GITHUB_URL = 'https://github.com/mohamed-mydeen';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/mohamed-mydeen4262/';

export const VERIFIED_PROJECTS: Record<string, { title: string; url: string; description: string }> = {
  brutalinux: {
    title: 'BRUTALinux on GitHub',
    url: 'https://github.com/mohamed-mydeen/BrutalLinux',
    description: 'Open-source Neo-Brutalist Linux desktop customization (v1.0.1)',
  },
  metricbox: {
    title: 'Open MetricBox',
    url: 'https://metricsbox.vercel.app/',
    description: 'Live multi-tenant analytics & contact inbox SaaS',
  },
  'portfolio ai': {
    title: 'Open Portfolio AI Assistant',
    url: PORTFOLIO_ASSISTANT_URL,
    description: 'Mohamed Mydeen’s portfolio chatbot',
  },
  'mydeen ai conversational platform': {
    title: 'Open Mydeen AI Conversational Platform',
    url: CONVERSATIONAL_AI_URL,
    description: 'Separate conversational AI project demo',
  },
  serveqr: {
    title: 'ServeQR on GitHub',
    url: 'https://github.com/mohamed-mydeen/QR--Based-Order',
    description: 'Multi-tenant QR restaurant ordering platform',
  },
  'feast at night': {
    title: 'Feast At Night on GitHub',
    url: 'https://github.com/mohamed-mydeen/FeastAtNight',
    description: 'Offline-first food ordering Progressive Web App',
  },
  safecheck: {
    title: 'SafeCheck on GitHub',
    url: 'https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector',
    description: 'Explainable deceptive URL risk detector',
  },
};

const COMMAND_PREFIX_REGEX =
  /^(go to|navigate to|scroll to|take me to|show me|show|open|jump to|switch|change|toggle|download|view|back to)\b/i;

export function detectPortfolioAction(rawInput: string): DetectedActionResult | null {
  const query = rawInput
    .trim()
    .toLowerCase()
    .replace(/[?!.,;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!query) return null;

  const isExplicitCommand = COMMAND_PREFIX_REGEX.test(query);

  // 1. Resume Download / View (always requires user click on action card)
  const isResumeContentOrAttachmentQuery =
    /\b(attach|attachment|upload|submit)\b/.test(query) ||
    /\b(what('s| is)|which|mention|mentions|listed|included|about|inside|on)\b.*\b(resume|cv)\b/.test(
      query
    );

  if (!isResumeContentOrAttachmentQuery) {
    if (/\b(view|open|show|see|read|preview)\b.*\b(resume|cv)\b/.test(query)) {
      return {
        reply: 'You can open Mohamed Mydeen’s resume in a new tab below.',
        executeImmediately: false,
        minimizeOnExecute: false,
        card: {
          type: 'VIEW_RESUME',
          title: 'View Resume',
          description: 'Open PDF in a new tab',
          url: RESUME_URL,
          external: true,
        },
      };
    }

    if (
      /^(?:mohamed(?:'s|s)?\s+|his\s+|my\s+)?(?:resume|cv)(?:\s+please)?$/.test(query) ||
      /\b(download|get|save|send|share|give|need|want|provide|fetch|export)\b.*\b(resume|cv)\b|\b(resume|cv)\s+(download|link|pdf|file)\b/.test(
        query
      )
    ) {
      return {
        reply: 'Click below to download Mohamed Mydeen’s resume (PDF).',
        executeImmediately: false,
        minimizeOnExecute: false,
        card: {
          type: 'DOWNLOAD_RESUME',
          title: 'Download Resume',
          description: 'Mohamed Mydeen Resume (PDF)',
          url: RESUME_URL,
          downloadFilename: 'Mohamed_Mydeen_Resume.pdf',
        },
      };
    }
  }

  // 2. Theme Switching (explicit command)
  if (
    /\b(change|switch|toggle)\b.*\b(theme|mode|dark|light)\b|\b(dark mode|light mode)\b/.test(
      query
    )
  ) {
    return {
      reply: 'Toggled the portfolio color theme.',
      executeImmediately: true,
      minimizeOnExecute: false,
      card: {
        type: 'CHANGE_THEME',
        title: 'Toggle Theme',
        description: 'Switch between light and dark mode',
      },
    };
  }

  // 3. Scroll to top / Home (explicit command)
  if (/\b(scroll to top|back to top|go to top|top of page)\b/.test(query)) {
    return {
      reply: 'Scrolled to the top of the portfolio.',
      executeImmediately: true,
      minimizeOnExecute: true,
      card: {
        type: 'SCROLL_TO_TOP',
        title: 'Scroll to Top',
        description: 'Return to the top of the page',
        sectionId: 'top',
      },
    };
  }

  if (isExplicitCommand && /\b(home|hero|start)\b/.test(query)) {
    return {
      reply: 'Navigated to the Home section.',
      executeImmediately: true,
      minimizeOnExecute: true,
      card: {
        type: 'NAVIGATE_HOME',
        title: 'Go to Home',
        description: 'Return to the hero section',
        sectionId: 'top',
      },
    };
  }

  // 4. External Profiles (require user click on card)
  if (isExplicitCommand && /\bgithub\b/.test(query) && !Object.keys(VERIFIED_PROJECTS).some((p) => query.includes(p))) {
    return {
      reply: 'Click below to open Mohamed’s GitHub profile.',
      executeImmediately: false,
      minimizeOnExecute: false,
      card: {
        type: 'OPEN_GITHUB',
        title: 'Open GitHub',
        description: 'github.com/mohamed-mydeen',
        url: GITHUB_URL,
        external: true,
      },
    };
  }

  if (isExplicitCommand && /\blinkedin\b/.test(query)) {
    return {
      reply: 'Click below to open Mohamed’s LinkedIn profile.',
      executeImmediately: false,
      minimizeOnExecute: false,
      card: {
        type: 'OPEN_LINKEDIN',
        title: 'Open LinkedIn',
        description: 'linkedin.com/in/mohamed-mydeen4262',
        url: LINKEDIN_URL,
        external: true,
      },
    };
  }

  // 5. Open Specific Verified Project (requires user click on card)
  if (isExplicitCommand) {
    if (/\bmydeen ai\b/.test(query) && !/\bconversational platform\b/.test(query)) return null;
    for (const [key, proj] of Object.entries(VERIFIED_PROJECTS)) {
      if (query.includes(key)) {
        return {
          reply: `Click below to open **${proj.title}**.`,
          executeImmediately: false,
          minimizeOnExecute: false,
          card: {
            type: 'OPEN_PROJECT',
            title: proj.title,
            description: proj.description,
            url: proj.url,
            external: true,
          },
        };
      }
    }
  }

  // 6. Explicit Internal Section Navigation Commands (distinguished from informational questions)
  if (isExplicitCommand) {
    if (/\b(about|bio|story)\b/.test(query)) {
      return {
        reply: 'Scrolled to the **About** section.',
        executeImmediately: true,
        minimizeOnExecute: true,
        card: {
          type: 'NAVIGATE_ABOUT',
          title: 'About Section',
          description: 'View Mohamed’s background & story',
          sectionId: 'about',
        },
      };
    }
    if (/\b(projects|work|portfolio)\b/.test(query)) {
      return {
        reply: 'Scrolled to the **Projects** section.',
        executeImmediately: true,
        minimizeOnExecute: true,
        card: {
          type: 'NAVIGATE_PROJECTS',
          title: 'Projects Section',
          description: 'Explore featured projects & builds',
          sectionId: 'work',
        },
      };
    }
    if (/\b(skills|tech stack|technologies)\b/.test(query)) {
      return {
        reply: 'Scrolled to the **Skills** section.',
        executeImmediately: true,
        minimizeOnExecute: true,
        card: {
          type: 'NAVIGATE_SKILLS',
          title: 'Skills Section',
          description: 'View languages, frameworks & tools',
          sectionId: 'skills',
        },
      };
    }
    if (/\b(experience|internships|internship)\b/.test(query)) {
      return {
        reply: 'Scrolled to the **Experience** section.',
        executeImmediately: true,
        minimizeOnExecute: true,
        card: {
          type: 'NAVIGATE_EXPERIENCE',
          title: 'Experience Section',
          description: 'View internships & milestones',
          sectionId: 'experience',
        },
      };
    }
    if (/\b(contact|reach|message)\b/.test(query)) {
      return {
        reply: 'Scrolled to the **Contact** section.',
        executeImmediately: true,
        minimizeOnExecute: true,
        card: {
          type: 'NAVIGATE_CONTACT',
          title: 'Contact Section',
          description: 'Jump to the portfolio contact form',
          sectionId: 'contact',
        },
      };
    }
  }

  return null;
}
