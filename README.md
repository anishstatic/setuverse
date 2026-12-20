# Setuverse AI

**Setuverse AI** is a full-stack, agentic AI assistant platform built with **React**, **Node.js/Express**, **MongoDB**, **LangGraph**, and the **Model Context Protocol (MCP)**. It lets users create custom AI agents, chat with persistent conversation memory, analyze images with vision models, and automate real-world workflows across **Gmail**, **Google Calendar**, **Web Search**, and **Instagram**—with **Human-in-the-Loop (HITL)** approval before sensitive actions execute.

---

## Key Features

- **Authentication & Sessions:** Firebase Google Sign-In verified via `firebase-admin` on the backend, issuing HTTP-only JWT session cookies.
- **General Chat & Custom AI Agents:**
  - Chat directly with the default AI assistant (`/api/chat`) or create custom agents with tailored instructions and knowledge bases (`/api/agent`).
  - Persistent multi-turn memory stored in MongoDB using `@langchain/langgraph-checkpoint-mongodb`.
- **MCP Tool Ecosystem (`stdio` MCP Server):**
  - **Web Search (`web_search`):** Real-time internet search powered by Tavily.
  - **Vision / Image Analysis (`analyze_image`):** Upload images via Cloudinary and analyze/describe them using Google Gemini (`gemini-2.5-flash`).
  - **Gmail (`list_emails`, `send_email`):** Search/read inbox emails and send emails via Google OAuth2.
  - **Google Calendar (`list_calendar_events`, `create_calendar_event`):** View upcoming events and schedule new calendar events.
  - **Instagram Publishing (`published_instagram_post`):** Auto-generate captions/hashtags and publish images to connected Instagram Professional accounts via Meta Graph API.
- **Human-in-the-Loop (HITL) Approval:** Sensitive actions (`send_email`, `create_calendar_event`, `published_instagram_post`) pause the LangGraph workflow (`__interrupt__`) and display an approval card in the UI before executing.
- **Encrypted OAuth Token Storage:** Google and Instagram OAuth tokens are encrypted at rest in MongoDB using **AES-256-GCM**.
- **Credit System & Razorpay Billing:** Users start with `100` free credits, deduct credits per chat/agent execution, and can purchase **Pro (500 credits / ₹299)** or **Team (2,000 credits / ₹799)** plans via **Razorpay** with HMAC-SHA256 signature verification.

---

## System Architecture

```mermaid
flowchart LR
    User["User Browser (React + Vite + Redux)"] -->|HTTP + Cookies| API["Express API Server (:8000)"]
    User -->|Image Upload| Cloudinary["Cloudinary"]
    User -->|Google Sign-In| Firebase["Firebase Auth"]
    User -->|Checkout| Razorpay["Razorpay"]

    API -->|Verify ID Token| FirebaseAdmin["Firebase Admin"]
    API -->|Users, Agents, Integrations, Payments| MongoDB[("MongoDB")]
    API -->|Invoke / Resume Graph| LangGraph["LangGraph (Groq / Gemini)"]
    LangGraph -->|Checkpoints| MongoDB
    LangGraph -->|stdio MCP| MCP["MCP Server (server.js)"]

    MCP -->|Search| Tavily["Tavily API"]
    MCP -->|Vision| Gemini["Gemini Vision"]
    MCP -->|Mail & Calendar| GoogleAPIs["Google APIs"]
    MCP -->|Publish Media| MetaAPI["Meta Graph API"]
```

---

## Human-in-the-Loop (HITL) Agent Workflow

```mermaid
sequenceDiagram
    participant U as User (Home.jsx)
    participant B as Backend (/api/chat/agent)
    participant G as LangGraph (agentGraph.js)
    participant M as MCP Server (server.js)

    U->>B: Send prompt (+ optional Cloudinary imageUrl)
    B->>G: graph.invoke(message, thread_id)
    G->>G: chatNode decides tool call
    alt Read-only tool (web_search, list_emails, analyze_image)
        G->>M: Execute tool
        M-->>G: Tool result
        G-->>B: Final AI response
        B-->>U: Render assistant reply
    else Sensitive tool (send_email, create_calendar_event, published_instagram_post)
        G->>G: actionApprovalNode triggers interrupt()
        G-->>B: __interrupt__ payload
        B-->>U: Show Approval Card in UI
        U->>B: Approve or Reject (/api/chat/agent/resume)
        B->>G: resumeAgentGraph(approved)
        opt Approved
            G->>M: Execute tool with short-lived MCP JWT
            M-->>G: Execution confirmation
        end
        G-->>B: Final AI response
        B-->>U: Render result
    end
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, shadcn / Base UI, Redux Toolkit, React Router DOM, Axios, Lucide React, React Icons, Firebase Client SDK |
| **Backend** | Node.js (ESM), Express 5, Mongoose, MongoDB, JSON Web Tokens (`jsonwebtoken`), `cookie-parser`, `cors`, `dotenv` |
| **AI & Agents** | LangGraph, `@langchain/langgraph-checkpoint-mongodb`, `@langchain/groq`, `@langchain/google-genai`, `@langchain/tavily`, `@langchain/mcp-adapters`, `@modelcontextprotocol/server` |
| **Integrations & Payments** | Google APIs (`googleapis`), Meta Graph API (Instagram), Cloudinary, Razorpay |

---

## Project Structure

```text
setuverse/
├── backend/
│   ├── config/          # DB connection, AES-256-GCM encryption, Firebase, Google OAuth, Razorpay
│   ├── controllers/     # Auth, Agent, Chat, Integration, Payment controllers
│   ├── mcp/             # MCP adapter (langgraph-mcp.js) & stdio tool server (server.js)
│   ├── middleware/      # JWT cookie auth guard (protect.js)
│   ├── models/          # Mongoose schemas (User, Agent, Integration, Payment)
│   ├── routes/          # Express route definitions
│   ├── utils/           # chatGraph.js, agentGraph.js, deductCredits.js
│   └── index.js         # Express entry point
└── frontend/
    ├── public/          # Static assets
    └── src/
        ├── components/  # LoginForm & UI primitives (Button, Card, DropdownMenu, etc.)
        ├── features/    # Axios API wrappers (auth, agent, chat, integration, payment)
        ├── pages/       # Home, Login, Agents, CreateAgent, Integration, Pricing
        ├── redux/       # Redux store, userSlice, agentSlice
        ├── App.jsx      # Router & auth/agent bootstrap
        └── firebase.js  # Firebase client configuration
```

---

## Getting Started

### Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB** (Atlas or local instance)
- Accounts/keys for: **Firebase**, **Groq**, **Google AI Studio (Gemini)**, **Tavily**, **Cloudinary**, **Google Cloud OAuth** (Gmail + Calendar), **Meta Developer App** (for Instagram), and **Razorpay** (for payments).

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/setuverse.git
cd setuverse
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `backend/.env` file:
```env
PORT=8000
MONGODB_URI=your_mongodb_connection_string
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret
MCP_AUTH_SECRET=your_mcp_jwt_secret
ENCRYPTION_KEY=64_character_hex_string

GROQ_API_KEY=your_groq_api_key
GOOGLE_API_KEY=your_gemini_api_key
TAVILY_API_KEY=your_tavily_api_key

GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/integrations/google/callback

INSTAGRAM_APP_ID=your_meta_app_id
INSTAGRAM_APP_SECRET=your_meta_app_secret
INSTAGRAM_CONFIG_ID=your_facebook_login_config_id
INSTAGRAM_REDIRECT_URI=https://your-ngrok-or-domain/api/integrations/instagram/callback
INSTAGRAM_GRAPH_VERSION=v23.0

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Place your Firebase Admin service account JSON at `backend/serviceAccountKey.json` (make sure it is in `.gitignore` and **not** committed to GitHub).

Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
```

Create a `frontend/.env` file:
```env
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_SERVER_URL=http://localhost:8000
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
```

Start the frontend:
```bash
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## API Endpoints

| Group | Method & Path | Description |
| :--- | :--- | :--- |
| **Auth** | `POST /api/auth/login` | Verify Firebase token and set JWT cookie |
| | `GET /api/auth/me` | Get authenticated user profile & credits |
| | `GET /api/auth/logout` | Clear session cookie |
| **Agents** | `POST /api/agent` | Create a custom AI agent |
| | `GET /api/agent/all` | List user's agents |
| | `DELETE /api/agent/:id` | Delete an agent |
| **Chat** | `POST /api/chat` | Standard AI chat |
| | `POST /api/chat/agent` | Chat with a selected agent + MCP tools |
| | `POST /api/chat/agent/resume` | Approve or reject a pending HITL tool call |
| **Integrations** | `GET /api/integrations/all` | Get connected status for Gmail, Calendar, Instagram |
| | `GET /api/integrations/google/connect` | Start Google OAuth2 flow |
| | `GET /api/integrations/google/disconnect` | Remove Google connection |
| | `GET /api/integrations/instagram/connect` | Start Meta/Instagram OAuth flow |
| | `GET /api/integrations/instagram/disconnect` | Remove Instagram connection |
| **Payments** | `POST /api/payment/create` | Create a Razorpay order (`pro` / `team`) |
| | `POST /api/payment/verify` | Verify Razorpay signature and add credits |

---

## Security Checklist Before Pushing to GitHub

Make sure your `.gitignore` excludes all secrets and local files:
- `node_modules/`
- `.env`
- `backend/serviceAccountKey.json`
