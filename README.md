<p align="center">
  <img src="public/assets/icons/logo-full-brand.svg" alt="DataNest Logo" width="220" />
</p>

<h1 align="center">DataNest — Cloud File Storage & Management Platform</h1>

<p align="center">
  A full-stack Google Drive clone for uploading, organizing, and sharing files — built with Next.js 16, Appwrite, and TypeScript.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.2-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Appwrite-Cloud-F02E65?logo=appwrite" alt="Appwrite" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node-%E2%89%A5%2024.19-339933?logo=node.js" alt="Node.js" />
</p>

---

## 📋 Overview

**DataNest** is a cloud file storage web application that replicates the core experience of Google Drive. Users can sign up, upload any type of file, browse files by category, rename or delete files, share them with other users via email, search across all their files, and track their storage usage — all through a polished, responsive interface.

The entire backend (authentication, database, and file storage) is powered by **Appwrite Cloud**, making the architecture fully serverless. The frontend is built with **Next.js 16 App Router** using React Server Components and Server Actions — there is no separate REST API server. Every data mutation (upload, rename, delete, share) is handled through Next.js Server Actions that communicate directly with Appwrite's SDK.

**Who is this for?** Developers studying full-stack Next.js patterns, anyone evaluating modern serverless architectures, or recruiters looking at a production-grade portfolio project that demonstrates real file management, authentication, and sharing workflows.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Email OTP Authentication** | Passwordless sign-up and sign-in using Appwrite's email OTP tokens. A 6-digit code is sent to the user's email for verification. |
| **File Upload (Drag & Drop)** | Upload files via a drag-and-drop zone or file picker. Supports any file type up to **50 MB** per file. Multiple simultaneous uploads with real-time progress indicators. |
| **File Download** | Download any uploaded file directly from Appwrite Storage via generated download URLs. |
| **File Rename** | Rename any file you own through a modal dialog, preserving the original extension. |
| **File Delete** | Delete files with a confirmation dialog. Removes both the Appwrite Storage object and the database document. |
| **File Sharing** | Share files with other users by entering their email addresses. Shared files appear in the recipient's file listings. |
| **Global Search** | Real-time, debounced search (300ms) across all file names. Results appear in a dropdown overlay with thumbnails and timestamps. |
| **Sort & Filter** | Sort files by date created (newest/oldest), name (A-Z/Z-A), or size (largest/smallest). |
| **Category Browsing** | Browse files by type: Documents, Images, Media (video + audio), and Others. Each category has its own dedicated page. |
| **Storage Usage Dashboard** | Dashboard homepage with a radial chart showing total storage used out of a **2 GB** quota, broken down by file category. |
| **Recent Files** | Dashboard displays the 10 most recently uploaded files with quick access. |
| **File Details Modal** | View file metadata: format, size, owner name, and last modified date. |
| **File Type Thumbnails** | Automatic thumbnail rendering — images show actual previews; documents, videos, and audio show type-specific icons. |
| **Responsive Design** | Fully responsive layout with a collapsible sidebar on desktop, a slide-out sheet navigation on mobile, and adaptive grid layouts. |
| **Session Management** | Secure HTTP-only cookie-based sessions with sign-out functionality. |

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| [Next.js 16](https://nextjs.org/) | React framework — App Router, Server Components, Server Actions |
| [React 19](https://react.dev/) | UI library |
| [TypeScript 5](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first styling |
| [Shadcn UI](https://ui.shadcn.com/) | Pre-built, accessible component primitives (Dialog, DropdownMenu, Sheet, Select, AlertDialog, InputOTP, etc.) |
| [Base UI](https://base-ui.com/) | Headless UI components |
| [Lucide React](https://lucide.dev/) | Icon library |
| [Recharts](https://recharts.org/) | Radial bar chart for storage usage visualization |
| [React Dropzone](https://react-dropzone.js.org/) | Drag-and-drop file upload |
| [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | Form handling with schema validation |
| [use-debounce](https://github.com/xnimorz/use-debounce) | Debounced search input |
| [Sonner](https://sonner.emilkowal.dev/) | Toast notifications |
| [Inter (Google Font)](https://fonts.google.com/specimen/Inter) | Primary typeface |

### Backend & Infrastructure

| Technology | Purpose |
|---|---|
| [Appwrite Cloud](https://appwrite.io/) | Backend-as-a-Service — handles authentication, database, and file storage |
| [node-appwrite SDK](https://github.com/appwrite/sdk-for-node) | Server-side Appwrite client for Node.js |
| Next.js Server Actions | All data mutations (upload, rename, delete, share) — no REST API needed |

---

## 🏗️ Architecture / How It Works

DataNest follows a **serverless full-stack** architecture. There is no separate backend server — Next.js Server Actions communicate directly with Appwrite Cloud.

### Data Flow: File Upload

1. User drops a file onto the drag-and-drop zone or selects via file picker
2. The client-side `FileUploader` component validates the file size (≤ 50 MB)
3. A Next.js **Server Action** (`uploadFile`) is invoked
4. The server action uploads the raw file buffer to **Appwrite Storage** (bucket)
5. A document is created in the **Appwrite Database** (files collection) with metadata: name, type, extension, size, URL, owner ID, and shared users
6. The page revalidates and the new file appears in the UI

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser (Next.js Client)"]
        A[React Components] --> B[Server Actions]
    end

    subgraph Server["⚙️ Next.js Server"]
        B --> C[node-appwrite SDK]
    end

    subgraph Appwrite["☁️ Appwrite Cloud"]
        C --> D[(Database)]
        C --> E[🗄️ Storage Bucket]
        C --> F[🔐 Auth]
    end

    D -- File metadata --> C
    E -- File binary --> C
    F -- Sessions / OTP --> C
    C --> B
    B --> A
```

### Authentication Flow

1. User enters email → Server Action sends an OTP via Appwrite's `createEmailToken`
2. User enters the 6-digit OTP → Server Action calls `createSession` to verify
3. A session secret is stored as an **HTTP-only, secure cookie** (`appwrite-session`)
4. On every authenticated page load, the root layout reads the cookie and validates the session via `createSessionClient`

---

## 📁 Project Structure

```
data-nest/
├── app/
│   ├── (auth)/                    # Auth route group (no sidebar/header)
│   │   ├── layout.tsx             # Split-screen auth layout (branding + form)
│   │   ├── sign-in/page.tsx       # Sign-in page
│   │   └── sign-up/page.tsx       # Sign-up page
│   ├── (root)/                    # Authenticated route group
│   │   ├── layout.tsx             # Main app layout (sidebar + header + auth guard)
│   │   ├── page.tsx               # Dashboard — storage chart + recent files
│   │   └── [type]/page.tsx        # Dynamic category page (documents, images, media, others)
│   ├── globals.css                # Tailwind config, custom utilities, design tokens
│   └── layout.tsx                 # Root HTML layout (fonts, metadata)
│
├── components/
│   ├── ActionDropDown.tsx          # Per-file actions menu (rename, details, share, download, delete)
│   ├── ActionModalContent.tsx      # Modal content for file details & share input
│   ├── AuthForm.tsx                # Unified sign-in / sign-up form with Zod validation
│   ├── Card.tsx                    # File card — thumbnail, name, size, owner, actions
│   ├── Chart.tsx                   # Radial bar chart for storage usage (Recharts)
│   ├── FileUploader.tsx            # Drag-and-drop upload zone with progress preview
│   ├── FormattedDateTime.tsx       # Date/time display helper
│   ├── Header.tsx                  # Top bar — search, upload button, sign out
│   ├── MobileNavigation.tsx        # Slide-out mobile navigation sheet
│   ├── OTPModal.tsx                # 6-digit OTP verification modal
│   ├── Search.tsx                  # Global debounced search with results dropdown
│   ├── Sidebar.tsx                 # Desktop sidebar — navigation + user info
│   ├── Sort.tsx                    # Sort dropdown (date, name, size)
│   ├── Thumbnail.tsx               # File thumbnail — image preview or type icon
│   └── ui/                         # Shadcn UI component primitives
│
├── constants/
│   └── index.ts                    # Nav items, action items, sort options, upload limits
│
├── lib/
│   ├── actions/
│   │   ├── file.actions.ts         # Server Actions: upload, getFiles, rename, delete, share, getTotalSpaceUsed
│   │   └── user.action.ts          # Server Actions: createAccount, signIn, signOut, verifyOTP, getCurrentUser
│   ├── appwrite/
│   │   ├── config.ts               # Appwrite environment variable mapping
│   │   └── index.ts                # Appwrite client factories (session client + admin client)
│   └── utils.ts                    # File type detection, URL builders, size formatters, dashboard helpers
│
├── types/
│   └── index.d.ts                  # Global TypeScript declarations (File, User, Action interfaces)
│
├── public/assets/
│   ├── icons/                      # 45 SVG icons + GIF loader (file types, UI actions, branding)
│   └── images/                     # Static images (auth page illustration, sidebar art)
│
├── tailwind.config.ts              # Custom color palette, shadows, animations
├── next.config.ts                  # Image domains, server action body size (100 MB), TypeScript config
├── package.json                    # Dependencies and scripts
└── .nvmrc                          # Node.js version pin: v24.19.0
```

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version |
|---|---|
| **Node.js** | ≥ 24.19.0 (see `.nvmrc`) |
| **npm** | Comes with Node.js |
| **Appwrite Cloud account** | [Sign up free](https://cloud.appwrite.io/) |

### 1. Clone the repository

```bash
git clone https://github.com/Nisarga717/File-storage-platform.git
cd File-storage-platform
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Appwrite

1. Create a new project in [Appwrite Cloud](https://cloud.appwrite.io/)
2. Create a **Database** with two collections:

   **`users` collection** — fields:
   | Field | Type |
   |---|---|
   | `fullName` | String |
   | `email` | String |
   | `avatar` | String (URL) |
   | `accountId` | String |

   **`files` collection** — fields:
   | Field | Type |
   |---|---|
   | `name` | String |
   | `type` | String (document / image / video / audio / other) |
   | `extension` | String |
   | `size` | Integer |
   | `url` | String (URL) |
   | `owner` | String (user document ID) |
   | `accountId` | String |
   | `users` | String[] (shared user emails) |
   | `bucketFileId` | String |

3. Create a **Storage Bucket** for file uploads
4. Generate an **API Key** with appropriate permissions (databases, storage, users)

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
# Appwrite Cloud endpoint
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1

# Your Appwrite project ID
NEXT_PUBLIC_APPWRITE_PROJECT=your_project_id

# Database ID
NEXT_PUBLIC_APPWRITE_DATABASE=your_database_id

# Collection IDs
NEXT_PUBLIC_APPWRITE_USERS_COLLECTION=users
NEXT_PUBLIC_APPWRITE_FILES_COLLECTION=files

# Storage bucket ID
NEXT_PUBLIC_APPWRITE_BUCKET=your_bucket_id

# Server-side API key (keep secret — never expose to client)
NEXT_APPWRITE_SECRET=your_appwrite_api_key
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📖 Usage

### Core User Flows

**1. Sign Up**
- Navigate to `/sign-up`
- Enter your full name and email
- Enter the 6-digit OTP sent to your email
- You're redirected to the dashboard

**2. Upload a File**
- Click the **Upload** button in the header (or drag-and-drop)
- Select one or more files (max 50 MB each)
- Files upload in parallel with real-time progress indicators

**3. Browse by Category**
- Use the sidebar to navigate: **Documents**, **Images**, **Media**, **Others**
- Each category page lists all matching files in a responsive grid

**4. Search for Files**
- Type in the search bar in the header
- Results appear instantly (debounced at 300ms) in a dropdown
- Click a result to jump to its category page

**5. Manage a File**
- Click the **⋮** (three dots) menu on any file card
- Choose: **Rename**, **Details**, **Share**, **Download**, or **Delete**

**6. Share a File**
- Open a file's **⋮** menu → **Share**
- Enter one or more email addresses
- Shared users will see the file in their own file listings

---

## 🔌 Server Actions Reference

DataNest uses Next.js Server Actions instead of traditional API routes. All mutations and queries are defined in `lib/actions/`.

### File Actions (`lib/actions/file.actions.ts`)

| Action | Parameters | Description |
|---|---|---|
| `uploadFile` | `{ file, ownerId, accountId, path }` | Uploads file to Appwrite Storage, creates a database document with metadata |
| `getFiles` | `{ types[], searchText?, sort?, limit? }` | Fetches files owned by or shared with the current user. Supports filtering by type, search, and sorting |
| `renameFile` | `{ fileId, name, extension, path }` | Updates the file name in the database |
| `updateFileUsers` | `{ fileId, emails[], path }` | Updates the list of users a file is shared with |
| `deleteFile` | `{ fileId, bucketFileId, path }` | Deletes the database document and the storage object |
| `getTotalSpaceUsed` | — | Calculates total storage used per category (image, document, video, audio, other) against a 2 GB quota |

### User Actions (`lib/actions/user.action.ts`)

| Action | Parameters | Description |
|---|---|---|
| `createAccount` | `{ fullName, email }` | Creates a new user document (if not existing) and sends an OTP |
| `signInUser` | `{ email }` | Looks up existing user and sends an OTP |
| `sendEmailOTP` | `{ email }` | Sends a one-time email verification token via Appwrite |
| `verifySecret` | `{ accountId, password }` | Verifies the OTP and creates an authenticated session cookie |
| `getCurrentUser` | — | Retrieves the currently authenticated user from the session cookie |
| `signOutUser` | — | Destroys the session and clears the cookie, redirects to sign-in |

---

## 🗄️ Database Schema

DataNest uses two Appwrite Database collections:

### Users Collection

| Field | Type | Description |
|---|---|---|
| `$id` | String (auto) | Unique document ID |
| `fullName` | String | User's display name |
| `email` | String | User's email address (used for login and sharing) |
| `avatar` | String | Avatar URL (defaults to placeholder) |
| `accountId` | String | Links to the Appwrite Auth account ID |

### Files Collection

| Field | Type | Description |
|---|---|---|
| `$id` | String (auto) | Unique document ID |
| `name` | String | File name with extension |
| `type` | String | Category: `document`, `image`, `video`, `audio`, or `other` |
| `extension` | String | File extension (e.g., `pdf`, `jpg`, `mp4`) |
| `size` | Integer | File size in bytes |
| `url` | String | Appwrite Storage view URL |
| `owner` | String | Document ID of the owning user |
| `accountId` | String | Appwrite Auth account ID of the owner |
| `users` | String[] | Email addresses of users the file is shared with |
| `bucketFileId` | String | Appwrite Storage file ID (for download/delete operations) |

### Relationships

```mermaid
erDiagram
    USERS {
        string id PK
        string fullName
        string email
        string avatar
        string accountId
    }
    FILES {
        string id PK
        string name
        string type
        string extension
        int size
        string url
        string owner FK
        string accountId
        string[] users
        string bucketFileId
    }
    USERS ||--o{ FILES : "owns"
    USERS }o--o{ FILES : "shared via email"
```

---

## 🧪 Testing

> **No test suite is currently implemented.** There are no test files, test configurations (Jest, Vitest, etc.), or testing dependencies in the project.

To add tests in the future, consider:
- **Vitest** for unit testing Server Actions and utility functions
- **Playwright** or **Cypress** for end-to-end testing of auth flows and file operations

---

## 🚢 Deployment

The project is configured for deployment on **Vercel** (the `.vercel` directory is in `.gitignore`, and the default Next.js deployment docs apply).

### Deploy to Vercel

1. Push the repository to GitHub
2. Import the project on [vercel.com](https://vercel.com)
3. Add all environment variables from `.env.local` to Vercel's Environment Variables settings
4. Deploy — Vercel auto-detects Next.js and builds accordingly

> **Note:** Ensure `NEXT_APPWRITE_SECRET` is set as a server-side environment variable (not prefixed with `NEXT_PUBLIC_`).

---

## 🗺️ Roadmap / Known Limitations

| Area | Status | Notes |
|---|---|---|
| Folder creation & nesting | ❌ Not implemented | Files are flat — no folder hierarchy |
| Trash / restore deleted files | ❌ Not implemented | Delete is permanent |
| File preview (PDF, video player) | ❌ Not implemented | Files open in a new tab via Appwrite's raw URL |
| Starred / favorite files | ❌ Not implemented | No bookmark functionality |
| Public share links | ❌ Not implemented | Sharing is email-based only, no public URLs |
| Storage quota enforcement | ⚠️ Display only | The 2 GB quota is shown on the dashboard chart but not enforced server-side |
| Total size on category pages | ⚠️ Hardcoded | The `[type]` page displays "Total: 0 MB" — not dynamically calculated |
| Dark mode | ⚠️ Partial | CSS variables for dark mode are defined but no toggle exists in the UI |
| OAuth (Google, GitHub) | ❌ Not implemented | Auth is email OTP only |
| File versioning | ❌ Not implemented | No version history |
| Batch operations | ❌ Not implemented | No multi-select for bulk delete/move |

---

## 🤝 Contributing

Contributions are welcome! To get started:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please ensure your code follows the existing patterns (Server Actions for mutations, Shadcn UI for components, Tailwind for styling).

---

## 📄 License

> **TODO:** No `LICENSE` file is present in the repository. Add a license (e.g., MIT, Apache 2.0) to clarify usage terms.

---

<p align="center">
  Built with ❤️ using Next.js, Appwrite & TypeScript
</p>
