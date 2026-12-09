# CampusOrbit – Engineering College Academic Portal

A student-first academic portal with protected academic APIs and an offline development preview.

## Stack
- Frontend: React + Vite + Tailwind CSS + React Router + Axios + Framer Motion + Recharts + Lucide
- Backend: Node.js + Express + MongoDB/Mongoose
- Authentication: JWT + bcryptjs with Student, Faculty and Admin roles

## Requirements
- Node.js LTS and npm
- MongoDB local installation or MongoDB Atlas connection string

## Run the frontend
```bash
cd client
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## Run the backend
In a second PowerShell terminal:
```powershell
cd .\server
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```
The API runs on http://localhost:5000. Test `http://localhost:5000/api/health`. If MongoDB is unavailable, the health endpoint still responds; database-backed routes return `503`. Check database readiness at `/api/ready`.

Edit `server/.env` and set `MONGODB_URI` to the connection string copied from Atlas. An Atlas URI has this shape:
```text
mongodb+srv://<database-user>:<url-encoded-password>@<cluster-host>/campusorbit?retryWrites=true&w=majority
```
URL-encode special characters in the database username and password separately. Keep the actual credentials only in `server/.env`; this file is ignored by Git. The API stays available for health checks if MongoDB is disconnected.

## Student portal access
- **Student preview** is available from the sign-in screen and uses fictional, clearly labelled development records. Preview data is never substituted for a real account's records.
- Real sign-in uses `POST /api/auth/login` and JWT-protected APIs. Student accounts are provisioned with `npm run provision:user`; there is no public self-registration route.
- `GET /api/academics/me` returns only the authenticated Student's profile and academic data. Attendance, IA marks, results, notices, assignments, calendar, fees and reports are read-only to Students.
- Faculty/Admin can publish academic records through `POST /api/academics/records/:resource`; the resource is one of `attendance`, `subjects`, `internal-assessments`, `results`, `timetable`, `notices`, `calendar`, `assignments`, or `fees`.
- `GET /api/students/me` and profile photo routes are student-only. Listing or creating student records requires an authenticated Admin account.
- `POST /api/auth/change-password` changes the current user's password and invalidates their previous JWTs. `PUT /api/students/me/avatar` accepts JPEG/PNG/WebP images smaller than 1 MB.
- CSV downloads: `/api/academics/me/reports/attendance.csv`, `/api/academics/me/reports/marks.csv`, and `/api/academics/me/reports/marksheet.csv`.
- Student helpdesk tickets can be submitted and viewed at `/api/academics/me/helpdesk`.
- Set a strong private `JWT_SECRET` in `server/.env`. Never put database credentials or real student records in the client or demo data.
- The provisioning command can create a basic Student profile when the requested USN does not exist. The password is entered without terminal echo.

For an Atlas SRV DNS failure, test Node's SRV resolver and Windows DNS separately from the backend folder:
```powershell
node -p "require('node:dns').getServers()"
node -e "require('node:dns').promises.resolveSrv('_mongodb._tcp.<cluster-host>').then(console.log).catch(console.error)"
Get-DnsClientServerAddress -AddressFamily IPv4
Resolve-DnsName -Name "_mongodb._tcp.<cluster-host>" -Type SRV
```
Replace `<cluster-host>` with the host portion of your Atlas URI. The backend uses Node's normal DNS resolver and does not change Windows DNS settings or install resolver overrides. If Node reports an unusable loopback resolver while Windows DNS resolves successfully, correct the Windows/VPN/DNS-proxy configuration or Node runtime environment before retrying Atlas; do not hardcode DNS or MongoDB IP addresses.

## Demo UI
The frontend includes clearly labelled fictional records for development preview, notifications, assignments, academic calendar, analytics, fee summaries and helpdesk previews. Global search, a dark/light theme toggle, profile photo upload, password change, and CSV reports are available. Real sign-in uses protected API data; academic records should be published to MongoDB before being shown to students.

## Project layout
- `client/` React UI
- `server/` Express API with routes, controllers, middleware, models and config

Never commit `.env` or real student data to Git.
