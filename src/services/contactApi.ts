export const CONTACT_PURPOSES = [
  'Job opportunity',
  'Internship opportunity',
  'Project collaboration',
  'Freelance enquiry',
  'General enquiry',
] as const;

export type ContactPurpose = (typeof CONTACT_PURPOSES)[number];

export interface ChatbotContactDraft {
  purpose: ContactPurpose | '';
  name: string;
  email: string;
  company: string;
  message: string;
  attachment: File | null;
}

export const INITIAL_CONTACT_DRAFT: ChatbotContactDraft = {
  purpose: '',
  name: '',
  email: '',
  company: '',
  message: '',
  attachment: null,
};

export const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024; // 3 MB (stays under Vercel 4.5 MB limit as base64)
const ALLOWED_EXTENSIONS = new Set(['pdf', 'docx']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const CONTACT_INTENT_PATTERNS = [
  /\b(want to|would like to|how to|can i|need to)\s+(contact|reach|hire|message|email|collaborate)\b/i,
  /\b(i have|we have|got)\s+(?:a|an)\s+(job|internship|freelance|project)\s+(opportunity|offer|opening|enquiry)\b/i,
  /\b(can we|let's|lets)\s+discuss\s+(a\s+)?(project|job|role|opportunity|collaboration)\b/i,
  /\b(hire\s+mohamed|contact\s+mohamed|collaborate\s+with\s+mohamed|send\s+(a\s+)?message)\b/i,
];

export function detectContactIntent(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  return CONTACT_INTENT_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function getContactApiUrl(): string {
  const configured = import.meta.env?.VITE_CONTACT_API_URL as string | undefined;
  return configured?.trim() || 'https://metricsbox.vercel.app/api/contact';
}

export function getAttachmentUploadUrl(): string {
  return getContactApiUrl().replace(/\/api\/contact\/?$/, '/api/contact-attachment');
}

export function mapPurposeToCategory(purpose: ContactPurpose | ''): string {
  switch (purpose) {
    case 'Job opportunity':
    case 'Internship opportunity':
      return 'Job Opportunity';
    case 'Project collaboration':
      return 'Collaboration';
    case 'Freelance enquiry':
      return 'Freelance Project';
    default:
      return 'General Enquiry';
  }
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) return 'Please enter your name (at least 2 characters).';
  if (trimmed.length > 120) return 'Name must be 120 characters or fewer.';
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!EMAIL_REGEX.test(trimmed) || trimmed.length > 160) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateMessage(message: string): string | null {
  const trimmed = message.trim();
  if (trimmed.length < 5) return 'Please enter a brief message (at least 5 characters).';
  if (trimmed.length > 5000) return 'Message must be 5000 characters or fewer.';
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function hasValidMagicBytes(ext: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (ext === 'pdf') {
    // %PDF
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  if (ext === 'docx') {
    // PK\x03\x04 (ZIP container)
    return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
  }
  return false;
}

export async function validateAttachmentFile(file: File): Promise<string | null> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return 'Only PDF and DOCX files are supported.';
  }
  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    return 'Unsupported file type. Please upload a PDF or DOCX document.';
  }
  if (file.size === 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return 'File exceeds the 3 MB size limit.';
  }
  try {
    const headerBuf = await file.slice(0, 4).arrayBuffer();
    if (!hasValidMagicBytes(ext, new Uint8Array(headerBuf))) {
      return `File signature does not match a valid ${ext.toUpperCase()} document.`;
    }
  } catch {
    return 'Unable to read the selected file.';
  }
  return null;
}

export type ContactSubmitResult =
  | { ok: true; id?: string; createdAt?: string }
  | { ok: false; error: string; stage?: 'upload' | 'submit' };

async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function uploadAttachmentWithProgress(
  file: File,
  uploadUrl: string,
  onProgress?: (pct: number) => void
): Promise<{ ok: true; attachmentPath: string } | { ok: false; error: string }> {
  const contentBase64 = await fileToBase64(file);
  const jsonPayload = JSON.stringify({
    filename: file.name,
    mime: file.type || 'application/octet-stream',
    contentBase64,
  });

  // Use XMLHttpRequest in browser for real upload progress events
  if (typeof XMLHttpRequest !== 'undefined') {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', uploadUrl, true);
      xhr.setRequestHeader('Content-Type', 'application/json');

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && onProgress) {
          onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
        }
      };

      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText || '{}') as {
            ok?: boolean;
            attachment_path?: string;
            error?: string;
          };
          if (xhr.status >= 200 && xhr.status < 300 && data.ok && data.attachment_path) {
            onProgress?.(100);
            resolve({ ok: true, attachmentPath: data.attachment_path });
            return;
          }
          resolve({
            ok: false,
            error: data.error || 'Document upload failed. You can retry or send without the file.',
          });
        } catch {
          resolve({
            ok: false,
            error: 'Document upload failed. You can retry or send without the file.',
          });
        }
      };

      xhr.onerror = () => {
        resolve({
          ok: false,
          error: 'Network error while uploading document. You can retry or send without the file.',
        });
      };

      xhr.send(jsonPayload);
    });
  }

  // Fallback for non-browser test environments
  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: jsonPayload,
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    attachment_path?: string;
    error?: string;
  };
  if (!res.ok || !data.ok || !data.attachment_path) {
    return { ok: false, error: data.error || 'Document upload failed.' };
  }
  return { ok: true, attachmentPath: data.attachment_path };
}

export async function submitChatbotContact(
  draft: ChatbotContactDraft,
  options?: {
    endpoint?: string;
    uploadEndpoint?: string;
    fetchImpl?: typeof fetch;
    onUploadProgress?: (pct: number) => void;
  }
): Promise<ContactSubmitResult> {
  if (!draft.purpose) {
    return { ok: false, error: 'Please select a purpose for your enquiry.', stage: 'submit' };
  }
  const nameErr = validateName(draft.name);
  if (nameErr) return { ok: false, error: nameErr, stage: 'submit' };

  const emailErr = validateEmail(draft.email);
  if (emailErr) return { ok: false, error: emailErr, stage: 'submit' };

  const msgErr = validateMessage(draft.message);
  if (msgErr) return { ok: false, error: msgErr, stage: 'submit' };

  let attachmentMeta: {
    attachment_path: string;
    attachment_name: string;
    attachment_mime: string;
    attachment_size: number;
  } | null = null;

  if (draft.attachment) {
    const fileErr = await validateAttachmentFile(draft.attachment);
    if (fileErr) {
      return { ok: false, error: fileErr, stage: 'upload' };
    }
    const uploadUrl = options?.uploadEndpoint || getAttachmentUploadUrl();
    const upRes = await uploadAttachmentWithProgress(
      draft.attachment,
      uploadUrl,
      options?.onUploadProgress
    );
    if (!upRes.ok) {
      return { ok: false, error: upRes.error, stage: 'upload' };
    }
    attachmentMeta = {
      attachment_path: upRes.attachmentPath,
      attachment_name: draft.attachment.name,
      attachment_mime: draft.attachment.type || 'application/octet-stream',
      attachment_size: draft.attachment.size,
    };
  }

  const endpoint = options?.endpoint || getContactApiUrl();
  const fetchFn = options?.fetchImpl || fetch;

  try {
    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: draft.name.trim(),
        email: draft.email.trim(),
        company: draft.company.trim() || null,
        enquiry_category: mapPurposeToCategory(draft.purpose),
        subject: `Mydeen AI Enquiry: ${draft.purpose}`,
        message: draft.message.trim(),
        ...(attachmentMeta ? attachmentMeta : {}),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      id?: string;
      created_at?: string;
      error?: string;
    };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        stage: 'submit',
        error: data.error || 'Unable to send your message right now. Please try again.',
      };
    }

    return { ok: true, id: data.id, createdAt: data.created_at };
  } catch {
    return {
      ok: false,
      stage: 'submit',
      error: 'Network error while sending your message. Your details are saved—please retry.',
    };
  }
}
