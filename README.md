# 4P3X Bridge™

**4P3X AI™ · Kyzel Kreates™ · Community Independence Edition v0.7.0**

Check a reply or rewrite before you choose to share it.

This is an offline-first beta with an HTML app and Android wrapper. It has no analytics service, paid API dependency or bundled remote model. Use fictional data for your first run.

[![MIT](https://img.shields.io/badge/licence-MIT-b3fa75)](https://github.com/kyzelkreates/4P3X-Bridge/blob/main/LICENSE) [![Community beta](https://img.shields.io/badge/beta-v0.7.0-b87bfa)](https://github.com/kyzelkreates/4P3X-Bridge/releases/tag/v0.7.0)

**[Try the five-minute test](https://github.com/kyzelkreates/4P3X-Bridge/issues/1)**

Open Phone test and choose Try a reversal. Compare “Please cancel the booking” with “Please approve the booking”. Look for the decision warning. Edit a reviewed draft and check that sharing locks again. Stop before sending.

Related projects — [4P3X IntentBench™](https://github.com/kyzelkreates/4P3X-IntentBench) · [4P3X IntentCore™](https://github.com/kyzelkreates/4P3X-IntentCore)

[Take the three-project challenge](CHALLENGE.md)

## Community boundary

This edition uses invented examples. Its worksheet records observations only. No result grants real permission. See [how the simulator and tests work](COMMUNITY.md).

## Run locally

Use Python 3.9 or later. No installation of JavaScript packages is required.

```sh
python3 build.py
```

Open `dist/Bridge.html` in a modern browser. For checks with Node.js 18 or later and Bash, run `bash test.sh`. Optional UI tests require a local installation of Python Playwright and Chromium. Run `python3 QA_community.py /path/to/chromium` from this directory.

Try **Phone test → Try a reversal**. Compare the original cancellation with the proposed approval. Read the warning, edit the wording and verify that sharing locks again.

## Use with a messaging app

Start with a fictional self-chat. Paste or share plain text to the Android app. Choose **Draft a reply** for a new speaker or **Check a rewrite** to preserve the current speaker. **Assistant prompt** creates a category-only request for manual copying. The optional masked preview can miss identifying details. Read everything before sharing. Paste the assistant’s answer into the second field, review the exact draft and select its destination yourself. There is no automatic sending, inbox access, service integration or affiliation with a messaging platform.

The offline model ranks 36 example phrases and offers a clarification question. Rewrite mode adjusts spacing only. Android can save one optional encrypted draft for up to 30 minutes. Restoring a draft clears its approval. Clipboard, keyboard, installed voice and destination apps operate outside this app. Never assume sharing is anonymous.

## Help test the app

Expand **Community testing**. Choose a task and try it before setting its result. **Run three logic checks** leaves manual results unchanged. **Preview feedback** shows the complete report before optional local export. Nothing uploads automatically. Review [privacy](PRIVACY.md) and [contribution guidance](CONTRIBUTING.md) before reporting.

## Android

Read [Android build and testing](android/README.md). Use Android 8+ with a current System WebView. Real-device compatibility is under evaluation.

## Combined edition

The three apps share a local worksheet simulator. Only 4P3X IntentBench™ supplies the synthetic generator and scoring implementation. Each checkout builds independently. To build the combined HTML put 4P3X-IntentBench, 4P3X-IntentCore and 4P3X-Bridge beside each other at v0.7.0 and run `python3 build.py --suite` in 4P3X-Bridge. The builder rejects mismatched shared code. Individual apps omit cross-project transfers.

## Kyzel Kreates™ · 4P3X AI™

- [Kyzel Kreates™ studio](https://kyzelkreates.co.uk)
- [4P3X AI™ research](https://4p3x.uk)
- [4P3X Verse™ games](https://4p3xverse.co.uk)
- [4P3X SafeSpark™](https://4p3xsafespark.co.uk)

Call Kyzel on [+44 7513 621668](tel:+447513621668) for project enquiries.

[Try ChemQuest™ Community Edition](https://kyzelkreates.github.io/4P3X-ChemQuest/) · See how a single offline HTML file can deliver 30 interactive chemistry lessons. [Help test the beta](https://github.com/kyzelkreates/4P3X-ChemQuest#help-test-the-beta).

## Licence

[MIT](LICENSE) covers the files here, including the community icon. See [branding](BRANDING.md) for information about names and separate artwork. [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [Roadmap](ROADMAP.md).
