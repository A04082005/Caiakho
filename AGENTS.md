# Cora project rules

Stack: React 19 + Vite, plain CSS with design variables in `src/styles/variables.css` and styles in `src/styles/global.css` and `src/styles/landing.css` (no Tailwind), React Router 7, Firebase Auth/Firestore, Recharts, and lucide-react.

- Use functional components and hooks. Keep components in PascalCase, one component per file.
- Reuse components from `src/components/common`; avoid one-off inline styling.
- Use CSS variables from `src/styles/variables.css` rather than hardcoded colors.
- Keep data access in `src/services`; do not call Firebase from UI components.
- Give pages loading, empty, and error states. Build mobile-first and support dark mode through the `dark` class.
- Format currency in INR with `Intl.NumberFormat('en-IN')`.
- Call Gemini only through a backend; never expose API keys in the client.
- Keep changes focused and summarize them after each task.
