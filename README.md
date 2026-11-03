# Wryterio

Wryterio is a modern writing application designed for authors to organize and write their books with chapters. The app offers a clean, distraction-free environment for writers to focus on their content.

## Features

- **Book Management**: Create and manage multiple books in one place
- **Chapter Organization**: Organize your writing into chapters and easily navigate between them
- **Distraction-Free Writing**: Clean, minimalist interface focused on writing
- **Rich Text Editing**: Powered by TipTap editor for a smooth writing experience
- **Publishing Exports**: Export books as Word manuscript, PDF, EPUB, or Markdown via Bookler
- **Sub-chapters and Images**: H3/H4 headings and uploaded images in chapters export to Bookler as sub-chapters (in the table of contents) and figures
- **Drag and Drop Organization**: Easily reorder chapters with intuitive drag-and-drop functionality
- **Dark & Light Mode**: Choose the visual theme that works for your environment
- **Internationalization**: Multi-language support via next-intl
- **User Authentication**: Secure user accounts and data with Firebase
- **Premium via Patreon**: One Patreon membership unlocks unlimited books and chapters
- **Progressive Web App**: Installable, with an offline fallback page

## Tech Stack

- Next.js 16 with App Router (webpack build, standalone output)
- React 19
- TypeScript
- Chakra UI 3 with a custom design system (`src/theme/system.ts`, CSS variables in `src/app/globals.css`)
- MobX for state management
- Firebase (Authentication & Database)
- Patreon OAuth for premium membership
- TipTap for rich text editing
- DnD Kit for drag-and-drop functionality
- Next-Intl for internationalization
- Docker for containerization

## Getting Started

### Prerequisites

- Node.js 20.9 or later
- Python 3 for publishing exports (DOCX, PDF, EPUB)

### Installation

1. Clone the repository

```bash
git clone https://github.com/Celssi/wryterio-frontend.git
cd wryterio-frontend
```

2. Install dependencies

```bash
npm install
```

3. Set up Bookler export dependencies (required for DOCX/PDF/EPUB export in local dev)

```bash
npm run setup:bookler
export BOOKLER_PYTHON="$HOME/.cache/wryterio-bookler-venv/bin/python"
```

On macOS, install WeasyPrint system libraries first if PDF export fails:

```bash
brew install pango
```

4. Set up environment variables

Copy `.env.example` to `.env.local` and fill in the Firebase, Patreon and storage values.

5. Run the development server

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Development Commands

- `npm run dev`: Start the development server
- `npm run build`: Build for production
- `npm run start`: Start the production server
- `npm run lint`: Lint with oxlint (`npm run lint:fix` to auto-fix)
- `npm run format`: Format code with Prettier (`npm run format:check` to verify)
- `npm run typecheck`: Run TypeScript type checking
- `npm run generate:brand`: Regenerate icons, favicons, splash screens and social images from `assets/brand/`
- `npx react-doctor@latest --yes`: React best-practice audit (config in `doctor.config.json`)

## Design System

- Colours are semantic CSS variables (`--wr-*`) that switch with the `.dark` class; use the Chakra
  tokens (`canvas`, `surface`, `ink`, `inkMuted`, `accent`, `line`, …) instead of hex values.
- Petrol blue (`#0F5F6E`) is the primary colour on cream surfaces; dark mode is a deep "night
  study" palette.
- Nunito Sans is the UI font and Literata the manuscript font.
- Container widths are `prose` (720px), `page` (960px) and `wide` (1200px).

## Deployment

The project is set up for deployment with Docker and Google Cloud Build (see `Dockerfile` and `cloudbuild.yaml`).

The production container bundles both the Next.js app and Bookler's Python export stack in a single Cloud Run service. PDF export uses WeasyPrint with Debian system libraries installed in the image.

## Usage

1. **Create a Book**: Sign up/log in and create your first book
2. **Add Chapters**: Use the "New Chapter" button to add chapters to your book
3. **Write Content**: Click on a chapter to start writing in the rich text editor
4. **Organize Content**: Drag and drop chapters to reorder them as needed
5. **Switch Between Books**: Open the book list from the title in the header; it remembers your last book and chapter
6. **Dark/Light Mode**: Toggle between dark and light mode as preferred

## License

[MIT](LICENSE)
