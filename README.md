## Socialize (Gen Z Social Platform)


<img width="1470" height="836" alt="Screenshot 2026-12-05 at 11 31 17 PM" src="https://github.com/user-attachments/assets/7c8d4927-d2c6-44d2-b629-ba212b4141a5" />

*Socialize is a Gen Z social media platform where people share photos, text posts and polls, post 24-hour stories, follow friends, comment, like, save and get notified. The backend (Node.js / Express) handles authentication, validation, uploads, feeds and notifications on MongoDB. The frontend (Next.js 14) delivers a polished desktop and mobile UI with optimistic updates, dark mode and email or Google sign-in. Every piece of content, limit and legal page is served from the backend and database, so nothing user-facing is hardcoded.*

## Full App Flow Inshort
A user signs up with email or Google, the backend verifies them and returns a JWT, the frontend stores it and attaches it to every request, posts and stories are saved to MongoDB (images go to Cloudinary), friends see them in their feed, and likes, comments and requests create notifications that show up in the app.

## Demo Credentials

Run the seed script (see [Demo Data](#demo-data)) to get 15 realistic accounts. Every demo account shares one password:

- **Email:** `aarav@example.com` (also `ananya@example.com`, `meera@example.com`, `kabir@example.com` and others)
- **Password:** `Socialize@123`

Or register your own account, or continue with Google.

## Features Implemented
- Email and password authentication, plus Google sign-in (the Google ID token is verified server-side).
- Posts with text, photos and polls (2 to 4 options, timed, one vote per person), edit and delete.
- 24-hour stories with auto-expiry (MongoDB TTL index) and a full-screen story viewer.
- Comments with edit, delete and likes, plus likes, a "who liked this" list and saved posts.
- Friends system: send, accept, decline and cancel requests, unfriend, suggestions and a friends-only feed.
- Notifications for likes, comments, poll votes and friend activity (refreshed by polling), with unread badge and mark-all-read.
- Search for people and posts, hashtag pages and trending tags.
- Profiles with avatar and cover upload, bio, location and a photo grid.
- Light and dark mode with a one-tap toggle, responsive desktop sidebar and mobile bottom navigation.
- Optimistic UI with TanStack Query, infinite scroll, skeleton loaders, confirm dialogs and branded toasts.
- Production hardening: Helmet, rate limiting, input validation, centralized error handling and a stable error format.
- Backend-driven config: limits, branding and legal pages come from the API and database, not the UI code.

## How I Approached the Problem
I started with the experience: study how the best social apps lay out a feed, stories, composer and notifications, then design a calmer, cleaner version of those patterns. The frontend is organized around one reusable UI kit (buttons, inputs, modals, menus, tabs, empty and error states), a service layer that wraps every API call in a React Query hook, and thin pages that only compose them.

On the backend I separated concerns into config, middleware, models, controllers, routes and services. Validation lives at the route boundary, business logic in controllers, and shared rules (every length and count limit) in one constants object that both the API and the UI use. Responses and errors follow a single shape so the frontend can handle failures in one place.

I paid special attention to the details users feel: no duplicate navigation, discard-changes prompts, relationship-aware follow buttons, sensible empty states and mobile layouts that are designed, not just shrunk.

## Trade-offs I Made
- I chose JWT in `localStorage` with an `Authorization` header for simplicity across web and future mobile clients. HttpOnly cookies would be stronger against XSS but need more CSRF handling.
- Notifications are fetched and refreshed through React Query rather than WebSockets. It is simple and reliable, but not instant push.
- Stories and posts store media URLs from Cloudinary; there is no image moderation or resizing pipeline yet.
- Search uses regular expressions on indexed fields. That is fine at this scale, but a dedicated search index would be better for millions of users.
- I favoured a clean, consistent product over exhaustive edge-case coverage, so there are no automated tests yet.

# App Architecture

```mermaid
flowchart TB
    F["Frontend (Next.js 14 + React)<br>Feed | Stories | Profile | Friends | Notifications | Settings"]
    API["API Layer (Express)<br>User | Posts | Comments | Stories | Friends | Notifications | Config"]
    DB["Database (MongoDB)<br>Users | Posts | Comments | Stories | Friend Requests | Notifications | Pages"]
    CLD["Cloudinary<br>Photos | Avatars | Covers"]
    GOOG["Google OAuth<br>ID token verification"]
    TTL["MongoDB TTL<br>Stories auto-expire after 24h"]

    F --> API
    API --> DB
    API --> CLD
    API --> GOOG
    DB --> TTL
```

## Flow Summary
*Step-by-step application flow breakdown*

### `01` Entry Point
**`index.js`** connects to MongoDB, makes sure default content pages exist, then starts the Express app. **`app.js`** wires Helmet, CORS, body parsing, rate limiting, routes and the error handler.

### `02` Authentication Flow

- **Routes:** `user.routes.js` exposes register, login, Google and availability checks
- **Controllers:** `user.controllers.js` hashes passwords with bcrypt and issues JWTs
- **Google:** NextAuth completes the OAuth handshake, then `/google-callback` sends the ID token to `POST /api/user/google`, where the backend verifies it with Google
- **Frontend:** `useAuth` stores the token, loads `/user/me` and signs the user out on expiry

### `03` Protected Routes
Routes behind **`requireAuth`** verify the JWT. Public reads use **`optionalAuth`** so the same endpoint can personalize results (liked, saved, relationship) for signed-in users.

### `04` Feed and Content

- **Posts:** feed with `scope` (all or friends), `sort` (new or top), hashtag and user filters, paginated
- **Serializer:** `post.serializer.js` adds counts and viewer state (liked, saved) in one pass
- **Polls:** votes stored per option, one vote per user, with an end date
- **Stories:** grouped per user, expiring through a TTL index

### `05` Social Graph

- **Friends:** requests are unique per pair, accepting creates mutual friendship and a notification
- **Suggestions:** random sample excluding yourself, friends and pending requests
- **Search:** people results carry the viewer's relationship so buttons always show the right state

### `06` Notifications
Created by a shared **`notification.service.js`** when someone likes, comments, votes or sends a request. The UI shows an unread badge and supports mark-as-read and dismiss.

### `07` Backend-Driven Config
**`GET /api/config`** returns branding and every limit. **`GET /api/pages/:slug`** returns legal pages stored in MongoDB. **`GET /api/public/highlights`** feeds the login screen with real numbers and the newest photo.

### `08` Data Layer
**Mongoose** models with indexes on the hot paths (post time, comment by post, notification by receiver, unique friend request pairs).

## Tech Stack
*Versions as used in this repository*

### Frontend
<table>
<tr>
<td>
<strong>Next.js</strong><br>
<sub>14.2 (App Router)</sub>
</td>
<td>
<strong>React</strong><br>
<sub>18</sub>
</td>
<td>
<strong>Tailwind CSS</strong><br>
<sub>3.4</sub>
</td>
<td>
<strong>TanStack Query</strong><br>
<sub>5</sub>
</td>
</tr>
<tr>
<td>
<strong>Framer Motion</strong><br>
<sub>11</sub>
</td>
<td>
<strong>NextAuth</strong><br>
<sub>v5 (Google handshake)</sub>
</td>
<td>
<strong>Sonner</strong><br>
<sub>Toasts</sub>
</td>
<td>
<strong>Lucide</strong><br>
<sub>Icons</sub>
</td>
</tr>
</table>

### Backend
<table>
<tr>
<td>
<strong>Node.js</strong><br>
<sub>20+</sub>
</td>
<td>
<strong>Express</strong><br>
<sub>4</sub>
</td>
<td>
<strong>Mongoose</strong><br>
<sub>6</sub>
</td>
<td>
<strong>MongoDB</strong><br>
<sub>Atlas or local</sub>
</td>
</tr>
<tr>
<td>
<strong>JWT + bcryptjs</strong><br>
<sub>Auth</sub>
</td>
<td>
<strong>express-validator</strong><br>
<sub>Validation</sub>
</td>
<td>
<strong>Helmet + rate limit</strong><br>
<sub>Security</sub>
</td>
<td>
<strong>Multer + Cloudinary</strong><br>
<sub>Uploads</sub>
</td>
</tr>
</table>

## Component Interaction Flow

```mermaid
sequenceDiagram
    participant U as User
    participant L as Login Page
    participant N as NextAuth
    participant H as useAuth Hook
    participant API as Backend API
    participant G as Google
    participant FP as Feed Page

    U->>L: Opens app
    alt Email login
        U->>L: Enters email and password
        L->>API: POST /api/user/login
        API-->>L: JWT + user
    else Google login
        U->>L: Clicks Google
        L->>N: signIn("google")
        N->>G: OAuth consent
        G-->>N: ID token
        N-->>L: Redirect to /google-callback
        L->>API: POST /api/user/google (ID token)
        API->>G: Verify token and audience
        API-->>L: JWT + user
    end
    L->>H: signIn(token)
    H->>API: GET /api/user/me
    API-->>H: Current user

    U->>FP: Opens feed
    FP->>API: GET /api/posts and GET /api/stories
    API-->>FP: Paginated posts, story groups
    U->>FP: Taps like
    FP->>FP: Optimistic update
    FP->>API: POST /api/posts/:id/like
    API-->>FP: Updated post
    Note over API: Notification created for the author
```

## Frontend Architecture Flow

```mermaid
graph TD
    subgraph UI [" "]
        A["Pages (app router)"]
        B["Layout: SideNav, TopBar, BottomNav, RightRail"]
        C["Post: PostCard, Composer, Comments"]
        D["Story: Bar, Viewer, Composer"]
        E["UI Kit: Button, Modal, Menu, Tabs"]
    end

    subgraph HOOKS [" "]
        F["useAuth"]
        G["useInfiniteScroll"]
        H["useDebounce"]
    end

    subgraph SERVICES [" "]
        I["api.js (axios client)"]
        J["posts / comments / stories"]
        K["users / friends / notifications"]
        L["config (limits, pages, highlights)"]
    end

    subgraph EXT [" "]
        M["Backend API"]
        N["localStorage (token, theme)"]
    end

    UI --> HOOKS
    UI --> SERVICES
    HOOKS --> SERVICES
    SERVICES --> I
    I --> M
    F --> N

    classDef uiLayer fill:#667eea,stroke:#764ba2,stroke-width:2px,color:#fff
    classDef hooksLayer fill:#f093fb,stroke:#f5576c,stroke-width:2px,color:#fff
    classDef serviceLayer fill:#4facfe,stroke:#00f2fe,stroke-width:2px,color:#fff
    classDef extLayer fill:#fa709a,stroke:#fee140,stroke-width:2px,color:#fff

    class A,B,C,D,E,UI uiLayer
    class F,G,H,HOOKS hooksLayer
    class I,J,K,L,SERVICES serviceLayer
    class M,N,EXT extLayer
```

## Backend Architecture Flow
*System architecture and component relationships*

```mermaid
graph TD
    A["index.js<br/>Connect DB, ensure content, listen on 5001"] --> B["app.js<br/>Helmet, CORS, rate limit, routes"]

    B --> RUser["/api/user<br/>user.routes.js"]
    B --> RPosts["/api/posts<br/>post.routes.js"]
    B --> RComments["/api/comments<br/>comment.routes.js"]
    B --> RStories["/api/stories<br/>story.routes.js"]
    B --> RFriends["/api/friends<br/>friends.routes.js"]
    B --> RNotif["/api/notifications<br/>notification.routes.js"]
    B --> RMeta["/api/config, /pages, /public<br/>meta.routes.js"]

    RUser --> MVal["middleware/validate.js<br/>express-validator"]
    RPosts --> MAuth["middleware/auth.js<br/>requireAuth / optionalAuth"]
    RComments --> MAuth
    RStories --> MAuth
    RFriends --> MAuth
    RNotif --> MAuth

    RUser --> CUser["user.controllers.js"]
    RPosts --> CPost["post.controllers.js"]
    RComments --> CComment["comment.controllers.js"]
    RStories --> CStory["story.controllers.js"]
    RFriends --> CFriend["friends.controllers.js"]
    RNotif --> CNotif["notification.controllers.js"]
    RMeta --> CMeta["meta.controllers.js"]

    CPost --> SSer["services/post.serializer.js"]
    CPost --> SNotify["services/notification.service.js"]
    CComment --> SNotify
    CFriend --> SNotify

    CUser --> Mongoose["Mongoose Models"]
    CPost --> Mongoose
    CComment --> Mongoose
    CStory --> Mongoose
    CFriend --> Mongoose
    CNotif --> Mongoose
    CMeta --> Mongoose
    SNotify --> Mongoose

    RPosts --> Upload["config/multer.js + cloudinary.js"]
    RStories --> Upload
    RUser --> Upload

    B --> Err["middleware/error.js<br/>stable error format"]

    classDef entry fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e40af
    classDef routes fill:#eef2ff,stroke:#6366f1,stroke-width:1px,color:#3730a3
    classDef ctrl fill:#dcfce7,stroke:#16a34a,stroke-width:1px,color:#065f46
    classDef db fill:#fff7ed,stroke:#f97316,stroke-width:1px,color:#7c2d12
    classDef helpers fill:#fff1f2,stroke:#ef4444,stroke-width:1px,color:#7f1d1d

    class A,B entry
    class RUser,RPosts,RComments,RStories,RFriends,RNotif,RMeta routes
    class CUser,CPost,CComment,CStory,CFriend,CNotif,CMeta ctrl
    class Mongoose db
    class MAuth,MVal,SSer,SNotify,Upload,Err helpers
```

## Backend Components (Detailed)

- Routes (`/src/routes`)
    - `user.routes.js` — register, login, Google, profile, avatar and cover, search, suggestions, username and email checks.
    - `post.routes.js` — feed, single post, create, edit, delete, like, likers, save, poll vote, trending tags.
    - `comment.routes.js` — list, add, edit, delete and like comments.
    - `story.routes.js` — list story groups, create, delete.
    - `friends.routes.js` — send, accept, cancel requests, list friends, unfriend.
    - `notification.routes.js` — list, unread count, mark read, mark all read, dismiss.
    - `meta.routes.js` — config, content pages and public login highlights.

- Controllers (`/src/controllers`) hold the business logic for each route group and return the standard response shape.

- Models (`/src/models`)
    - `User`, `Post` (with embedded poll), `Comment`, `Story` (TTL), `FriendRequest`, `Notification`, `SavedItem` and `Page`.

- Middleware (`/src/middleware`)
    - `auth.js` — JWT verification (Bearer header, legacy `auth-token` still accepted).
    - `validate.js` — runs express-validator rules and formats field errors.
    - `rateLimit.js` — general and stricter auth limiters.
    - `error.js` — not-found and central error handler.

- Services and Config
    - `post.serializer.js`, `notification.service.js`, `content.js` (default legal pages).
    - `config/env.js` validates required environment variables at boot; `constants.js` holds the shared `LIMITS`.

## Project Structure
*Folder structure for backend and frontend*

```
SocialMediaApp/
├── README.md
├── backend/
│   ├── package.json
│   ├── envsample.txt
│   └── src/
│       ├── index.js
│       ├── app.js
│       ├── constants.js
│       ├── config/          (env, cloudinary, multer)
│       ├── db/              (connection)
│       ├── middleware/      (auth, validate, rateLimit, error)
│       ├── models/          (user, post, comment, story, friendRequests, notification, saves, page)
│       ├── controllers/     (user, post, comment, story, friends, notification, meta)
│       ├── routes/          (one file per resource + index)
│       ├── services/        (post.serializer, notification.service, content)
│       ├── scripts/         (seed.js)
│       └── utils/           (ApiError, ApiResponse, asyncHandler, helpers)
└── frontend/
    ├── package.json
    ├── envsample.txt
    ├── tailwind.config.js
    └── src/
        ├── auth.js          (NextAuth Google provider)
        ├── app/
        │   ├── (auth)/      login, register, google-callback
        │   ├── (main)/      home, explore, friends, notifications, saved, settings, post/[id], u/[username]
        │   ├── terms/ privacy/
        │   └── api/auth/[...nextauth]/
        ├── components/
        │   ├── ui/          Button, Input, Modal, Menu, Tabs, Avatar, ThemeToggle, states…
        │   ├── layout/      SideNav, TopBar, MobileBars, RightRail, AccountMenu, AppShell
        │   ├── post/        PostCard, PostComposer, CommentSection, PollView, LikersModal…
        │   ├── story/       StoriesBar, StoryViewer, StoryComposer
        │   ├── people/      FriendButton, UserRow
        │   ├── profile/     ProfileHeader
        │   ├── auth/        AuthShell, AuthHero, GoogleButton
        │   └── providers/   Providers, AppToaster
        ├── services/        API wrappers + React Query hooks per resource
        ├── hooks/           useAuth, useDebounce, useInfiniteScroll
        └── lib/             api client, token storage, formatters, query client
```

## Quick Start
*Get up and running in minutes*

### Prerequisites

<table>
<tr>
<td>
<strong>Node.js</strong><br>
<sub>v20 or higher</sub>
</td>
<td>
<strong>MongoDB</strong><br>
<sub>Atlas cluster or local server</sub>
</td>
<td>
<strong>Cloudinary</strong><br>
<sub>Free account for images</sub>
</td>
<td>
<strong>Google OAuth</strong><br>
<sub>Client ID and secret</sub>
</td>
</tr>
</table>

### `01` Get Your Credentials

1. **MongoDB:** create a free cluster at mongodb.com/atlas, add a database user, allow your IP and copy the connection string (without a database name).
2. **Cloudinary:** sign up at cloudinary.com and copy the cloud name, API key and API secret from the dashboard.
3. **Google OAuth:** in Google Cloud Console create an OAuth client (Web). Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.
4. **Secrets:** generate `JWT_SECRET` and `NEXTAUTH_SECRET` with `openssl rand -base64 32`.

### `02` Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Setup environment variables
cp envsample.txt .env

# Start development server
npm run dev
```

#### Backend (.env)
```bash
# Server
PORT=5001
CORS_ORIGIN=http://localhost:3000

# Database (no database name in the URI)
MONGO_URI=mongodb://127.0.0.1:27017
DB_NAME=socialize

# Auth
JWT_SECRET=replace-with-long-random-string
GOOGLE_CLIENT_ID=your-google-client-id

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Branding served to the UI (optional)
APP_NAME=Socialize
APP_TAGLINE=Share real moments.
APP_AUTHOR=Himanshi Khandelwal
```

### `03` Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Setup environment variables
cp envsample.txt .env

# Start development server
npm run dev
```

#### Frontend (.env)
```bash
NEXT_PUBLIC_BACKEND_API=http://localhost:5001

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace-with-long-random-string
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Optional
NEXT_PUBLIC_APP_NAME=Socialize
```

### Application URLs

**Backend API:** `http://localhost:5001` (health check at `/health`)  
**Frontend:** `http://localhost:3000`

> macOS note: port 5000 is used by AirPlay, which is why the API defaults to 5001.

### Demo Data

```bash
cd backend

# Add 15 users, friendships, posts, polls, comments and stories
npm run seed

# Remove only the demo data and rebuild it
npm run seed -- --reset
```

The seed refuses to run twice, and `--reset` only deletes accounts ending in `@example.com` and their content. Stories expire after 24 hours, so re-run the seed to refresh them.

## API Reference
*RESTful endpoints. All responses use `{ statusCode, message, data, success }`; errors use `{ success: false, statusCode, message, errors }`.*

### GET Endpoints

<table>
<tr>
<th>Endpoint</th>
<th>Description</th>
</tr>
<tr><td><code>/api/config</code></td><td>Branding and all limits</td></tr>
<tr><td><code>/api/pages/:slug</code></td><td>Terms, privacy and other content pages</td></tr>
<tr><td><code>/api/public/highlights</code></td><td>Login screen stats, members and newest photo</td></tr>
<tr><td><code>/api/user/me</code></td><td>Current user</td></tr>
<tr><td><code>/api/user/:username</code></td><td>Profile with viewer relationship</td></tr>
<tr><td><code>/api/user/search?q=</code></td><td>Search people (with relationship)</td></tr>
<tr><td><code>/api/user/suggestions</code></td><td>People you may know</td></tr>
<tr><td><code>/api/user/check-username/:username</code></td><td>Username availability</td></tr>
<tr><td><code>/api/posts</code></td><td>Feed (scope, sort, tag, user, q, page)</td></tr>
<tr><td><code>/api/posts/:id</code></td><td>Single post</td></tr>
<tr><td><code>/api/posts/saved</code></td><td>Your saved posts</td></tr>
<tr><td><code>/api/posts/trending/tags</code></td><td>Trending hashtags</td></tr>
<tr><td><code>/api/posts/:id/likers</code></td><td>Who liked a post</td></tr>
<tr><td><code>/api/comments?post=</code></td><td>Comments for a post</td></tr>
<tr><td><code>/api/stories</code></td><td>Story groups from you and friends</td></tr>
<tr><td><code>/api/friends</code></td><td>Your friends</td></tr>
<tr><td><code>/api/friends/requests/received</code></td><td>Incoming requests</td></tr>
<tr><td><code>/api/friends/requests/sent</code></td><td>Outgoing requests</td></tr>
<tr><td><code>/api/notifications</code></td><td>Notifications (paginated)</td></tr>
<tr><td><code>/api/notifications/unread-count</code></td><td>Unread badge number</td></tr>
</table>

### POST Endpoints

<table>
<tr>
<th>Endpoint</th>
<th>Description</th>
</tr>
<tr><td><code>/api/user/register</code></td><td>Create account</td></tr>
<tr><td><code>/api/user/login</code></td><td>Email login</td></tr>
<tr><td><code>/api/user/google</code></td><td>Google login (verifies ID token)</td></tr>
<tr><td><code>/api/posts</code></td><td>Create post (text, image, poll)</td></tr>
<tr><td><code>/api/posts/:id/like</code></td><td>Toggle like</td></tr>
<tr><td><code>/api/posts/:id/save</code></td><td>Toggle save</td></tr>
<tr><td><code>/api/posts/:id/poll/vote</code></td><td>Vote in a poll</td></tr>
<tr><td><code>/api/comments</code></td><td>Add a comment</td></tr>
<tr><td><code>/api/comments/:id/like</code></td><td>Toggle comment like</td></tr>
<tr><td><code>/api/stories</code></td><td>Create a story</td></tr>
<tr><td><code>/api/friends/requests</code></td><td>Send a friend request</td></tr>
<tr><td><code>/api/friends/requests/:id/accept</code></td><td>Accept a request</td></tr>
</table>

### PUT, PATCH and DELETE Endpoints

<table>
<tr>
<th>Endpoint</th>
<th>Description</th>
</tr>
<tr><td><code>PUT /api/user/me</code></td><td>Update profile</td></tr>
<tr><td><code>PUT /api/user/me/password</code></td><td>Change password</td></tr>
<tr><td><code>PUT /api/user/me/avatar</code> / <code>cover</code></td><td>Upload profile or cover image</td></tr>
<tr><td><code>PUT /api/posts/:id</code></td><td>Edit post</td></tr>
<tr><td><code>DELETE /api/posts/:id</code></td><td>Delete post</td></tr>
<tr><td><code>PUT /api/comments/:id</code></td><td>Edit comment</td></tr>
<tr><td><code>DELETE /api/comments/:id</code></td><td>Delete comment</td></tr>
<tr><td><code>DELETE /api/stories/:id</code></td><td>Delete story</td></tr>
<tr><td><code>DELETE /api/friends/requests/:id</code></td><td>Cancel or decline a request</td></tr>
<tr><td><code>DELETE /api/friends/:userId</code></td><td>Unfriend</td></tr>
<tr><td><code>PATCH /api/notifications/read-all</code></td><td>Mark everything read</td></tr>
<tr><td><code>PATCH /api/notifications/:id/read</code></td><td>Mark one read</td></tr>
<tr><td><code>DELETE /api/notifications/:id</code></td><td>Dismiss a notification</td></tr>
</table>

> Note: Protected endpoints require a valid JWT in the `Authorization: Bearer <token>` header. Several read endpoints work without one and personalize results when a token is present.

## Database Schema
*Collections and how they relate*

<table>
<tr>
<td>
<strong>users</strong><br>
<sub>Profile, credentials, friends</sub>
</td>
<td>
<strong>posts</strong><br>
<sub>Text, image, poll, likes</sub>
</td>
<td>
<strong>comments</strong><br>
<sub>Per post, with likes</sub>
</td>
<td>
<strong>stories</strong><br>
<sub>TTL, expire in 24h</sub>
</td>
</tr>
<tr>
<td>
<strong>friendrequests</strong><br>
<sub>Unique sender and receiver pair</sub>
</td>
<td>
<strong>notifications</strong><br>
<sub>Per receiver, read state</sub>
</td>
<td>
<strong>saveditems</strong><br>
<sub>Bookmarks</sub>
</td>
<td>
<strong>pages</strong><br>
<sub>Terms, privacy content</sub>
</td>
</tr>
</table>

*Key indexes: posts by newest, comments by post and time, notifications by receiver and time, unique friend request pairs and a TTL index on stories.*

## Deployment
*Suggested setup. The app is not deployed yet.*

<table>
<tr>
<th>Service</th>
<th>Suggested Platform</th>
</tr>
<tr>
<td><strong>Frontend</strong></td>
<td>Vercel (set the frontend environment variables and update the Google redirect URI)</td>
</tr>
<tr>
<td><strong>Backend</strong></td>
<td>Any Node 20 host (Render, Railway, Fly.io). Use <code>npm start</code></td>
</tr>
<tr>
<td><strong>Database</strong></td>
<td>MongoDB Atlas</td>
</tr>
<tr>
<td><strong>Media</strong></td>
<td>Cloudinary</td>
</tr>
</table>

For production set `CORS_ORIGIN` to your real frontend URL, use strong secrets and add your deployed callback URL to the Google OAuth client.

## Project Limitations & Assumptions:

- Email and Google sign-in only; no other OAuth providers and no password reset email yet.
- Notifications refresh through polling and focus refetch, not WebSockets.
- No direct messaging, reels or communities yet.
- Search is regex-based on usernames, names and post text, which suits small to medium data sizes.
- Images are stored as-is on Cloudinary with a 5MB upload limit and no moderation.
- JWTs last 30 days and are stored in `localStorage`; there is no refresh token or server-side session revocation.
- There are no automated tests yet; behaviour was verified manually and with browser screenshots.
- Assumes Cloudinary, MongoDB and Google credentials are configured correctly.

**Socialize,**
*Share real moments.*

*Made by Himanshi Khandelwal*
