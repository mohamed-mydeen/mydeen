import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectContactIntent,
  formatFileSize,
  getContactApiUrl,
  hasValidMagicBytes,
  mapPurposeToCategory,
  MAX_ATTACHMENT_BYTES,
  submitChatbotContact,
  validateAttachmentFile,
  validateEmail,
  validateMessage,
  validateName,
} from './contactApi.ts';

test('detectContactIntent triggers on hire/contact/collaborate prompts and ignores informational questions', () => {
  for (const phrase of [
    'I want to contact Mohamed',
    'I want to hire Mohamed',
    'I have a job opportunity',
    'I want to collaborate',
    'Can we discuss a project?',
    'I have an internship opportunity',
  ]) {
    assert.equal(detectContactIntent(phrase), true, `Expected contact intent for: ${phrase}`);
  }

  for (const infoQuery of [
    'Where did Mohamed complete his internships?',
    'What is ServeQR?',
    'What technical skills does Mohamed know?',
  ]) {
    assert.equal(detectContactIntent(infoQuery), false, `Did not expect contact intent for: ${infoQuery}`);
  }
});

test('validates contact form fields accurately', () => {
  assert.ok(validateName('A') !== null);
  assert.equal(validateName('Alex Johnson'), null);

  assert.ok(validateEmail('not-an-email') !== null);
  assert.equal(validateEmail('alex@company.com'), null);

  assert.ok(validateMessage('hi') !== null);
  assert.equal(validateMessage('Looking to collaborate on a full-stack role.'), null);
});

test('maps purposes to valid MetricBox categories and uses /api/contact endpoint', () => {
  assert.equal(mapPurposeToCategory('Job opportunity'), 'Job Opportunity');
  assert.equal(mapPurposeToCategory('Internship opportunity'), 'Job Opportunity');
  assert.equal(mapPurposeToCategory('Project collaboration'), 'Collaboration');
  assert.equal(mapPurposeToCategory('Freelance enquiry'), 'Freelance Project');
  assert.equal(mapPurposeToCategory('General enquiry'), 'General Enquiry');

  const url = getContactApiUrl();
  assert.ok(url.endsWith('/api/contact'));
  assert.ok(!url.endsWith('/messages'));
});

test('submitChatbotContact sends MetricBox-compatible payload and handles success and failure', async () => {
  let capturedBody: Record<string, unknown> | null = null;
  const okFetch = async (_url: string, init?: RequestInit) => {
    capturedBody = JSON.parse(String(init?.body || '{}'));
    return new Response(JSON.stringify({ ok: true, id: 'msg_123' }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const okRes = await submitChatbotContact(
    {
      purpose: 'Job opportunity',
      name: 'Alex Johnson',
      email: 'alex@company.com',
      company: 'Acme Corp',
      message: 'We have an opening for a Full-Stack Engineer.',
      attachment: null,
    },
    { endpoint: 'https://metricsbox.vercel.app/api/contact', fetchImpl: okFetch as typeof fetch }
  );

  assert.equal(okRes.ok, true);
  assert.equal(capturedBody?.['full_name'], 'Alex Johnson');
  assert.equal(capturedBody?.['enquiry_category'], 'Job Opportunity');
  assert.equal(capturedBody?.['subject'], 'Mydeen AI Enquiry: Job opportunity');

  const failFetch = async () => {
    throw new TypeError('Network failure');
  };
  const failRes = await submitChatbotContact(
    {
      purpose: 'General enquiry',
      name: 'Alex Johnson',
      email: 'alex@company.com',
      company: '',
      message: 'Hello Mohamed, would love to connect.',
      attachment: null,
    },
    { endpoint: 'https://metricsbox.vercel.app/api/contact', fetchImpl: failFetch as typeof fetch }
  );

  assert.equal(failRes.ok, false);
  if (!failRes.ok) {
    assert.ok(failRes.error.includes('retry'));
  }
});

test('validates PDF/DOCX magic bytes, rejects executables and oversized files', async () => {
  assert.equal(hasValidMagicBytes('pdf', new Uint8Array([0x25, 0x50, 0x44, 0x46])), true);
  assert.equal(hasValidMagicBytes('docx', new Uint8Array([0x50, 0x4b, 0x03, 0x04])), true);
  assert.equal(hasValidMagicBytes('pdf', new Uint8Array([0x4d, 0x5a, 0x90, 0x00])), false); // MZ executable

  const exeFile = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'malware.exe', {
    type: 'application/x-msdownload',
  });
  assert.equal(await validateAttachmentFile(exeFile), 'Only PDF and DOCX files are supported.');

  const fakePdf = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'fake.pdf', {
    type: 'application/pdf',
  });
  assert.ok((await validateAttachmentFile(fakePdf))?.includes('signature'));

  const validPdf = new File([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])], 'resume.pdf', {
    type: 'application/pdf',
  });
  assert.equal(await validateAttachmentFile(validPdf), null);

  const oversized = new File([new Uint8Array(MAX_ATTACHMENT_BYTES + 1)], 'huge.pdf', {
    type: 'application/pdf',
  });
  assert.equal(await validateAttachmentFile(oversized), 'File exceeds the 3 MB size limit.');
  assert.equal(formatFileSize(1536), '1.5 KB');
});

test('submitChatbotContact uploads valid PDF as JSON base64 and attaches metadata to contact payload', async () => {
  const originalFetch = globalThis.fetch;
  let capturedUploadBody: Record<string, unknown> | null = null;
  let capturedContactBody: Record<string, unknown> | null = null;

  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const target = String(url);
    if (target.includes('/api/contact-attachment')) {
      capturedUploadBody = JSON.parse(String(init?.body || '{}'));
      return new Response(JSON.stringify({ ok: true, attachment_path: 'enquiries/uuid-123.pdf' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    capturedContactBody = JSON.parse(String(init?.body || '{}'));
    return new Response(JSON.stringify({ ok: true, id: 'msg_456' }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const validPdf = new File([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])], 'resume.pdf', {
      type: 'application/pdf',
    });
    const res = await submitChatbotContact(
      {
        purpose: 'Job opportunity',
        name: 'Alex Johnson',
        email: 'alex@company.com',
        company: 'Acme',
        message: 'Attached my resume for the role.',
        attachment: validPdf,
      },
      {
        endpoint: 'https://metricsbox.vercel.app/api/contact',
        uploadEndpoint: 'https://metricsbox.vercel.app/api/contact-attachment',
      }
    );

    assert.equal(res.ok, true);
    assert.equal(capturedUploadBody?.['filename'], 'resume.pdf');
    assert.equal(capturedUploadBody?.['mime'], 'application/pdf');
    assert.ok(typeof capturedUploadBody?.['contentBase64'] === 'string');
    assert.equal(capturedContactBody?.['attachment_path'], 'enquiries/uuid-123.pdf');
    assert.equal(capturedContactBody?.['attachment_name'], 'resume.pdf');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
