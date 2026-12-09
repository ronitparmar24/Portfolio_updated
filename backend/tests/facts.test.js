import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRelevantKnowledge,
  determineActions,
  determineSuggestionPool,
  VERIFIED_ACTIONS,
  ALLOWED_URL_SET,
  PROJECTS,
  MILESTONES_AND_CERTS
} from '../src/services/assistantKnowledge.js';
import { isAllowedOrigin } from '../src/app.js';

// These tests pin the assistant to facts verified against the portfolio page,
// the GitHub repositories, and Ronit's LinkedIn certifications.

test('facts: certifications match the verified list exactly', () => {
  const names = MILESTONES_AND_CERTS.certifications.map((c) => c.name);
  assert.deepEqual(names, [
    'AI for All: From Basics to GenAI Practice',
    'Generative AI: Introduction and Applications',
    'Advanced Relational Database and SQL',
    'Exploratory Data Analysis for Machine Learning',
    'Introduction to HTML, CSS & JavaScript',
    'Inheritance and Data Structures in Java',
    'Introduction to Java'
  ]);
  const knowledge = buildRelevantKnowledge('What certifications does Ronit have?');
  for (const invented of ['Web Development Specialization', 'NPTEL', 'LJIET Academic']) {
    assert.ok(!knowledge.includes(invented), `knowledge must not mention "${invented}"`);
  }
});

test('facts: achievements carry the verified 2026 dates and no overclaims', () => {
  const text = JSON.stringify(MILESTONES_AND_CERTS.achievements);
  assert.ok(text.includes('Lakshya 2.0'));
  assert.ok(text.includes('ICRAET 2026'));
  assert.ok(text.includes('HackOut'));
  assert.ok(!text.includes('2024'), 'achievements are from 2026, not 2024');
  assert.ok(!/peer-reviewed|national-level/i.test(text));
});

test('facts: project stacks match their GitHub repositories', () => {
  assert.ok(PROJECTS.digikhata.confirmedStack.includes('Streamlit'));
  assert.ok(!PROJECTS.digikhata.confirmedStack.includes('MongoDB'));
  assert.deepEqual(PROJECTS['brts-management'].confirmedStack, ['Java']);
  assert.ok(PROJECTS.cinepulse.confirmedStack.includes('Next.js'));
  assert.ok(!PROJECTS.cinepulse.confirmedStack.includes('Express'));
  assert.ok(PROJECTS.lotline.confirmedStack.includes('Socket.io'));
  assert.equal(PROJECTS.lotline.liveUrl, null);
  assert.equal(PROJECTS.carbonchain.liveUrl, null);
});

test('facts: no invented graduation year', () => {
  const knowledge = buildRelevantKnowledge('Tell me about his education and résumé');
  assert.ok(!/graduat\w* 2026|Expected graduation/i.test(knowledge));
});

test('facts: every verified action URL is on the allowlist', () => {
  for (const action of Object.values(VERIFIED_ACTIONS)) {
    assert.ok(ALLOWED_URL_SET.has(action.url), `${action.id} url not allowlisted`);
    if (action.project?.githubUrl) assert.ok(ALLOWED_URL_SET.has(action.project.githubUrl));
    if (action.project?.liveUrl) assert.ok(ALLOWED_URL_SET.has(action.project.liveUrl));
  }
});

test('facts: new projects get their own actions and suggestions', () => {
  const auctionIds = determineActions('How does Lotline handle concurrent bids?').map((a) => a.id);
  assert.ok(auctionIds.includes('lotline-github'));
  const carbonIds = determineActions('What did he build at the HackOut hackathon?').map((a) => a.id);
  assert.ok(carbonIds.includes('carbonchain-github'));

  const pool = determineSuggestionPool('Tell me about CinePulse', 'CinePulse is a movie platform').map((c) => c.text);
  assert.ok(!pool.some((s) => /stored procedure/i.test(s)), 'no suggestions built on the old CinePulse claims');
  const digiPool = determineSuggestionPool('Tell me about DigiKhata', 'DigiKhata is a ledger').map((c) => c.text);
  assert.ok(!digiPool.some((s) => /mongodb/i.test(s)));
});

test('cors: only the portfolio itself, configured origins, and local dev are allowed', () => {
  // Explicit empty allow-lists so the result does not depend on the local .env
  const prod = { nodeEnv: 'production', allowedOrigins: [] };
  const dev = { nodeEnv: 'development', allowedOrigins: [] };
  // No Origin header (curl, server-to-server)
  assert.equal(isAllowedOrigin(undefined, 'ronit-parmar-portfolio.vercel.app', prod), true);
  // Same-origin: production and preview deployments
  assert.equal(isAllowedOrigin('https://ronit-parmar-portfolio.vercel.app', 'ronit-parmar-portfolio.vercel.app', prod), true);
  assert.equal(isAllowedOrigin('https://ronit-parmar-portfolio-abc123.vercel.app', 'ronit-parmar-portfolio-abc123.vercel.app', prod), true);
  // Production domain even when called from elsewhere
  assert.equal(isAllowedOrigin('https://ronit-parmar-portfolio.vercel.app', 'api.example.com', prod), true);
  // Anything listed in ALLOWED_ORIGINS
  assert.equal(isAllowedOrigin('https://example.dev', 'api.example.com', { nodeEnv: 'production', allowedOrigins: ['https://example.dev'] }), true);
  // Other Vercel sites and look-alike hosts are rejected
  assert.equal(isAllowedOrigin('https://someone-else.vercel.app', 'ronit-parmar-portfolio.vercel.app', prod), false);
  assert.equal(isAllowedOrigin('https://vercel.app.evil.com', 'ronit-parmar-portfolio.vercel.app', prod), false);
  // file:// and localhost only in development
  assert.equal(isAllowedOrigin('null', 'ronit-parmar-portfolio.vercel.app', prod), false);
  assert.equal(isAllowedOrigin('null', 'localhost:5000', dev), true);
  assert.equal(isAllowedOrigin('http://127.0.0.1:4321', 'localhost:5000', dev), true);
  assert.equal(isAllowedOrigin('http://127.0.0.1:4321', 'ronit-parmar-portfolio.vercel.app', prod), false);
});
