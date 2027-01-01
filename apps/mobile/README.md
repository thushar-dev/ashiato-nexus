# GATESYNC Mobile (Expo + React Native)

Phase 6 mobile client for Android & iOS, sharing the exact same FastAPI backend (`/api/v1/*`), JWT/RBAC rules, and design tokens as the GATESYNC web application.

## Run Locally
```powershell
cd apps/mobile
npm install
npx expo start
```

## Connect a physical device

The default API address is `http://localhost:8000`. On a phone, localhost points to the phone itself. Use a backend address reachable from the phone and check its `/health` endpoint in the phone browser first.

From `apps/mobile`, replace the placeholder with the backend origin and start Expo in the same PowerShell window. The client appends `/api/v1` to the origin.

```powershell
$env:EXPO_PUBLIC_API_BASE_URL = "http://<backend-host>:8000"
npx expo start
```

[Project overview](../../README.md)
