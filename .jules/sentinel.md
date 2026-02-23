## 2026-02-04 - Exposed API Key in Client-Side Bundle
**Vulnerability:** The Google Gemini API key is injected into the client-side bundle via `vite.config.ts` using `define`. This makes the key visible to anyone inspecting the deployed application's source code.
**Learning:** Client-side applications cannot securely store secrets. `process.env` replacements during build time bake the secret into the artifact.
**Prevention:** Secrets must be kept on the server. The frontend should request a backend proxy (e.g., a serverless function) which then authenticates with the third-party API.

## 2026-02-18 - Unsanitized LLM Prompt Injection
**Vulnerability:** User inputs (prompt and style description) were directly interpolated into the LLM prompt without sanitization. This allowed users to potentially inject instructions or control characters that could confuse the model or bypass generation constraints.
**Learning:** LLM prompts are code execution environments in natural language. Unsanitized user input is akin to unsanitized SQL in a database query.
**Prevention:** Always sanitize user inputs to remove control characters and use robust delimiters (like triple quotes) to separate user data from system instructions.

## 2026-02-27 - Duplicate Sanitization and Error Leakage
**Vulnerability:** A duplicate `sanitizeInput` function definition shadowed the intended robust version, potentially allowing prompt injection. Additionally, error objects containing sensitive headers (API keys) were logged directly to the console.
**Learning:** Duplicate function definitions can silently disable critical security logic. Verbose error logging can inadvertently leak credentials.
**Prevention:** Use linters to catch duplicate declarations. Always sanitize error messages (e.g., `error.message`) before logging, never log the raw error object if it might contain request details.

## 2026-03-04 - Weak Sanitization Function Usage
**Vulnerability:** The application was using a weak local sanitization function (`sanitizePromptInput`) instead of the robust exported `sanitizeInput`. This left the application vulnerable to prompt injection via triple quotes.
**Learning:** Having multiple sanitization functions leads to confusion and potential use of the weaker one. Centralize security logic.
**Prevention:** Remove redundant/weak security functions. Enforce use of a single, robust, tested security utility.

## 2026-03-05 - Unsanitized Style Description Injection
**Vulnerability:** The `styleDescription` user input was sanitized for one usage but passed raw to `getStyleDetails`, which then interpolated it into the LLM prompt instructions via a default fallback mechanism. This allowed prompt injection by breaking out of the quoted string context.
**Learning:** Partial sanitization is dangerous. Ensure that *all* paths where user input is used are sanitized, especially when passing data to helper functions that might use it in unsafe ways (like string interpolation).
**Prevention:** Sanitize inputs as early as possible and pass the sanitized version downstream. Audit helper functions to ensure they handle input safely or expect sanitized input.
