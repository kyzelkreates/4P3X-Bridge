// 4P3X AI™ · Kyzel Kreates™ · SPDX-License-Identifier: MIT
// Recording a phone trial is deliberately separate from synthetic tests.
(() => {
  const panel = document.createElement('details');
  panel.id = 'trial';
  const tasks = [
    ['Launch', 'In aeroplane mode, reopen this app. Check the logo, inputs and navigation.'],
    [
      'Offline checks',
      'Run the local checks below. Try an offline suggestion with a message of your own.',
    ],
    [
      'Decision reversal',
      'Open the built-in reversal check. Confirm that approval and cancellation are flagged. Try changing a price and swapping two names.',
    ],
    [
      'Sharing control',
      'Check that a highlighted reversal needs a second confirmation. Edit a reviewed draft and check that sharing locks again.',
    ],
    [
      'Local speech',
      'Still offline, listen to the sample. Confirm the voice is audible, then stop playback before it finishes. An engine status alone does not count.',
    ],
    [
      'Interrupted draft',
      'Save a fictional draft for 30 minutes. Close the app, reopen and restore it. Confirm the wording returns without permission to send. Forget it and check restoration fails.',
    ],
    [
      'Local file',
      'In 4P3X IntentCore™ save a fictional exercise to a local folder. Reopen it. Confirm that permission and freshness must be reviewed again.',
    ],
    [
      'Incoming text',
      'With harmless self-chat text, use Android Share to open this app. Cancel once. Try again, accept and check the exact message. Log Unavailable if your app only supports copy.',
    ],
    [
      'Assistant return',
      'Only when ready to go online, review a category-only prompt, copy it into ChatGPT, then paste its answer in the proposed text field. The original must still be present.',
    ],
    [
      'WhatsApp return',
      'Use only your own test chat. Check the destination and exact wording. Cancel the chooser once. Send only to yourself from WhatsApp and confirm receipt there.',
    ],
    [
      'Copy fallback',
      'Copy a checked draft into your own test chat and verify special characters, punctuation and line breaks. Clear the clipboard afterwards.',
    ],
    [
      'Readability',
      'Try larger text, high contrast, rotation and keyboard navigation. Check that controls stay visible and the page fits.',
    ],
  ];
  if (standalone) tasks.splice(6, 1);
  const key = '4p3x.trial.' + VERSION;
  const choices = [
    ['open', 'Not tested'],
    ['ok', 'Passed'],
    ['fail', 'Failed'],
    ['na', 'Unavailable'],
  ];
  panel.innerHTML = `<summary><span>Phone test</span><span class="trialTotal" id="testTotal"></span></summary>
<div class="stack"><p>Use made-up details and your own chat. Record only what you observe. No messages, contacts, recordings or device identifiers go into this report.</p>
<div class="row"><button id="localSmoke" class="go">Run local checks</button><button id="tryReverse">Try a reversal</button></div>
<div id="smokeResult" role="status" class="small"></div>
<div class="row"><button id="tryVoice">${icon('speaker')} Test voice</button><button id="stopTestVoice">Stop</button></div><small id="trialVoice" role="status">Listen for “Friday at four”.</small>
${tasks.map(([name, task], i) => `<div class="item stack tight"><label>${i + 1}. ${esc(name)}<select id="trial${i}">${options(choices, 'open')}</select></label><small>${esc(task)}</small></div>`).join('')}
<label class="row"><input type="checkbox" id="keepTrials"> Keep these selections on this device after closing</label>
<div class="row"><button class="violet" id="saveTrials">Save phone report</button><button id="clearTrials">Reset results</button></div>
<small>These are your observations. Only the local checks run automatically when requested. Exports are local JSON files.</small></div>`;
  panels[2].prepend(panel);
  const prev = window.voiceReport;
  window.voiceReport = (s) => {
    prev(s);
    $('trialVoice').textContent = String(s).slice(0, 200);
  };
  bind('tryVoice', () =>
    speak(
      'Friday at four. Listen to this second sentence, then press stop to check that speech stops before I finish speaking. The message is still on your screen.',
    ),
  );
  bind('stopTestVoice', () => {
    stopVoice();
    voiceReport('Stop requested. Check that speech has stopped.');
  });
  const selections = () => tasks.map((_, i) => $('trial' + i).value);
  function update() {
    const r = selections();
    $('testTotal').textContent =
      r.filter((x) => x !== 'open').length + ' / ' + tasks.length + ' checked';
    if ($('keepTrials').checked)
      try {
        localStorage.setItem(key, JSON.stringify(r));
      } catch (e) {
        $('keepTrials').checked = false;
        notify('Storage unavailable. Save a report before closing.');
      }
  }
  function drop() {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      notify('Device storage unavailable. Check site data to remove any previous report.');
    }
  }
  try {
    const previous = JSON.parse(localStorage.getItem(key));
    if (
      Array.isArray(previous) &&
      previous.length === tasks.length &&
      previous.every((x) => choices.some(([v]) => x === v))
    ) {
      previous.forEach((v, i) => ($('trial' + i).value = v));
      $('keepTrials').checked = true;
    }
  } catch (e) {}
  tasks.forEach((_, i) => ($('trial' + i).onchange = update));
  $('keepTrials').onchange = () => {
    $('keepTrials').checked ? update() : drop();
  };
  let measured = null;
  bind('tryReverse', () => {
    if (
      ($('source').value || $('rewrite').value) &&
      !confirm('Replace the current 4P3X Bridge™ workspace with a fictional example?')
    )
      return;
    Review.install('Please cancel the booking.', 'Please approve the booking.', 'rewrite');
    panel.open = false;
    $('analyseMsg').click();
  });
  bind('localSmoke', () => {
    const start = performance.now();
    const r = Checks.run();
    const test = (title, fn) => {
      try {
        r.push({ title, pass: !!fn() });
      } catch (e) {
        r.push({ title, pass: false });
      }
    };
    for (const [name, x, y] of [
      ['Cancel or approve', 'Please cancel the booking.', 'Please approve the booking.'],
      ['Payment reversal', 'Alex pays Sam £150.', 'Sam pays Alex £150.'],
      ['Budget', 'Price £40', 'Price £90'],
      ['Weekday', 'Meet on Thursday', 'Meet on Sunday'],
      ['Negation', 'I do not agree', 'I agree'],
    ])
      test(name, () => Language.audit(x, y).critical.length);
    test('No warning for unchanged permission', () =>
      !Language.audit('I agree', 'I agree').critical.length);
    test('Contact masking', () =>
      !LocalDraft.sensitive(LocalDraft.mask('Email hello@example.com or ring 07700900123.').text));
    test('Local reply', () => LocalDraft.suggest('Please cancel the booking').label === 'Approval');
    const failed = r.filter((x) => !x.pass).map((x) => x.title);
    measured = { tests: r.length, failed, elapsedMs: Math.round(performance.now() - start) };
    $('smokeResult').textContent =
      r.length -
      failed.length +
      ' / ' +
      r.length +
      ' scripted checks passed in ' +
      measured.elapsedMs +
      ' ms. ' +
      (failed.length ? 'Review ' + failed.join(' • ') : 'Complete the phone tasks separately.');
  });
  bind('clearTrials', () => {
    if (!confirm('Clear the phone checklist on this device? Exported files are unchanged.')) return;
    drop();
    $('keepTrials').checked = false;
    measured = null;
    $('smokeResult').textContent = '';
    tasks.forEach((_, i) => ($('trial' + i).value = 'open'));
    update();
  });
  bind('saveTrials', () =>
    save(
      '4P3X-Bridge-Phone-' + VERSION + '.json',
      JSON.stringify(
        {
          version: VERSION,
          kind: 'self-reported device check',
          host: window.Native ? 'Android bridge present' : 'browser',
          observations: tasks.map(([test], i) => ({ test, status: $('trial' + i).value })),
          scripted: measured,
        },
        null,
        2,
      ),
    ),
  );
  update();
})();
