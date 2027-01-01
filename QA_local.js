// 4P3X AI™ · Kyzel Kreates™ · SPDX-License-Identifier: MIT
'use strict';
const assert = require('node:assert/strict');
require('./local-model');
const M = LocalDraft;
let n = 0;
const verify = (cond) => {
  assert(cond);
  n++;
};
for (const [msg, tag] of [
  ['Please cancel my booking.', 'Approval'],
  ['Alex pays Sam £150 next Thursday.', 'Payment'],
  ['Does the quote include the cost of materials?', 'Quote'],
  ['when can you make the appointment', 'Timing'],
  ['what do we need to get ready before posting', 'Readiness'],
  ['zvfx wqqb', 'Uncertain'],
]) {
  const r = M.suggest(msg);
  verify(r.label === tag);
  verify(r.text.endsWith('?'));
  verify(!r.text.includes('£150'));
}
for (const message of [
  'Jo will pay Sam £50. Sam will deliver next week.',
  'Cancel this! Please send only the quote.',
  'I will not arrive before noon.',
  '4/10 on Wednesday morning.',
]) {
  const generated = M.suggest(message, 'rewrite');
  verify(generated.text.replace(/\s/g, '') === message.replace(/\s/g, ''));
}
for (const item of [
  'a@example.org',
  'https://example.org/abc',
  'www.example.com',
  'TR1 1AA',
  '9 Cherry Road',
  '+44 (0) 7700 900123',
  '@teamone',
  '07700900123',
]) {
  verify(M.sensitive(item));
  verify(!M.sensitive(M.mask(item).text));
}
for (const t of ['Cancel', 'Approve', 'Revoke', 'Pay', 'Reject', 'Withdraw'])
  verify(M.mask(t + ' Ava').text.startsWith(t + ' '));
verify(M.mask('jo paid Jo £40', 'Jo').text === '[TERM 1] paid [TERM 1] [PRICE 1]');
verify(
  M.mask('Let x.y know to contact a+b', 'x.y\na+b').text ===
    'Let [TERM 1] know to contact [TERM 2]',
);
verify(
  M.mask('Cam pays Sue £150, Cam pays Sue £150').text ===
    '[WORD 1] pays [WORD 2] [PRICE 1], [WORD 1] pays [WORD 2] [PRICE 1]',
);
verify(M.mask('x'.repeat(12000)).text.length === 12000);
assert.throws(() => M.mask('x'.repeat(12001)));
assert.throws(() => M.suggest(' '));
n += 2;
console.log(
  n +
    ' checks passed for offline retrieval, template fallback, literal masking, role cues, contact patterns and limits. ' +
    M.examples +
    ' phrase examples. No language model API.',
);
