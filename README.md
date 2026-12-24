# DASHBOARD

All-in-one dashboard for productivity, AI tools, note taking, TODO management, GitHub search, weather, JSON tools, text processing and media search. Built with Cloudflare Workers and Supabase.

## 🗂 Data Types (TYPES)
Manage and store various data structures:
- **Todo**: `name`, `tag` (optional: `mark`)
- **Note**: `name` (optional: `desc`)
- **URL**: `name`, `url` (optional: `UI image`)
- **Code**: `name`, `lang` (html, css, javascript)
- **Text**: `name`, `txt`
  - *Markup Support:* `@r...r@` (red), `@b...b@` (blue), `@y...y@` (yellow), `@g...g@` (green), `@mark...mark@` (highlight), ``` `...` ``` (code block)
- **Music**: `name`, `musicUrl`

## 🛠 Services

### 🔧 Tools
- **Timezones**
- **Exchange Rates**
- **QR-Code Generator**
- **Fetch Service**: Execute HTTP requests with custom URLs, methods, headers, and bodies. Returns full response details (status, final URL, redirection, type, headers, and parsed content).
- **Unit Converter**: Convert length, mass, time, area, volume, speed, data, energy, pressure, and temperature.
- **RegExp Checker**: Live text highlighting with support for RegExp and flags.
- **Compare different text**: Compare different text strings.
- **Compress image**
- **Color worker**
- **Files info**
- **ASCII worker**
- **Substrings search**
- **Text Worker**
- **Random generators**: uuid, passwords, numbers, hashes (SHA-1, SHA-256, SHA-384, SHA-512), HEX and RGB and HSL colors, IPv4, emoji, username, random choice (from a string like "1, 2, 3"), time (hh:mm:ss), CSS gradients
- **HTML to JSX**

### 🤖 AI
- **Reasoning AI**: Specialized in complex logic processing.
- **Template AI**: Generates structured templates (README, HTML, .env, Docker Compose, SQL) using provided data.
- **Text to Speech**: AI-powered voice synthesis with 250+ voices.
- **Image Generation**
- **AI token counter**: 15+ AI families, letter/tokens counter and display tokens
- **Code AI**
- **Idea generator**
- **Presentation generator**
- **Translator**

### 🔍 Search
- **Weather**: Live conditions, 3-day forecast, and multi-layer maps.
- **GitHub**: Search users, events, followers, starred, orgs, repos, commits, and file diffs.
- **Wikipedia**: Search titles, descriptions, excerpts, and images.
- **IP Search**: IPv4/IPv6 lookup.
- **Media Search**
- **Browser support**
- **Distance between places**
- **Flight tracker**
- **Sound library**

### 👁 View
- **Browser Worker**: Iframe-based viewer with auto-embed for video/audio.
- **JSON Worker**: JSON tree view, type counting, minification, and CSV/Path export.
- **CSV Render**: Table rendering, HTML export, metadata (columns/rows/cells), and field sorting.
- **Markdown render**: markdown to HTML
- **Domain checker**

### GAMES
- **Language learning**: learning with AI
- **Math game**
- **Guessing**: with AI

## ⚡ Runner
Utilizes **JSON5** query language to perform actions: `create`, `delete`, `find`, `check`, and `list`.

## 💻 Tech Stack
- **Frontend**: HTML, CSS, JavaScript
- **AI Engine**: Cohere AI / cloudflare worker AI
- **Backend & Logic**: Cloudflare Workers and KV
- **Database & Storage**: Supabase (Tables & Storage) and cloudflare RV
