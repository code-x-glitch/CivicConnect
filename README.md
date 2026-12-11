# CivicConnect

**A civic issue reporting and community engagement platform.**

CivicConnect is a full-stack web application designed to help citizens report local civic and infrastructure issues, track their progress, and engage with their community. Administrators can manage complaints, update their status, monitor activity, and manage user accounts through a dedicated dashboard.

The platform combines interactive maps, location-based reporting, image uploads, complaint tracking, and role-based access control to make civic issue management more transparent and accessible.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Roles](#application-roles)
- [Location and Map Features](#location-and-map-features)
- [Application Architecture](#application-architecture)
- [Database Overview](#database-overview)
- [Security](#security)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [Browser Permissions](#browser-permissions)
- [Testing Checklist](#testing-checklist)
- [Limitations and Future Improvements](#limitations-and-future-improvements)

---

## Project Overview

CivicConnect provides a centralized platform for reporting and managing civic issues such as:

- Damaged roads and potholes
- Waste management problems
- Water supply issues
- Streetlight problems
- Drainage and sanitation concerns
- Other local infrastructure issues

Citizens can submit complaints with descriptions, categories, photographs, addresses, and map locations. They can follow complaint progress and receive notifications when updates are made.

Administrators have access to management tools for reviewing complaints, assigning departments, updating statuses, monitoring reports, and managing user accounts.

## Key Features

### Citizen Features

- User registration and secure login.
- Citizen dashboard for viewing personal complaint activity.
- Submit civic complaints with titles, descriptions, categories, and addresses.
- Upload photographic evidence with a complaint.
- Select the complaint location using an interactive map.
- Automatically detect the current location using browser GPS permission.
- Move the location marker by dragging it.
- Click anywhere on the map to select a different location.
- Use the **Locate Me** control to return the marker to the detected GPS position.
- View submitted complaints and their reference information.
- Track complaint status and updates.
- Explore publicly available complaints.
- Support community complaints through voting.
- Receive and manage notifications.
- Edit profile information and account settings.

### Administrator Features

- Dedicated administrator dashboard.
- View and manage submitted complaints.
- Review individual complaint details.
- Update complaint status.
- Assign complaints to departments.
- Add complaint updates and administrative remarks.
- Manage complaint resolution information and supporting images.
- View complaint activity and analytics.
- View registered users.
- Suspend and reactivate user accounts.
- View user account information, including email addresses through an administrator-authorized database function.

### Public Features

- Public landing page.
- Explore publicly available complaints.
- View individual complaint details.
- Community map displaying public issues.
- Complaint status indicators on the map.
- About page and authentication pages.

---

## Technology Stack

### Frontend

- **React 19** – Component-based user interface.
- **TypeScript** – Type-safe application development.
- **Vite** – Development server and production build tooling.
- **React Router** – Application routing and protected routes.
- **Tailwind CSS v4** – Styling and utility classes.
- **Framer Motion** – UI animations and transitions.
- **Lucide React** – Interface icons.

### Maps and Location

- **Leaflet** – Interactive maps.
- **React Leaflet** – React integration for Leaflet.
- **OpenStreetMap** – Map tile provider.
- **Browser Geolocation API** – Current device location detection.

### Backend and Database

- **Supabase**
  - PostgreSQL database
  - Authentication
  - Storage
  - Row Level Security (RLS)
  - Database functions and triggers

### Additional Libraries

- **Recharts** – Data visualization and analytics.
- **React Hook Form** – Form management.
- **Zod** – Schema validation.
- **date-fns** – Date formatting and utilities.
- **clsx** – Conditional CSS class management.

---

## Application Roles

CivicConnect supports two main application roles.

### Citizen

Citizens can register, log in, submit civic complaints, select issue locations, upload evidence, track their reports, vote on public complaints, and manage their profiles.

### Administrator

Administrators can access management dashboards, review complaints, assign departments, update complaint progress, view analytics, and manage user account status.

Role permissions are enforced through the application's authentication and database security mechanisms.

---

## Location and Map Features

CivicConnect uses Leaflet and OpenStreetMap to provide interactive location-based functionality.

### Complaint Location Selection

The reporting form includes an interactive map that supports:

1. Automatic GPS location detection when permission is granted.
2. A blue location marker representing the selected reporting location.
3. Drag-and-drop marker positioning.
4. Map-click location selection.
5. A Locate Me control to return to the detected device location.

The final marker coordinates are submitted with the complaint.

### Community Map

The Community Map displays publicly available complaints using location markers. Markers use different visual indicators based on complaint status. Users can select a marker to view complaint information.

### Location Permissions

Location detection requires permission from the user's browser or device. If permission is denied or unavailable, users can select the location manually on the map.

---

## Application Architecture

The application is organized into reusable components, context providers, pages, services, and utility modules.

```text
src/
├── assets/
├── components/
│   ├── charts/
│   ├── complaints/
│   ├── layout/
│   ├── maps/
│   └── ui/
├── contexts/
│   ├── AuthContext.tsx
│   └── DataContext.tsx
├── hooks/
├── lib/
│   └── supabase.ts
├── pages/
│   ├── admin/
│   ├── citizen/
│   └── public/
├── routes/
│   └── guards.tsx
├── services/
├── types/
├── utils/
├── App.tsx
├── index.css
└── main.tsx
```

### Main Application Modules

| Module | Responsibility |
|---|---|
| `AuthContext` | Authentication, user sessions, and account access checks |
| `DataContext` | Complaint, profile, notification, and application data operations |
| `supabase.ts` | Supabase client configuration |
| `IssuesMap.tsx` | Community map and complaint location picker |
| `guards.tsx` | Protected route and role-based access checks |
| `pages/citizen/` | Citizen-facing application pages |
| `pages/admin/` | Administrator dashboard and management pages |
| `pages/public/` | Public pages and authentication screens |
| `types/` | Shared TypeScript types |
| `utils/` | Reusable utility functions |

---

## Database Overview

CivicConnect uses Supabase PostgreSQL for persistent application data.

The application uses the following main database tables:

| Table | Purpose |
|---|---|
| `profiles` | User profile information, roles, and account status |
| `departments` | Department information |
| `complaints` | Civic complaint records |
| `complaint_images` | Images associated with complaints |
| `complaint_votes` | Community votes on complaints |
| `complaint_updates` | Complaint progress and update history |
| `notifications` | User notifications |
| `admin_actions` | Administrative activity records |

Authentication credentials are managed by Supabase Auth. User profile information is maintained separately in the `profiles` table.

Database functions and triggers support operations such as account creation, access checks, and complaint-related functionality.

---

## Security

Security is an important part of CivicConnect.

The application uses multiple layers of protection:

- Supabase Authentication for user authentication and session management.
- Role-based access controls for citizen and administrator routes.
- Row Level Security (RLS) policies on application database tables.
- Database functions for privileged operations.
- Database triggers to protect sensitive account fields.
- Restrictions on unauthorized role and account-status changes.
- Active-account checks to prevent suspended users from continuing to access protected application functionality.
- Administrator-authorized access to sensitive user information.
- Client-side validation for complaint forms and uploaded files.

### Important Security Practices

- Never commit `.env` files.
- Never publish passwords, access tokens, or private credentials.
- Never expose the Supabase service-role key in frontend code.
- Do not rely only on frontend checks for authorization.
- Keep database RLS policies enabled and correctly configured.
- Restrict privileged database operations to authorized users.
- Review Storage access policies before making uploaded files publicly accessible.

The Supabase anon/public key is used by the frontend. Database permissions and RLS policies must enforce access restrictions.

---

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (a version compatible with the installed Vite toolchain)
- npm
- Git
- A configured Supabase project

### 1. Clone the Repository

```bash
git clone https://github.com/code-x-glitch/CivicConnect.git
```

### 2. Navigate to the Project

```bash
cd CivicConnect
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root and configure the Supabase credentials.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholder values with the credentials from your own Supabase project.

Do not commit the `.env` file to GitHub.

### 5. Run the Development Server

```bash
npm run dev
```

Vite will display a local development URL in the terminal. Open that URL in your browser.

---

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anon client key used by the frontend |

These variables must also be configured in the deployment provider.

Never add a Supabase service-role key or other private server credentials to frontend environment variables.

---

## Available Scripts

Run these commands from the project root.

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the local development server |
| `npm run build` | Run TypeScript build checks and create the production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint code checks |

The production build is generated in the `dist/` directory.

---

## Deployment

The frontend is deployed using Vercel, while Supabase provides the backend services.

### Frontend Deployment

1. Push the latest code to the GitHub repository.
2. Connect the repository to Vercel.
3. Configure the required environment variables in Vercel project settings.
4. Deploy the application.
5. Verify the deployment and test the live website.

The application uses Vite's production build output.

### Backend Deployment

Supabase provides the database, authentication, storage, database functions, and security policies.

A working deployment requires the Supabase database schema, required database functions and triggers, RLS policies, Storage configuration, and authentication settings to be configured correctly.

---

## Browser Permissions

CivicConnect uses browser location services for GPS-based complaint reporting.

For location detection to work:

- The browser must support the Geolocation API.
- The user must grant location permission.
- The website must run in a secure context, such as HTTPS, or on localhost during development.

If GPS access is unavailable, the map still supports manual location selection.

---

## Testing Checklist

Before a release, verify the following functionality.

### Authentication

- [ ] Citizen registration.
- [ ] Login and logout.
- [ ] Password recovery and reset.
- [ ] Protected routes.
- [ ] Role-based route access.
- [ ] Suspended-account access restrictions.

### Complaint Reporting

- [ ] Submit a complaint.
- [ ] Upload complaint photographs.
- [ ] Detect GPS location.
- [ ] Drag the location marker.
- [ ] Select a location by clicking the map.
- [ ] Use Locate Me.
- [ ] Verify the saved complaint coordinates.

### Citizen Dashboard

- [ ] View submitted complaints.
- [ ] View complaint details and updates.
- [ ] Vote on public complaints.
- [ ] Receive and read notifications.
- [ ] Update profile information.

### Administrator Dashboard

- [ ] View complaints.
- [ ] Review complaint details.
- [ ] Assign departments.
- [ ] Update complaint statuses.
- [ ] Add administrative updates.
- [ ] Review analytics.
- [ ] View user information.
- [ ] Suspend and reactivate accounts.

### Maps and Interface

- [ ] Public Community Map.
- [ ] Complaint markers and status indicators.
- [ ] Map interactions.
- [ ] Responsive layout.
- [ ] Mobile browser location permissions.

---

## Limitations and Future Improvements

Potential areas for future development include:

- Real-time complaint updates.
- More advanced analytics and reporting.
- Improved location search and address lookup.
- Better image optimization and storage management.
- More detailed administrative audit tools.
- Additional accessibility improvements.
- Expanded mobile experience.
- Automated testing and monitoring.

These are potential enhancements and should not be interpreted as features already implemented.

---

## Third-Party Services and Attributions

- **Supabase** – Backend infrastructure, database, authentication, and storage.
- **OpenStreetMap** – Map data and map tiles.
- **Vercel** – Frontend hosting and deployment.

Please follow the usage policies and attribution requirements of the respective services.

---

## License

No open-source license has been specified for this project. Unless a license is added to the repository, all rights remain with the project owner.

---

**CivicConnect — Making civic reporting more accessible, transparent, and community-driven.**