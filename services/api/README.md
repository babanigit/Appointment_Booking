# .NET API service layer

All app data requests go through `http.ts`. Set `NEXT_PUBLIC_DOTNET_API_BASE_URL` when the API is hosted somewhere other than the local development URL (`https://localhost:7083/api`), then restart Next.js.

| Module | API operations |
| --- | --- |
| `appointments.ts` | List/create appointments, update status and patient details, query available slots and slot count |
| `clinic.ts` | Read and save clinic settings |
| `notifications.ts` | List queued notifications |
| `types.ts` | Shared API contract types |
| `formatters.ts` | Date and time display helpers |

`dotnetHealthCheck.ts` calls `GET /testing` through the same HTTP client. Requests are uncached, have a 12 second timeout, and throw `ApiError` with the HTTP status and API message when available.

The browser calls the API directly. For local HTTPS, trust the .NET development certificate and configure ASP.NET Core CORS to allow the Next.js origin (usually `http://localhost:3000`).
