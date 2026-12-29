# 07 — Repositories and Resources

Use these as references and dependencies; do not clone every repository into the project. Check licenses, maintenance status, compatibility and security before adopting a package.

## Frontend foundation
- React: https://github.com/facebook/react
- Vite: https://github.com/vitejs/vite
- TypeScript: https://github.com/microsoft/TypeScript
- Tailwind CSS: https://github.com/tailwindlabs/tailwindcss
- shadcn/ui: https://github.com/shadcn-ui/ui
- Radix UI: https://github.com/radix-ui/primitives
- Lucide icons: https://github.com/lucide-icons/lucide
- Motion for React: https://github.com/motiondivision/motion
- React Router: https://github.com/remix-run/react-router

## Charts, maps and visualization
- Recharts: https://github.com/recharts/recharts
- Apache ECharts: https://github.com/apache/echarts
- Nivo: https://github.com/plouc/nivo
- MapLibre GL JS: https://github.com/maplibre/maplibre-gl-js
- React Three Fiber: https://github.com/pmndrs/react-three-fiber
- Drei helpers: https://github.com/pmndrs/drei

## Forms, state and data
- TanStack Query: https://github.com/TanStack/query
- React Hook Form: https://github.com/react-hook-form/react-hook-form
- Zod: https://github.com/colinhacks/zod
- Zustand: https://github.com/pmndrs/zustand
- date-fns: https://github.com/date-fns/date-fns

## Backend and database
- FastAPI: https://github.com/fastapi/fastapi
- SQLAlchemy: https://github.com/sqlalchemy/sqlalchemy
- Alembic: https://github.com/sqlalchemy/alembic
- Pydantic: https://github.com/pydantic/pydantic
- PostgreSQL: https://github.com/postgres/postgres
- Supabase (optional managed auth/database/storage): https://github.com/supabase/supabase

## Mobile
- Expo: https://github.com/expo/expo
- React Native: https://github.com/facebook/react-native
- Expo Router: https://github.com/expo/router

## QR, testing and quality
- html5-qrcode: https://github.com/mebjas/html5-qrcode
- Playwright: https://github.com/microsoft/playwright
- Vitest: https://github.com/vitest-dev/vitest
- Testing Library: https://github.com/testing-library/react-testing-library
- Storybook: https://github.com/storybookjs/storybook
- axe-core: https://github.com/dequelabs/axe-core

## FreeLLMAPI
- API reference: https://github.com/apollodb/FreeLLMAPI/blob/main/docs/api.md
- Agent setup guide: https://github.com/ou-pingping/FreeLLMAPI/blob/main/docs/en/clients/01-agent-clients.md
- Project README: https://github.com/ou-pingping/FreeLLMAPI

FreeLLMAPI documentation describes an OpenAI-compatible API. Confirm your installed build's actual base URL, API key and model catalog before wiring it in. For a typical local server, the docs show `http://localhost:3001/v1`; use the server-side adapter and never expose its unified key in client code.

## Design inspiration and tooling
- Figma: https://www.figma.com/
- Stitch: https://stitch.withgoogle.com/
- Storybook: https://storybook.js.org/
- Mobbin (UI reference library): https://mobbin.com/

## Suggested MCP / agent workflow
Use MCP servers only where they add a concrete capability:
- Figma / design MCP: inspect design files and tokens.
- GitHub MCP: inspect issues, branches and pull requests.
- Playwright MCP: run browser flows and inspect failures.
- Filesystem MCP: let the coding agent read/write the project workspace.
- Database MCP: use only against a local development database with test data.

Never give an MCP server production credentials or broad write access unless required. Review tool permissions and commands before enabling.

[Previous](06_TEST_PLAN.md) · [Documentation index](README.md)
