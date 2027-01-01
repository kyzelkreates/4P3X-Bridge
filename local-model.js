// 4P3X AI™ · Kyzel Kreates™ · SPDX-License-Identifier: MIT
// An offline retrieval model over an in-app vocabulary. No text is retained.
(function (root) {
  'use strict';
  const library = [
    [
      'Readiness',
      'What would you like ready first, and what still needs checking before it goes out?',
      [
        'what do we need to get ready before posting publish release launch',
        'how do we get this working for public use next steps',
        'make it work and ready to post share on social media',
        'what is still missing for launch',
      ],
    ],
    [
      'Payment',
      'Could you confirm who is paying whom, the amount, and when payment is due?',
      [
        'I owe you and you owe me money',
        'who pays whom payment send refund cash cost money',
        'bank transfer pay me for the job pay invoice',
        'deposit fee charge budget pounds price',
      ],
    ],
    [
      'Quote',
      'Could you confirm what the quote covers and whether anything costs extra?',
      [
        'estimate quote includes covers excludes cost of materials',
        'extra costs labour not included painting room separately',
        'price quote for work and exclusions',
        'how much will it cost altogether including VAT',
      ],
    ],
    [
      'Timing',
      'Could you confirm the day and time, and whether the arrangements are definite?',
      [
        'meet up on friday morning today tomorrow afternoon',
        'can we come on tuesday or thursday next week',
        'when can you make the appointment rearrange time date',
        'book tonight monday evening wednesday saturday sunday',
      ],
    ],
    [
      'Approval',
      'Could you confirm whether this should go ahead or stay on hold, and who can decide?',
      [
        'can we go ahead approval withdrawn permission stopped cancel',
        'please approve the booking and authorise it',
        'refuse to allow stop hold wait do not proceed',
        'did you agree decide accept or reject cancel the order',
      ],
    ],
    [
      'Conditions',
      'Could you confirm what needs to happen first and who will check it?',
      [
        'only if arrives before provided condition first depends',
        'unless approved once condition met wait until delivery',
        'dependent on confirmation before we start subject to',
        'if it rains change of plans',
      ],
    ],
    [
      'Delivery',
      'Could you confirm the delivery arrangements and who will receive it?',
      [
        'who can receive the parcel package address drop off',
        'delivery to collect pickup post the parcel',
        'dispatch tracking delivery courier van',
      ],
    ],
    [
      'Instructions',
      'Could you confirm which step comes first and what result you need?',
      [
        'what should i do next can you help fix the problem',
        'how do I do this instructions please explain process',
        'what are the steps to follow next and how to start',
      ],
    ],
    [
      'Understanding',
      'Could you tell me which part is unclear so we can check it together?',
      [
        'I am confused not sure what you mean explain please',
        'can you clarify what was meant unclear question',
        'could you explain understand misread ambiguous',
      ],
    ],
    [
      'Privacy',
      'Could we check what can be shared, who can see it and what should stay private?',
      [
        'personal details confidential private keep secret who can see this',
        'share data privacy sensitive do not disclose identity',
        'permission to share personal information photos',
      ],
    ],
  ];
  const words = (t) =>
    (
      t
        .toLowerCase()
        .normalize('NFKC')
        .match(/[a-z0-9£]+/g) || []
    )
      .filter(
        (w) =>
          w.length > 1 &&
          !/^(the|and|by|it|of|as|is|we|on|to|my|please|your|can|you|at|for|do|us|me|be|let|our|in|this|are|should|will|make|that|with|an|they|or|has|have|he|she|would|am|from)$/.test(
            w,
          ),
      )
      .map((w) => w.replace(/^(.{4,}?)(?:s|ing|ed)$/, '$1'));
  const docs = [],
    df = new Map();
  for (const [label, answer, examples] of library)
    for (const item of examples) {
      const set = new Set(words(item));
      docs.push({ set, label, answer });
      for (const w of set) df.set(w, (df.get(w) || 0) + 1);
    }
  const weight = (w) => Math.log((1 + docs.length) / (1 + (df.get(w) || 0))) + 1;
  function rank(text) {
    const query = new Set(words(text)),
      normal = [...query].reduce((n, w) => n + weight(w) ** 2, 0);
    const groups = new Map();
    for (const { set, label, answer } of docs) {
      let sum = 0,
        m = 0;
      for (const w of set) {
        const v = weight(w) ** 2;
        m += v;
        if (query.has(w)) sum += v;
      }
      const sim = sum / Math.sqrt((normal || 1) * m);
      const g = groups.get(label) || { score: 0, label, answer, best: 0 };
      g.best = Math.max(g.best, sim);
      g.score += sim * sim;
      groups.set(label, g);
    }
    return [...groups.values()].sort((a, b) => b.score - a.score);
  }
  function suggest(raw, mode = 'reply') {
    if (typeof raw !== 'string' || !raw.trim() || raw.length > 12000)
      throw Error('Invalid text length.');
    const scores = rank(raw);
    const safety = /\b(?:cancel|approval|withdraw|revoke|refuse|reject|not allowed)\b/i.test(raw)
      ? 'Approval'
      : /\b(?:pay|pays|paid|owe|refund|transfer|invoice)\b/i.test(raw)
        ? 'Payment'
        : null;
    if (safety) scores.sort((x, y) => Number(y.label === safety) - Number(x.label === safety));
    const [a, b] = scores;
    if (mode === 'rewrite') {
      // Conservative formatting. Preserve capitalisation, words, signs, figures and punctuation.
      let text = raw
        .trim()
        .replace(/[ \t]+/g, ' ')
        .replace(/([!?]) (?=[A-Z])/g, '$1\n')
        .replace(/([a-z]{4,}\.) (?=[A-Z])/g, '$1\n');
      return {
        text,
        label: a.best > 0.14 ? a.label : 'Formatting',
        note: 'Only spacing and sentence breaks are adjusted. Check every word before using the result.',
      };
    }
    if (!safety && (a.best < 0.14 || a.score - b.score < 0.004))
      return {
        text: 'Could you clarify what you need me to do before we make any commitments?',
        label: 'Uncertain',
        note: 'No strong match. This is a general question.',
      };
    return {
      text: a.answer,
      label: a.label,
      note: 'Suggested from example phrases and safety cues. Check that it fits your conversation.',
    };
  }
  const email = /[^\s<>()[\],;]{1,200}@[^\s<>()[\],;]+/gi,
    link =
      /(?:https?:\/\/|www\.)[^\s<>]+|\b(?:[\w-]+\.)+(?:uk|com|net|org|io|co|dev|me|app)\b[^\s<>]*/gi;
  const phone = /(?:\+?\d[\s().-]*){8,}\d/g,
    post = /\b(?:GIR\s?0AA|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2})\b/gi;
  const address =
    /\b\d{1,5}[a-z]?\s+(?:[\w'-]+\s+){1,5}(?:road|rd|street|st|close|lane|drive|avenue|ave|way|crescent|place|terrace|gardens|square)\b/gi;
  function sensitive(raw) {
    return [email, link, phone, post, address, /@[\w.-]+/g].some(
      (re) => !!raw.normalize('NFKC').match(re),
    );
  }
  function mask(raw, extra = '') {
    if (
      typeof raw !== 'string' ||
      !raw.trim() ||
      raw.length > 12000 ||
      typeof extra !== 'string' ||
      extra.length > 1000
    )
      throw Error('Invalid masking request.');
    let text = raw.normalize('NFKC'),
      count = 0;
    const map = new Map(),
      numbers = new Map();
    function token(key, t) {
      const index = key + '|' + t.toLowerCase();
      count++;
      if (!map.has(index)) {
        const num = (numbers.get(key) || 0) + 1;
        numbers.set(key, num);
        map.set(index, '[' + key + ' ' + num + ']');
      }
      return map.get(index);
    }
    function hide(re, k) {
      text = text.replace(re, (t) => token(k, t));
    }
    // Preserve previously assigned placeholders on later passes.
    hide(email, 'EMAIL');
    hide(link, 'LINK');
    hide(address, 'ADDRESS');
    hide(post, 'POSTCODE');
    hide(phone, 'NUMBER');
    hide(/@[\w.-]+/g, 'HANDLE');
    const terms = [
      ...new Set(
        extra
          .normalize('NFKC')
          .split(/\r?\n/)
          .map((t) => t.trim())
          .filter(Boolean),
      ),
    ].sort((a, b) => b.length - a.length);
    if (terms.length)
      hide(
        new RegExp(terms.map((t) => t.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')).join('|'), 'gi'),
        'TERM',
      );
    const safe =
      /^(?:I|I'm|I'll|I’m|I’ll|The|A|If|Hi|Hello|Dear|Do|Please|Could|Can|Yes|No|We|They|What|When|How|Who|You|My|This|It|Our|Thanks|Thank|Only|Not|Don’t|Don't|Never|Unless|Is|Would|Will|Before|After|Let|For|On|To|Have|Pay|Pays|Cancel|Approve|Reject|Decline|Confirm|Revoke|Withdraw|Accept|Send|Refund|Transfer|Wait|Book|Stop|Agree|Deliver|Sell|Buy|Receive|Keep|Allow|Include|Exclude|Must|Should)$/;
    text = text.replace(
      /\[(?:EMAIL|NUMBER|TERM|ADDRESS|POSTCODE|LINK|HANDLE) \d+\]|(?:[£$€]\s*)?\d+(?:[.,:/-]\d+)*(?:%|am|pm)?|[A-ZÀ-ÖØ-Þ][a-zA-ZÀ-ÿ'’-]*/g,
      (t) => {
        if (t.startsWith('[') || safe.test(t)) return t;
        if (/\d/.test(t)) return token(/^[£€$]/.test(t) ? 'PRICE' : 'FIGURE', t);
        return token('WORD', t);
      },
    );
    return { text, count };
  }
  root.LocalDraft = Object.freeze({ suggest, mask, sensitive, rank, examples: docs.length });
})(typeof globalThis !== 'undefined' ? globalThis : window);
