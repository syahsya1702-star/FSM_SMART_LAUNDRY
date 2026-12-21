FSM Puncak Perdana Smart Laundry - Separated Source Files

Structure:

src/App.tsx                         Main app, navigation and shared state

src/pages/HomePage.tsx              Public landing page

src/pages/AuthPage.tsx              Student/admin sign-in and registration

src/pages/StudentPage.tsx           Student dashboard, booking and payment UI

src/pages/AdminPage.tsx             Admin dashboard and management UI

src/pages/DatabasePage.tsx          SQL/PHP code viewer page

src/components/SafeLaundryImage.tsx Reusable laundry image component

src/data.ts                         Images and initial sample data

src/data/databaseScripts.ts         SQL/PHP script strings used by the viewer

src/utils/getStatusBadgeStyle.ts    Machine/booking status styling

database/fsm_smart_laundry.sql      Standalone MySQL schema and seed data

backend/api_smart_laundry.php       Standalone PHP PDO API


Integration notes:
- These files preserve the structure and code from the uploaded single-file prototype.
- Put the contents under your existing React/Vite project's src folder (keeping the paths).
- Install the dependencies already used by the original project: react, lucide-react, recharts, and Tailwind CSS.
- The SQL and PHP files are separate backend/database artifacts; they are not imported as React components.
- This is a code separation, not a full backend integration. The current React app still uses its in-memory sample data unless API calls are added.
- Review database credentials and authentication before deployment. Do not use demo credentials in a real system.
