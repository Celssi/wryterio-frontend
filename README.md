# Wryterio

Wryterio is a modern writing application designed for authors to organize and write their books with chapters. The app offers a clean, distraction-free environment for writers to focus on their content.

## Features

- **Book Management**: Create and manage multiple books in one place
- **Chapter Organization**: Organize your writing into chapters and easily navigate between them
- **Distraction-Free Writing**: Clean, minimalist interface focused on writing
- **Rich Text Editing**: Powered by TipTap editor for a smooth writing experience
- **Drag and Drop Organization**: Easily reorder chapters with intuitive drag-and-drop functionality
- **Dark & Light Mode**: Choose the visual theme that works for your environment
- **Internationalization**: Multi-language support via next-intl
- **User Authentication**: Secure user accounts and data with Firebase
- **Payment Processing**: Integrated Stripe for premium features
- **Progressive Web App**: Installable on devices for offline access

## Tech Stack

- Next.js 15 with App Router
- React 19
- TypeScript
- Chakra UI 3
- MobX for state management
- Firebase (Authentication & Database)
- Stripe for payments
- TipTap for rich text editing
- DnD Kit for drag-and-drop functionality
- Next-Intl for internationalization
- Docker for containerization

## Getting Started

### Prerequisites

- Node.js 18.0.0 or later

### Installation

1. Clone the repository

```bash
git clone https://github.com/yourusername/wryterio.git
cd wryterio
```

2. Install dependencies

```bash
npm install
```

3. Set up environment variables

Create a `.env.local` file with necessary configuration (see `.env.local.example` if available)

4. Run the development server

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Development Commands

- `npm run dev`: Start development server with Turbo
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint
- `npm run format`: Format code with Prettier
- `npm run format:check`: Check formatting
- `npm run typecheck`: Run TypeScript type checking
- `npm run clean-check`: Run all code quality checks
- `npm run find-deadcode`: Find unused exports with ts-prune
- `npm run analyze`: Analyze bundle size
- `npm run fix-imports`: Fix import order with ESLint

## Deployment

The project is set up for deployment with Docker and Google Cloud Build (see `Dockerfile` and `cloudbuild.yaml`).

## Usage

1. **Create a Book**: Sign up/log in and create your first book
2. **Add Chapters**: Use the "New Chapter" button to add chapters to your book
3. **Write Content**: Click on a chapter to start writing in the rich text editor
4. **Organize Content**: Drag and drop chapters to reorder them as needed
5. **Switch Between Books**: Use the sidebar to navigate between different books
6. **Dark/Light Mode**: Toggle between dark and light mode as preferred

## ChatDM API (for AI integration)

The app exposes a REST API for ChatDM and other integrations. Use a Bearer token (Wryterio API token `wrt_...` or Firebase ID token).

**Chapter updates (important for tools and agents):** `PUT /api/books/{id}/chapters/{index}` supports **partial updates**. You may send e.g. only `{ "description": "…" }` to set the chapter summary; omit `content` to **preserve** the existing chapter text. `content` is accepted as markdown. `GET` the same path with `?format=json` to read `title`, `description`, `targetWordCount`, and markdown `content` before or after editing.

**Limits:**

- Chapter content and book plan: max 4MB per field (413 error if exceeded)
- Request body: 8MB (see `next.config.ts`)
- Firestore document limit: 1MB (very long books may need splitting)

## Future Improvements

- Advanced formatting options
- Word count goals and statistics
- Collaboration features
- Additional export formats

## License

[MIT](LICENSE)
