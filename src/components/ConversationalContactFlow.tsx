import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CONTACT_PURPOSES,
  formatFileSize,
  INITIAL_CONTACT_DRAFT,
  submitChatbotContact,
  validateAttachmentFile,
  validateEmail,
  validateMessage,
  validateName,
  type ChatbotContactDraft,
  type ContactPurpose,
} from '../services/contactApi';

interface ConversationalContactFlowProps {
  onCancel: () => void;
  onComplete: (summaryText: string) => void;
}

export const ConversationalContactFlow: React.FC<ConversationalContactFlowProps> = ({
  onCancel,
  onComplete,
}) => {
  const reduced = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<number>(1);
  const [draft, setDraft] = useState<ChatbotContactDraft>(INITIAL_CONTACT_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<boolean>(false);
  const [consent, setConsent] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [failedStage, setFailedStage] = useState<'upload' | 'submit' | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const progressPct = Math.round((step / 7) * 100);

  const goToStep = (next: number) => {
    setError(null);
    setSubmitError(null);
    setFailedStage(null);
    setStep(next);
  };

  const handlePurposeSelect = (purpose: ContactPurpose) => {
    setDraft((prev) => ({ ...prev, purpose }));
    goToStep(2);
  };

  const handleNameNext = () => {
    const err = validateName(draft.name);
    if (err) {
      setError(err);
      return;
    }
    goToStep(3);
  };

  const handleEmailNext = () => {
    const err = validateEmail(draft.email);
    if (err) {
      setError(err);
      return;
    }
    goToStep(4);
  };

  const handleMessageNext = () => {
    const err = validateMessage(draft.message);
    if (err) {
      setError(err);
      return;
    }
    goToStep(6);
  };

  const handleFileSelection = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const err = await validateAttachmentFile(file);
    if (err) {
      setError(err);
      return;
    }
    setDraft((prev) => ({ ...prev, attachment: file }));
  };

  const handleSubmit = async (overrideDraft?: ChatbotContactDraft) => {
    const targetDraft = overrideDraft ?? draft;
    if (submitting || submitted || !consent) return;
    setSubmitting(true);
    setUploadProgress(0);
    setSubmitError(null);
    setFailedStage(null);

    const res = await submitChatbotContact(targetDraft, {
      onUploadProgress: (pct) => setUploadProgress(pct),
    });
    setSubmitting(false);

    if (!res.ok) {
      setSubmitError(res.error);
      setFailedStage(res.stage ?? 'submit');
      return;
    }

    setSubmitted(true);
    setTimeout(() => {
      onComplete(
        `Sent your **${targetDraft.purpose}** enquiry (${targetDraft.name}) directly to Mohamed's MetricBox inbox.`
      );
    }, 1400);
  };

  if (submitted) {
    return (
      <motion.div
        initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="rounded-[20px] bg-[#242424] border border-white/10 p-5 text-[#F5F5F5] space-y-2.5"
      >
        <div className="flex items-center gap-2.5 text-emerald-400">
          <CheckCircle2 size={20} />
          <h4 className="text-[15px] font-semibold">Message Delivered</h4>
        </div>
        <p className="text-[13px] text-[#A1A1A1] leading-relaxed">
          Thank you, <span className="text-[#F5F5F5] font-medium">{draft.name}</span>. Your{' '}
          <span className="text-[#E9D18B]">{draft.purpose}</span> enquiry has been delivered to
          Mohamed&apos;s MetricBox inbox.
        </p>
      </motion.div>
    );
  }

  const fileExt = draft.attachment?.name.split('.').pop()?.toUpperCase() || '';

  return (
    <div className="rounded-[20px] bg-[#242424] border border-white/10 p-4 sm:p-5 text-[#F5F5F5] space-y-4">
      {/* Minimal Step Progress Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#A1A1A1]">
          <span>Contact Mohamed • Step {step} of 7</span>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 hover:text-[#F5F5F5] transition-colors cursor-pointer"
          >
            <X size={12} />
            <span>Cancel</span>
          </button>
        </div>
        <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full bg-[#E9D18B] rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: reduced ? 0 : 0.22, ease: 'easeOut' }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            <p className="text-[14.5px] font-medium">What would you like to connect about?</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CONTACT_PURPOSES.map((purpose) => {
                const selected = draft.purpose === purpose;
                return (
                  <button
                    key={purpose}
                    type="button"
                    onClick={() => handlePurposeSelect(purpose)}
                    className={`text-left px-3.5 py-2.5 rounded-xl border text-[13px] font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#E9D18B] text-[#191919] border-[#E9D18B]'
                        : 'bg-[#191919] text-[#F5F5F5] border-white/10 hover:border-[#E9D18B]/50'
                    }`}
                  >
                    {purpose}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            <p className="text-[14.5px] font-medium">What is your full name?</p>
            <input
              type="text"
              autoFocus
              value={draft.name}
              onChange={(e) => {
                setError(null);
                setDraft((prev) => ({ ...prev, name: e.target.value }));
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleNameNext()}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}
              placeholder="e.g. Alex Johnson"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#191919] border border-white/15 focus:border-[#E9D18B] outline-none text-[16px] sm:text-[14px] text-[#F5F5F5]"
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <button
                type="button"
                onClick={handleNameNext}
                className="px-4 py-2 rounded-full bg-[#E9D18B] text-[#191919] text-xs font-semibold cursor-pointer hover:opacity-90"
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            <p className="text-[14.5px] font-medium">What is your email address?</p>
            <input
              type="email"
              autoFocus
              value={draft.email}
              onChange={(e) => {
                setError(null);
                setDraft((prev) => ({ ...prev, email: e.target.value }));
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleEmailNext()}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}
              placeholder="you@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#191919] border border-white/15 focus:border-[#E9D18B] outline-none text-[16px] sm:text-[14px] text-[#F5F5F5]"
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <button
                type="button"
                onClick={handleEmailNext}
                className="px-4 py-2 rounded-full bg-[#E9D18B] text-[#191919] text-xs font-semibold cursor-pointer hover:opacity-90"
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step-4"
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            <p className="text-[14.5px] font-medium">
              Company or organization? <span className="text-xs text-[#A1A1A1]">(Optional)</span>
            </p>
            <input
              type="text"
              autoFocus
              value={draft.company}
              onChange={(e) => setDraft((prev) => ({ ...prev, company: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && goToStep(5)}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}
              placeholder="Company name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#191919] border border-white/15 focus:border-[#E9D18B] outline-none text-[16px] sm:text-[14px] text-[#F5F5F5]"
            />
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => goToStep(3)}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft((prev) => ({ ...prev, company: '' }));
                    goToStep(5);
                  }}
                  className="px-3 py-2 rounded-full border border-white/15 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(5)}
                  className="px-4 py-2 rounded-full bg-[#E9D18B] text-[#191919] text-xs font-semibold cursor-pointer hover:opacity-90"
                >
                  Continue
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 5 && (
          <motion.div
            key="step-5"
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            <p className="text-[14.5px] font-medium">Share your message or details:</p>
            <textarea
              rows={3}
              autoFocus
              value={draft.message}
              onChange={(e) => {
                setError(null);
                setDraft((prev) => ({ ...prev, message: e.target.value }));
              }}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}
              placeholder="Role details, project scope, timeline..."
              className="w-full resize-none px-3.5 py-2.5 rounded-xl bg-[#191919] border border-white/15 focus:border-[#E9D18B] outline-none text-[16px] sm:text-[14px] text-[#F5F5F5]"
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => goToStep(4)}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <button
                type="button"
                onClick={handleMessageNext}
                className="px-4 py-2 rounded-full bg-[#E9D18B] text-[#191919] text-xs font-semibold cursor-pointer hover:opacity-90"
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {step === 6 && (
          <motion.div
            key="step-6"
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            <p className="text-[14.5px] font-medium">
              Attach a document? <span className="text-xs text-[#A1A1A1]">(Optional • PDF or DOCX, max 3 MB)</span>
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => {
                void handleFileSelection(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            {!draft.attachment ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  void handleFileSelection(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className={`rounded-xl border border-dashed p-4 text-center cursor-pointer transition-colors ${
                  dragOver
                    ? 'border-[#E9D18B] bg-[#E9D18B]/10'
                    : 'border-white/20 bg-[#191919] hover:border-[#E9D18B]/50'
                }`}
              >
                <Upload size={18} className="mx-auto text-[#E9D18B] mb-1.5" />
                <p className="text-xs font-medium text-[#F5F5F5]">
                  Drop resume, JD, or proposal here, or tap to browse
                </p>
                <p className="text-[11px] text-[#A1A1A1] mt-0.5">PDF or DOCX • Up to 3 MB</p>
              </div>
            ) : (
              <div className="rounded-xl bg-[#191919] border border-white/15 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#E9D18B]/15 text-[#E9D18B] flex items-center justify-center shrink-0">
                    <FileText size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F5F5F5] truncate">
                      {draft.attachment.name}
                    </p>
                    <p className="text-[11px] text-[#A1A1A1]">
                      {fileExt} • {formatFileSize(draft.attachment.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-full border border-white/15 text-[11px] text-[#F5F5F5] hover:bg-white/10 cursor-pointer"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, attachment: null }))}
                    className="p-1.5 rounded-full text-[#A1A1A1] hover:text-red-400 hover:bg-white/10 cursor-pointer"
                    title="Remove attachment"
                    aria-label="Remove attachment"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            )}

            {error && <p className="text-xs text-red-400">{error}</p>}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => goToStep(5)}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft((prev) => ({ ...prev, attachment: null }));
                    goToStep(7);
                  }}
                  className="px-3 py-2 rounded-full border border-white/15 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(7)}
                  className="px-4 py-2 rounded-full bg-[#E9D18B] text-[#191919] text-xs font-semibold cursor-pointer hover:opacity-90"
                >
                  Review
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 7 && (
          <motion.div
            key="step-7"
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-3"
          >
            <p className="text-[14.5px] font-medium">Review &amp; Confirm</p>

            <div className="rounded-xl bg-[#191919] border border-white/10 divide-y divide-white/10 text-xs">
              {[
                { label: 'Purpose', value: draft.purpose, editStep: 1 },
                { label: 'Name', value: draft.name, editStep: 2 },
                { label: 'Email', value: draft.email, editStep: 3 },
                { label: 'Company', value: draft.company || 'Skipped', editStep: 4 },
                { label: 'Message', value: draft.message, editStep: 5 },
                {
                  label: 'Attachment',
                  value: draft.attachment
                    ? `${draft.attachment.name} (${fileExt}, ${formatFileSize(draft.attachment.size)})`
                    : 'None',
                  editStep: 6,
                },
              ].map((row) => (
                <div key={row.label} className="px-3 py-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[#A1A1A1] block text-[10px] uppercase tracking-wider">
                      {row.label}
                    </span>
                    <span className="text-[#F5F5F5] break-words">{row.value}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(row.editStep)}
                    className="text-[#A1A1A1] hover:text-[#E9D18B] p-1 cursor-pointer shrink-0"
                    title={`Edit ${row.label}`}
                    aria-label={`Edit ${row.label}`}
                  >
                    <Edit3 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#A1A1A1] leading-relaxed">
              Your enquiry will be sent directly to Mohamed&apos;s private MetricBox inbox.
            </p>

            <label className="flex items-start gap-2 text-xs text-[#F5F5F5] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#E9D18B]"
              />
              <span>I confirm these details and consent to sending this enquiry to Mohamed.</span>
            </label>

            {submitting && draft.attachment && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#A1A1A1]">
                  <span>Uploading attachment...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#E9D18B] transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {submitError && (
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 space-y-2">
                <p>{submitError}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSubmit()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E9D18B] text-[#191919] font-semibold cursor-pointer"
                  >
                    <RefreshCw size={11} /> Retry
                  </button>
                  {failedStage === 'upload' && draft.attachment && (
                    <button
                      type="button"
                      onClick={() => {
                        const withoutFile = { ...draft, attachment: null };
                        setDraft(withoutFile);
                        void handleSubmit(withoutFile);
                      }}
                      className="px-2.5 py-1 rounded-full border border-white/20 text-[#F5F5F5] hover:bg-white/10 cursor-pointer"
                    >
                      Send without attachment
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => goToStep(6)}
                disabled={submitting}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer disabled:opacity-40"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <button
                type="button"
                disabled={!consent || submitting}
                onClick={() => void handleSubmit()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E9D18B] text-[#191919] text-xs font-semibold cursor-pointer hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Check size={13} />
                    <span>Confirm &amp; Send</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
