import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { IosCheckIcon, IosCopyIcon, IosRegenerateIcon } from './IosChatIcons';
import { extractVerifiedPreviewLinks } from '../styles/chatTokens';
import type { PortfolioActionCard } from '../services/portfolioActions';
import { ChatActionCard } from './ChatActionCard';
import { ChatMarkdown } from './ChatMarkdown';

export interface ChatBubbleMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  streaming?: boolean;
  offlineFallback?: boolean;
  actions?: PortfolioActionCard[];
}

interface ChatMessageBubbleProps {
  msg: ChatBubbleMessage;
  canRegenerate: boolean;
  onRegenerate: () => void;
  onExecuteAction?: (card: PortfolioActionCard) => void;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = React.memo(
  ({ msg, canRegenerate, onRegenerate, onExecuteAction }) => {
    const reduced = useReducedMotion();
    const isUser = msg.sender === 'user';
    const [copied, setCopied] = useState(false);

    const linkPreviews = useMemo(
      () => (!isUser && !msg.streaming ? extractVerifiedPreviewLinks(msg.text) : []),
      [isUser, msg.streaming, msg.text]
    );

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(msg.text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      } catch {
        // Clipboard unavailable
      }
    };

    if (isUser) {
      return (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-end"
        >
          <div className="w-fit max-w-[84%] px-4 py-2.5 rounded-[20px] rounded-br-[6px] bg-[#E9D18B] text-[#191919] select-text">
            <ChatMarkdown text={msg.text} isUser={true} isDark={true} />
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="group flex flex-col items-start"
      >
        <div className="w-fit max-w-[88%] px-4 py-3 rounded-[20px] rounded-bl-[6px] bg-[#252525] text-[#F5F5F5] select-text space-y-2.5">
          <ChatMarkdown text={msg.text} isUser={false} isDark={true} />

          {msg.actions && msg.actions.length > 0 && onExecuteAction && (
            <div className="space-y-1.5 pt-1">
              {msg.actions.map((card, idx) => (
                <ChatActionCard key={`${card.type}-${idx}`} card={card} onExecute={onExecuteAction} />
              ))}
            </div>
          )}

          {linkPreviews.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {linkPreviews.map((preview) => (
                <a
                  key={preview.url}
                  href={preview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#191919]/80 border border-white/10 hover:border-[#E9D18B]/50 text-xs transition-colors"
                >
                  <span className="text-[#F5F5F5] font-medium">{preview.label}</span>
                  <span className="text-[10px] text-[#A1A1A1] hidden sm:inline">
                    {preview.domain}
                  </span>
                  <ArrowUpRight size={12} className="text-[#E9D18B] shrink-0" />
                </a>
              ))}
            </div>
          )}
        </div>

        {!msg.streaming && (
          <div className="mt-1 px-1 flex items-center gap-1 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.9 }}
              onClick={() => void handleCopy()}
              className="w-7 h-7 inline-flex items-center justify-center rounded-full text-[#A1A1A1] hover:text-[#F5F5F5] hover:bg-white/10 transition-colors cursor-pointer"
              title={copied ? 'Copied' : 'Copy response'}
              aria-label={copied ? 'Copied' : 'Copy response'}
            >
              {copied ? <IosCheckIcon size={16} /> : <IosCopyIcon size={16} />}
            </motion.button>
            {canRegenerate && (
              <motion.button
                type="button"
                whileTap={reduced ? undefined : { scale: 0.9 }}
                onClick={onRegenerate}
                className="w-7 h-7 inline-flex items-center justify-center rounded-full text-[#A1A1A1] hover:text-[#F5F5F5] hover:bg-white/10 transition-colors cursor-pointer"
                title="Regenerate response"
                aria-label="Regenerate response"
              >
                <IosRegenerateIcon size={16} />
              </motion.button>
            )}
            {msg.offlineFallback && (
              <span className="text-[11px] font-sans text-[#E9D18B]/80 ml-1">Offline FAQ</span>
            )}
          </div>
        )}
      </motion.div>
    );
  }
);
ChatMessageBubble.displayName = 'ChatMessageBubble';

