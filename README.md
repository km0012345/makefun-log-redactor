# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/km0012345/makefun-log-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/km0012345/makefun-log-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Fast Node.js log secret redactor for the
[make.fun bounty](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f).
Reads raw log text from `/input/<id>.in` and writes the sanitized text to
`/output/<id>.out`, leaving every non-sensitive byte untouched. In the
brief's exact order: API tokens `(sk|pk|mfk)_[A-Za-z0-9_-]{12,}` become
`[KEY]`, then email addresses become `[EMAIL]`, then 16-digit card
sequences (four groups of four, gaps empty, `-` or space) become `[CARD]`.

Speed comes from working on the bytes as a latin1 string (every character
the patterns name is ASCII, so this is byte-identical to decoding UTF-8,
with no decode/encode cost), the brief's regexes for keys and cards, and
a linear `@`-scan for emails in place of the email regex, whose
local-part `+` retries at almost every position and dominates the naive
three-replace program. The scan reproduces the regex's leftmost,
greedy-with-backtracking matches exactly, including a key inside an
email breaking it and an email glued to a card.

Run: `node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
