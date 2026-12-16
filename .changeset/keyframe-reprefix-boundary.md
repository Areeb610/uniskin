---
"uniskin": patch
---

Use a negative lookahead (`(?![-\w])`) when re-prefixing keyframe names so hyphenated custom animations like `ui-spin-custom` are not rewritten.
