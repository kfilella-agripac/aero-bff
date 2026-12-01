# Aero Agripac - Flight Scheduling Frontend

Vue 3 + TypeScript + PrimeVue frontend for the Flight Scheduling System.

## Docker (Desarrollo Autónomo)

El repositorio incluye su propia configuración de Docker Compose para ejecutar el servidor de desarrollo Vite con hot-reload sin requerir Node.js instalado en el host:

```bash
# 1. Configurar variables (opcional, defaults: puerto 5173 apuntando al BFF en 8000)
cp .env.example .env

# 2. Levantar el frontend con Docker
docker compose up --build
```

- **Frontend:** http://localhost:5173 (hot-reload con polling para WSL2 y Linux)
- **API Backend:** Consume el API Gateway (BFF) configurado en `VITE_API_BASE_URL` (por defecto `http://localhost:8000/api`).


## Technology Stack

- **Framework**: Vue 3.5.13 (Composition API)
- **Build Tool**: Vite 6.0.5
- **Language**: TypeScript 5.7.2
- **UI Library**: PrimeVue 4.3.0
- **State Management**: Pinia 2.3.0
- **Data Fetching**: TanStack Query (Vue Query) 5.64.0
- **Forms**: VeeValidate 4.14.7 + Zod 3.24.1
- **Routing**: Vue Router 4.5.0
- **HTTP Client**: Axios 1.7.9
- **Date Utils**: date-fns 4.1.0
- **Styling**: Tailwind CSS 3.4.17

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on http://localhost:8000

### Installation

```bash
# Install dependencies
npm install

# Create .env file (already created)
# VITE_API_BASE_URL=http://localhost:8000/api
```

### Development

```bash
# Start development server
npm run dev

# App will be available at http://localhost:5173
```

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── api/              # API client and endpoint modules
│   ├── client.ts     # Axios instance with interceptors
│   ├── auth.ts       # Authentication endpoints
│   ├── schedules.ts  # Flight schedule endpoints
│   ├── dashboard.ts  # Dashboard statistics
│   ├── pilots.ts     # Pilot management
│   ├── aircraft.ts   # Aircraft management
│   └── farms.ts      # Farm data
├── components/       # Reusable Vue components
│   └── layout/       # Layout components
├── composables/      # Vue composables (custom hooks)
├── stores/           # Pinia state management
│   ├── auth.ts       # Authentication store
│   └── ui.ts         # UI state (sidebar, etc.)
├── types/            # TypeScript type definitions
│   ├── common.ts     # Common types
│   ├── pilot.ts      # Pilot types
│   ├── aircraft.ts   # Aircraft types
│   ├── schedule.ts   # Schedule types
│   ├── dashboard.ts  # Dashboard types
│   └── api.ts        # API response types
├── utils/            # Utility functions
│   └── constants.ts  # Application constants
├── views/            # Page components (routes)
│   ├── auth/         # Login view
│   ├── dashboard/    # Dashboard view
│   ├── schedules/    # Schedule views
│   ├── documents/    # Document verification
│   ├── pilots/       # Pilot management
│   └── aircraft/     # Aircraft management
├── router/           # Vue Router configuration
│   └── index.ts      # Routes and navigation guards
├── App.vue           # Root component
└── main.ts           # Application entry point
```

## Features Implemented

### ✅ Core Infrastructure
- API client with authentication interceptors
- Pinia stores for auth and UI state
- Vue Router with role-based guards
- TanStack Query for data fetching
- PrimeVue theme configuration

### ✅ Authentication
- Login page with form validation
- Token-based authentication
- Auto-redirect on 401 errors
- Role-based access control

### ✅ Views
- **Dashboard**: Statistics cards, expired/expiring document alerts
- **Weekly Schedule**: Calendar view with validation status
- **Documents**: Pilot licenses and aircraft registrations with filters
- **Pilots**: List view with licenses
- **Aircraft**: List view with registration status

### ✅ Layout
- Responsive dashboard layout
- Sidebar navigation
- Top navbar with user info and logout
- Mobile-friendly sidebar toggle

## API Integration

All API calls go through the centralized Axios client (`src/api/client.ts`) which:
- Adds auth token to requests
- Handles 401 errors (auto logout)
- Configures base URL from environment

Endpoints are organized by domain in separate files under `src/api/`.

## Authentication Flow

1. User enters credentials on login page
2. App calls `/api/login` endpoint
3. Token is stored in localStorage
4. Token is added to all subsequent requests
5. On 401, user is logged out and redirected to login

## State Management

### Auth Store (`stores/auth.ts`)
- User data
- Authentication status
- Login/logout functions
- Role checks (isAdmin, isPilot, isMechanic)

### UI Store (`stores/ui.ts`)
- Sidebar visibility
- Page title
- Breadcrumbs

## Testing the Frontend

### 1. Create Admin User

First, create an admin user in the backend:

```bash
cd aero-back
php artisan tinker

# In tinker:
$user = App\Models\User::create([
    'name' => 'Admin User',
    'email' => 'admin@example.com',
    'password' => Hash::make('password'),
    'role' => 'admin'
]);

$user->generateApiToken();
# Copy the token
```

### 2. Login

- Go to http://localhost:5173/login
- Email: admin@example.com
- Password: password

### 3. Test Features

- **Dashboard**: View statistics and document alerts
- **Weekly Schedule**: Navigate through weeks, view schedules
- **Documents**: Browse pilot licenses and aircraft registrations
- **Pilots**: View pilot list
- **Aircraft**: View aircraft list

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Next Steps (Future Enhancements)

- [ ] Schedule creation/edit dialog
- [ ] Bulk schedule import
- [ ] Advanced filtering and search
- [ ] Export to CSV/PDF
- [ ] Real-time notifications
- [ ] Mobile app version

## Documentation

See `/FRONTEND_SETUP_GUIDE.md` for detailed implementation guide and code examples.

See `aero-back/FLIGHT_SCHEDULE_BACKEND.md` for complete API documentation.

## Development Notes

- All components use Vue 3 Composition API with `<script setup>`
- TypeScript strict mode enabled
- PrimeVue components for all UI elements
- TanStack Query for all data fetching (no manual state management)
- Form validation with VeeValidate + Zod
- Date formatting with date-fns

## Troubleshooting

### Backend Connection Issues

If you see API errors, check:
1. Backend is running: `php artisan serve`
2. Database is migrated: `php artisan migrate`
3. `.env` file has correct `VITE_API_BASE_URL`

### Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

## License

Proprietary - Aero Agripac
