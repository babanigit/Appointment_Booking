# .NET API service layer

All app data requests go through `http.ts`. Set `NEXT_PUBLIC_DOTNET_API_BASE_URL` when the API is hosted somewhere other than the local development URL (`https://localhost:7083/api`), then restart Next.js.

| Module | API operations |
| --- | --- |
| `appointments.ts` | List/create appointments, update status and patient details, query available slots and slot count |
| `clinic.ts` | Read and save clinic settings |
| `notifications.ts` | List queued notifications |
| `types.ts` | Shared API contract types |
| `formatters.ts` | Date and time display helpers |

`dotnetHealthCheck.ts` calls `GET /testing` through the same HTTP client. Normal requests have a 12 second timeout. The startup health check allows up to 60 seconds for the server to wake up. The root layout waits for `success: true` before showing the app and retries after 5 seconds when a check fails.

For Render, set `NEXT_PUBLIC_DOTNET_API_BASE_URL` to your deployed API base URL including `/api`, for example `https://your-service.onrender.com/api`. Rebuild the Next.js app after changing this public variable.

The browser calls the API directly. For local HTTPS, trust the .NET development certificate and configure ASP.NET Core CORS to allow the Next.js origin (usually `http://localhost:3000`).
