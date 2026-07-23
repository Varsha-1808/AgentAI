# 🚀 CareerPilot AI

**Agentic AI Career Guidance and Opportunity Management Platform**

CareerPilot AI is a full-stack web application that helps students and early-career professionals navigate their career journey using AI-powered agents. The platform provides personalized opportunity recommendations, resume analysis, application tracking, and deadline management.

---

## ✨ Features

### 🤖 Three AI Agent Architecture

| Agent | Purpose | Capabilities |
|-------|---------|-------------|
| **Career Agent** | Matches users with opportunities | Skill-based matching, gap analysis, personalized recommendations, actionable next steps |
| **Resume Agent** | Analyzes and improves resumes | ATS-style scoring, keyword extraction, section-by-section suggestions, improved summary generation |
| **Notification Agent** | Manages deadline reminders | Email/WhatsApp notifications, deadline tracking, simulated delivery in demo mode |

### 📋 Core Features

- **User Authentication** — Secure JWT-based registration and login
- **Career Profile** — Comprehensive profile with skills, preferences, and career goals
- **Opportunity Discovery** — Search, filter, and browse 24+ curated opportunities
- **AI Recommendations** — Personalized opportunity matching with detailed explanations
- **Resume Analyzer** — Upload or paste your resume for instant ATS-style analysis
- **Application Tracker** — Kanban-style board to manage job applications
- **Calendar View** — Monthly calendar showing deadlines and scheduled events
- **Dashboard** — Overview of career progress, stats, and upcoming actions
- **Admin Panel** — Manage opportunities, users, and notifications
- **Demo Mode** — Full functionality without any external services

---

## 🛠 Technology Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 | UI framework |
| Vite | Build tool and dev server |
| React Router v6 | Client-side routing |
| Tailwind CSS | Utility-first styling |
| Axios | HTTP client |
| Lucide React | Icon library |
| Recharts | Dashboard charts |
| React Hot Toast | Notification toasts |

### Backend
| Technology | Purpose |
|-----------|---------|
| Node.js | Runtime |
| Express 4 | Web framework |
| MongoDB Atlas | Database (optional in demo mode) |
| Mongoose | ODM |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Multer | File uploads |
| express-validator | Input validation |
| Helmet | Security headers |
| express-rate-limit | Rate limiting |

### Optional Integrations
| Service | Purpose |
|---------|---------|
| Google Gemini API | AI-powered analysis |
| Meta WhatsApp Cloud API | WhatsApp notifications |
| Resend | Email notifications |

---

## 📁 Project Structure

```
careerpilot-ai/
├── package.json              # Root workspace config
├── README.md
├── .gitignore
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx           # App entry point
│       ├── App.jsx            # Routes configuration
│       ├── index.css          # Global styles
│       ├── components/        # Reusable UI components
│       ├── context/           # React context providers
│       ├── layouts/           # Page layouts
│       ├── pages/             # Page components
│       ├── services/          # API service layer
│       ├── utils/             # Utility functions
│       └── data/              # Demo data
└── backend/
    ├── package.json
    ├── .env.example
    └── src/
        ├── app.js             # Express app setup
        ├── server.js          # Server entry point
        ├── config/            # Database config
        ├── middleware/        # Auth, validation, error handling
        ├── models/            # Mongoose schemas
        ├── controllers/       # Route handlers
        ├── routes/            # API routes
        ├── services/          # Business logic (AI agents)
        ├── utils/             # Helper functions
        ├── data/              # Seed data and demo store
        ├── scripts/           # Seed and test scripts
        └── uploads/           # Resume uploads
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **MongoDB** (optional — not needed in demo mode)

### 1. Clone and Install

```bash
cd careerpilot-ai
npm install
```

### 2. Configure Environment

```bash
# Copy the example env file
cp backend/.env.example backend/.env
```

Ensure `DEMO_MODE=true` is set in `backend/.env` (it is by default).

### 3. Seed Demo Data

```bash
npm run seed
```

### 4. Start Development Servers

```bash
npm run dev
```

### 5. Open the Application

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

---

## 🎭 Demo Mode

CareerPilot AI ships with a fully functional **Demo Mode** that requires no external services.

When `DEMO_MODE=true` (default):

| Feature | Behavior |
|---------|----------|
| Database | In-memory store (resets on restart) |
| Authentication | Fully functional with JWT |
| Opportunities | 24+ pre-seeded records |
| AI Recommendations | Deterministic local algorithm |
| Resume Analysis | Rule-based local analysis |
| Notifications | Simulated delivery with logging |
| Dashboard | Live computed statistics |

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@careerpilot.demo` | `DemoAdmin123!` |
| **User** | `demo@careerpilot.demo` | `DemoUser123!` |

> ⚠️ These credentials are for demonstration only. Change them in production.

---

## 🗄 MongoDB Atlas Setup

To use persistent data storage:

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a database user and get the connection string
3. Update `backend/.env`:

```env
DEMO_MODE=false
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/careerpilot?retryWrites=true&w=majority
```

4. Run the seed script:

```bash
npm run seed
```

---

## 🤖 Google Gemini API Setup

To enable AI-powered recommendations and resume analysis:

1. Get an API key from [Google AI Studio](https://aistudio.google.com/)
2. Update `backend/.env`:

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```

The application gracefully falls back to local algorithms when Gemini is unavailable.

---

## 📱 WhatsApp Setup (Optional)

To enable WhatsApp notifications:

1. Set up a [Meta Business Account](https://business.facebook.com/)
2. Configure WhatsApp Cloud API in the Meta Developer Portal
3. Update `backend/.env`:

```env
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WHATSAPP_VERIFY_TOKEN=your_verify_token
WHATSAPP_API_VERSION=v17.0
```

---

## 📧 Resend Email Setup (Optional)

To enable email notifications:

1. Create an account at [Resend](https://resend.com/)
2. Get your API key
3. Update `backend/.env`:

```env
RESEND_API_KEY=your_api_key
EMAIL_FROM=CareerPilot AI <your-email@yourdomain.com>
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend and backend concurrently |
| `npm run dev:frontend` | Start frontend only |
| `npm run dev:backend` | Start backend only |
| `npm run seed` | Seed the database with demo data |
| `npm run build` | Build the frontend for production |
| `npm run start` | Start the backend in production mode |
| `npm run smoke-test` | Run API smoke tests |

---

## 🔌 API Endpoints

All endpoints are prefixed with `/api/v1`.

### Health
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | — | API health check |

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | — | Register new user |
| POST | `/auth/login` | — | Login user |
| GET | `/auth/me` | ✅ | Get current user |

### Profile
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/profile/me` | ✅ | Get user profile |
| PUT | `/profile/me` | ✅ | Update user profile |

### Opportunities
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/opportunities` | — | List opportunities (with filters) |
| GET | `/opportunities/:id` | — | Get single opportunity |
| POST | `/opportunities` | 🔒 Admin | Create opportunity |
| PUT | `/opportunities/:id` | 🔒 Admin | Update opportunity |
| DELETE | `/opportunities/:id` | 🔒 Admin | Delete opportunity |

### Recommendations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/recommendations/generate` | ✅ | Generate AI recommendations |
| GET | `/recommendations` | ✅ | Get user recommendations |

### Applications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/applications` | ✅ | List user applications |
| POST | `/applications` | ✅ | Create application |
| PATCH | `/applications/:id` | ✅ | Update application |
| DELETE | `/applications/:id` | ✅ | Delete application |

### Resume Analysis
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/resume/analyze` | ✅ | Analyze resume |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/notifications/test` | ✅ | Test notification |
| POST | `/notifications/process-deadlines` | 🔒 Admin | Process deadline reminders |
| GET | `/notifications/logs` | ✅ | Get notification logs |

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/dashboard` | ✅ | Get dashboard data |

**Query Parameters for `/opportunities`:**
- `search` — Full-text search
- `type` — Filter by opportunity type
- `location` — Filter by location
- `remote` — Filter remote-only (`true`)
- `skill` — Filter by skill
- `sort` — Sort field (`deadline`, `postedDate`, `title`)
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 12)

---

## 📸 Screenshots

> Screenshots can be added here after running the application.

| Page | Description |
|------|-------------|
| Landing | Hero section with feature cards |
| Dashboard | Career overview and statistics |
| Opportunities | Searchable opportunity grid |
| Resume Analyzer | Upload and analysis results |
| Applications | Kanban application tracker |
| Calendar | Monthly deadline view |
| Profile | Comprehensive career profile |
| Admin | Opportunity management panel |

---

## 🔒 Security Notes

- Passwords are hashed using bcryptjs (10 salt rounds)
- JWT tokens expire after 7 days (configurable)
- Security headers set via Helmet
- CORS restricted to frontend URL
- Auth routes are rate-limited (20 requests per 15 minutes)
- File uploads validated for type and size
- Input validated using express-validator
- Password hashes never returned in API responses
- Demo credentials are clearly marked and should be changed in production
- No production secrets are hardcoded

---

## ⚠️ Known Limitations

- **Demo Mode**: Data resets when the backend restarts
- **File Parsing**: PDF and DOCX parsing requires text extraction (basic support via text input)
- **Calendar**: Uses a simple custom calendar component
- **Real-time Updates**: No WebSocket support; data refreshes on navigation
- **Search**: Demo mode uses basic string matching; MongoDB mode uses text indexes
- **AI Analysis**: Without Gemini API, uses deterministic local algorithms

---

## 🔮 Future Improvements

- [ ] WebSocket integration for real-time notifications
- [ ] PDF/DOCX text extraction libraries
- [ ] OAuth2 social login (Google, LinkedIn)
- [ ] Advanced analytics dashboard
- [ ] Interview preparation module
- [ ] Networking/mentorship features
- [ ] Mobile application (React Native)
- [ ] Automated testing suite (Jest, Cypress)
- [ ] Docker containerization
- [ ] CI/CD pipeline

---

## 🔧 Troubleshooting

### `npm install` fails
- Ensure Node.js >= 18 is installed: `node --version`
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`, then retry

### Backend won't start
- Check `backend/.env` exists and has valid values
- Ensure `DEMO_MODE=true` if not using MongoDB
- Check port 5000 is available

### Frontend won't start
- Check `frontend/.env` exists with `VITE_API_URL`
- Ensure port 5173 is available
- Run `npm run dev:frontend` separately to see errors

### MongoDB connection fails
- Verify `MONGODB_URI` in `backend/.env`
- Check MongoDB Atlas network access (whitelist your IP)
- Ensure `DEMO_MODE=false` when using MongoDB

### API returns 401
- Token may have expired; try logging in again
- Check that the Authorization header is being sent
- Verify `JWT_SECRET` matches between sessions

### Build fails
- Run `npm run dev:frontend` first to check for errors
- Check for missing dependencies: `npm install`
- Review console output for specific error messages

---

## 📄 License

This project is created for demonstration and educational purposes.

---

<div align="center">

**Built with ❤️ using React, Express, and AI**

*CareerPilot AI — Navigate Your Career with Confidence*

</div>
