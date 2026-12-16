---
"uniskin": patch
---

Handle EOF / cancelled readline prompts cleanly in the `uniskin` CLI instead of throwing an uncaught `ERR_USE_AFTER_CLOSE` error.
