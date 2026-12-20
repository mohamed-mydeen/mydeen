import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Square } from 'lucide-react';
import { IosArrowUpIcon, IosMailIcon, IosPlusIcon } from './IosChatIcons';
import {
  getInlineGhostCompletion,
  getRankedSuggestions,
  ROTATING_PLACEHOLDERS,
} from '../utils/chatAutocomplete';

interface ChatComposerProps {
  value: string;
  onChange: (val: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  loading: boolean;
  isDark: boolean;
  recentContext?: string;
  autoFocusTrigger?: boolean;
  keyboardOpen?: boolean;
  onStartContact?: () => void;
}

function highlightMatches(text: string, query: string): React.ReactNode {
  const words = query
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (words.length === 0) return text;

  const regex = new RegExp(`(${words.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <span key={idx} className="font-semibold text-[#E9D18B]">
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  value,
  onChange,
  onSend,
  onStop,
  loading,
  recentContext = '',
  autoFocusTrigger = false,
  keyboardOpen = false,
  onStartContact,
}) => {
  const reduced = useReducedMotion();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [dismissedForValue, setDismissedForValue] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [plusOpen, setPlusOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!plusOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) {
        setPlusOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [plusOpen]);

  // Focus textarea when chat opens
  useEffect(() => {
    if (autoFocusTrigger && window.matchMedia('(min-width: 1024px)').matches) {
      const timer = setTimeout(() => textareaRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [autoFocusTrigger]);

  // Auto-resize textarea cleanly from 1 to 5 lines
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 116)}px`;
    el.style.overflowY = value.length > 0 && el.scrollHeight > 116 ? 'auto' : 'hidden';
  }, [value]);

  // Rotate placeholder every 4s only when input is empty and not loading
  useEffect(() => {
    if (value.length > 0 || loading) return;
    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % ROTATING_PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [value, loading]);

  const suggestions = useMemo(() => {
    if (loading || !value.trim() || dismissedForValue === value) return [];
    return getRankedSuggestions(value, recentContext, 3);
  }, [value, recentContext, loading, dismissedForValue]);

  const ghostSuffix = useMemo(() => {
    if (loading || dismissedForValue === value) return '';
    return getInlineGhostCompletion(value, suggestions);
  }, [value, suggestions, loading, dismissedForValue]);

  useEffect(() => {
    setActiveIdx(-1);
  }, [value]);

  const populateSuggestion = useCallback(
    (suggestionText: string) => {
      onChange(suggestionText);
      setDismissedForValue(suggestionText);
      setActiveIdx(-1);
      requestAnimationFrame(() => textareaRef.current?.focus());
    },
    [onChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && (ghostSuffix || (activeIdx >= 0 && suggestions[activeIdx]))) {
      e.preventDefault();
      const target =
        activeIdx >= 0 && suggestions[activeIdx]
          ? suggestions[activeIdx].text
          : `${value}${ghostSuffix}`;
      populateSuggestion(target);
      return;
    }

    if (e.key === 'ArrowDown' && suggestions.length > 0) {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % suggestions.length);
      return;
    }

    if (e.key === 'ArrowUp' && suggestions.length > 0) {
      e.preventDefault();
      setActiveIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }

    if (e.key === 'Escape' && suggestions.length > 0) {
      e.preventDefault();
      setDismissedForValue(value);
      setActiveIdx(-1);
      return;
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (activeIdx >= 0 && suggestions[activeIdx]) {
        populateSuggestion(suggestions[activeIdx].text);
      } else if (value.trim() && !loading) {
        onSend(value);
      }
    }
  };

  return (
    <div className={`relative px-3 pt-1.5 shrink-0 ${keyboardOpen ? 'pb-1.5 lg:pb-3' : 'pb-3'}`}>
      {/* Contextual Autocomplete Popover (Max 3 Suggestions) */}
      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            role="listbox"
            aria-label="Suggested questions"
            className="absolute left-3 right-3 bottom-full mb-1.5 rounded-2xl border border-white/10 bg-[#252525]/95 backdrop-blur-xl overflow-hidden z-20 shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
          >
            {suggestions.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={item.text}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => populateSuggestion(item.text)}
                  className={`w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-white/10 text-[#F5F5F5]'
                      : 'text-[#F5F5F5]/85 hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">{highlightMatches(item.text, value)}</span>
                  <span className="text-[10px] font-mono opacity-40 shrink-0">Tab</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Dark Liquid Glass Composer */}
      <div
        className="relative flex items-end gap-2 px-3 py-2 rounded-[26px] border border-white/12 bg-[#262626]/80 backdrop-blur-2xl transition-all duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.32)] focus-within:border-white/25 focus-within:bg-[#262626]/95"
      >
        {/* Circular Plus Action Button (Contact & Attachment Workflow) */}
        {onStartContact && (
          <div ref={plusMenuRef} className="relative shrink-0 flex items-center">
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.92 }}
              onClick={() => setPlusOpen((prev) => !prev)}
              aria-label="Contact options"
              aria-expanded={plusOpen}
              title="Contact options"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 text-[#F5F5F5] flex items-center justify-center transition-colors cursor-pointer"
            >
              <IosPlusIcon
                size={20}
                className={`transition-transform duration-150 ${plusOpen ? 'rotate-45' : ''}`}
              />
            </motion.button>

            <AnimatePresence>
              {plusOpen && (
                <motion.div
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 6 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  role="menu"
                  className="absolute left-0 bottom-11 w-56 rounded-[20px] border border-white/10 bg-[#252525]/92 backdrop-blur-2xl divide-y divide-white/8 overflow-hidden z-30 shadow-[0_16px_40px_rgba(0,0,0,0.48)]"
                >
                  <motion.button
                    type="button"
                    role="menuitem"
                    whileTap={reduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      setPlusOpen(false);
                      onStartContact();
                    }}
                    className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-normal text-[#F5F5F5] hover:bg-white/8 active:bg-white/12 transition-colors cursor-pointer"
                  >
                    <span>Contact Mohamed</span>
                    <IosMailIcon size={20} className="text-[#E9D18B]" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        {/* Textarea + Animated Placeholder + Inline Ghost Overlay */}
        <div className="relative flex-1 min-w-0 flex items-center">
          {/* Animated Rotating Placeholder when empty */}
          {value.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={placeholderIdx}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 0.65, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="block max-w-full text-[16px] sm:text-[15px] font-sans text-[#A1A1A1] truncate select-none"
                >
                  {ROTATING_PLACEHOLDERS[placeholderIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
          )}

          {/* Inline Ghost Completion Overlay */}
          {ghostSuffix && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 py-0.5 text-[16px] sm:text-[15px] font-sans leading-[1.65] whitespace-pre overflow-hidden"
            >
              <span className="invisible">{value}</span>
              <span className="text-[#A1A1A1]/60">{ghostSuffix}</span>
            </div>
          )}

          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => {
              setDismissedForValue(null);
              onChange(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            aria-label="Message Mydeen AI"
            className={`chat-composer-textarea relative z-10 w-full resize-none outline-none text-[16px] sm:text-[15px] font-sans leading-[1.65] bg-transparent text-[#F5F5F5] font-normal max-h-[116px] py-0.5 overflow-x-hidden ${
              value.length === 0 ? 'overflow-y-hidden' : ''
            }`}
          />
        </div>

        {/* Circular Upward-Arrow Send / Stop Button with Spring Transition */}
        <div className="shrink-0 flex items-center">
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.button
                key="stop-btn"
                type="button"
                onClick={onStop}
                initial={reduced ? undefined : { scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reduced ? undefined : { scale: 0.85, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="w-8 h-8 rounded-full bg-[#E9D18B] text-[#191919] flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity"
                title="Stop generating"
                aria-label="Stop generating"
              >
                <Square size={10} className="fill-current" />
              </motion.button>
            ) : (
              <motion.button
                key="send-btn"
                type="button"
                onClick={() => value.trim() && onSend(value)}
                disabled={!value.trim()}
                initial={reduced ? undefined : { scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reduced ? undefined : { scale: 0.85, opacity: 0 }}
                transition={{ duration: 0.15 }}
                whileTap={!value.trim() || reduced ? undefined : { scale: 0.92 }}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  !value.trim()
                    ? 'opacity-30 cursor-not-allowed bg-white/10 text-[#A1A1A1]'
                    : 'cursor-pointer bg-[#E9D18B] text-[#191919] hover:opacity-90'
                }`}
                title="Send message"
                aria-label="Send message"
              >
                <IosArrowUpIcon size={18} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

