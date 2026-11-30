# Progress

**What works**

- Auth routes import signup and login from the auth controller.
- Signup hashes the supplied password and login compares against that hash using the helper's named-object API.
- The signup handler is exported for auth route registration.
- The token utility imports `respons.js` with an explicit ESM file extension.
- Protected routes accept the access token directly in the `Authorization` header without a `Bearer` prefix.

**Not started / backlog**

- Password recovery for accounts created while signup hashed an empty string.

**Known issues**

- Accounts created before the signup argument fix have unusable password hashes and cannot authenticate with their original password.

_Keep bullets factual and small; link issues or PRs when useful._
