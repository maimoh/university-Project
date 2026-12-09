# Active context

**Current focus** (one short paragraph):

Fix route registration and authentication imports.

**In progress**:

- [x] Read the access token directly from the `Authorization` header without requiring a `Bearer` prefix.
- [x] Register auth signup and login handlers from `auth.controller.js`.

**Decisions (recent)**:

- Keep the existing hash helper API; correct its call sites.
- Export every handler referenced by the auth controller.
- Send the access token as the raw `Authorization` header value.

**Open questions**:

- Existing users whose passwords were hashed as an empty string by the prior signup implementation need to reset their passwords or re-register.

_Update when the task or branch focus changes._
