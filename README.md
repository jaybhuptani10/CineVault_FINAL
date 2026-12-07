# philmyyshitt — your life in films, one day at a time

**philmyyshitt** is a social film and TV diary with a soft spot for Indian cinema. Log what you watch, give it a verdict, build lists, follow friends, and chat about it, from Friday Bollywood releases to world-cinema classics.

**Live app:** [cine-vaultt.vercel.app](https://cine-vaultt.vercel.app)
**Backend repo:** [CineVault_FINAL_Backend](https://github.com/jaybhuptani10/CineVault_FINAL_Backend)

![philmyyshitt landing page](docs/screenshots/landing.png)

## Features

**Your diary**
- Mark films and shows as watched, add them to your watchlist, and pick favourites
- Rate with simple verdicts (*Perfection*, *Go for it*, *Time pass*, *Skip*) and write reviews
- Build custom lists, keep them private, or share them with a link
- A **Stats** tab with hours watched, top genres, and favourite actors and directors

**Discover**
- Movies tab focused on Bollywood, with South, Hollywood and "All" filters, plus *Now showing*, *Coming soon* and *Top rated*
- A TV Shows section with seasons and episodes
- Detail pages for every film, show, person and collection: cast, trailers, where to stream, and recommendations
- Global search (<kbd>Ctrl</kbd> + <kbd>K</kbd>) across films, shows, people and users
- "Most anticipated on philmyyshitt" based on what the community is excited about

**Social**
- Follow people and get a feed of what they're watching and reviewing
- Public profiles at `/username`, with an option to make yours private
- Real-time direct messages with unread counts and read receipts (between people who follow each other)

| Movies | Movie details |
|---|---|
| ![Movies page](docs/screenshots/movies.png) | ![Movie details page](docs/screenshots/movie-details.png) |

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, Vite 6, Tailwind CSS v4 |
| State and data | Redux Toolkit, RTK Query, redux-persist, Axios |
| Motion | Framer Motion, GSAP, Lenis smooth scrolling |
| Real-time | Socket.IO client |
| Data | [TMDB](https://www.themoviedb.org/) (through the philmyyshitt backend) |
| Hosting | Vercel |

## Getting started

### Requirements
- Node.js 20 or newer
- The [philmyyshitt backend](https://github.com/jaybhuptani10/CineVault_FINAL_Backend) running locally or deployed

### Setup

```bash
git clone https://github.com/jaybhuptani10/CineVault_FINAL.git
cd CineVault_FINAL
npm install
cp .env.example .env
npm run dev
```

The app runs at http://localhost:5173.

### Environment variables

| Variable | Description |
|---|---|
| `VITE_BACKEND_URL` | URL of the philmyyshitt backend, e.g. `http://localhost:8000` |

No TMDB key is needed in the frontend. All movie data is fetched through the backend, so API credentials never reach the browser.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
├── pages/          Route-level screens (Landing, Movies, TV, details, Profile, Social, Messages)
├── components/     UI grouped by feature (Navbar, Details, Profile, Lists, Social, Chat, Browse, UI)
├── store/          Redux slices and the RTK Query API for TMDB data
├── services/       API clients (backend base URL, TMDB proxy, lists, social, chat)
├── utils/          Small helpers (media paths, formatting)
├── App.jsx         Routes and global HTTP setup
└── main.jsx        Entry point
```

## Deployment

The app is deployed on **Vercel**. `vercel.json` rewrites all routes to `index.html`, so deep links like `/movie/550` work on refresh. Set `VITE_BACKEND_URL` in the Vercel project settings if you use a custom domain.

## Credits

Film and TV data is provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
