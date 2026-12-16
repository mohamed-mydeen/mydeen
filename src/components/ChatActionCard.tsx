import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  ArrowUpRight,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Mail,
  SunMoon,
} from 'lucide-react';
import type { PortfolioActionCard } from '../services/portfolioActions';

interface ChatActionCardProps {
  card: PortfolioActionCard;
  onExecute: (card: PortfolioActionCard) => void;
}

function getActionIcon(type: PortfolioActionCard['type']) {
  switch (type) {
    case 'DOWNLOAD_RESUME':
      return <Download size={15} />;
    case 'VIEW_RESUME':
      return <FileText size={15} />;
    case 'CHANGE_THEME':
      return <SunMoon size={15} />;
    case 'SCROLL_TO_TOP':
      return <ArrowUp size={15} />;
    case 'OPEN_PROJECT':
    case 'OPEN_GITHUB':
      return <FolderGit2 size={15} />;
    case 'OPEN_LINKEDIN':
      return <ExternalLink size={15} />;
    case 'NAVIGATE_SKILLS':
      return <Code2 size={15} />;
    case 'NAVIGATE_CONTACT':
    case 'START_CONTACT_WORKFLOW':
      return <Mail size={15} />;
    default:
      return <Compass size={15} />;
  }
}

export const ChatActionCard: React.FC<ChatActionCardProps> = ({ card, onExecute }) => {
  const reduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.16 }}
      onClick={() => onExecute(card)}
      className="w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#191919]/85 backdrop-blur-md border border-white/12 hover:border-[#E9D18B]/60 transition-colors cursor-pointer group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-[#E9D18B]/15 text-[#E9D18B] flex items-center justify-center shrink-0">
          {getActionIcon(card.type)}
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#F5F5F5] truncate">{card.title}</p>
          <p className="text-[11px] text-[#A1A1A1] truncate">{card.description}</p>
        </div>
      </div>
      <ArrowUpRight
        size={15}
        className="text-[#A1A1A1] group-hover:text-[#E9D18B] transition-colors shrink-0"
      />
    </motion.button>
  );
};
