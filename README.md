# RhythmicTunes — Your Melodic Companion

A responsive single-page music web application built with React (Vite). Browse songs, play music with a beautiful player UI, create/manage playlists, search, upload song metadata, and perform full CRUD operations backed by a JSON-Server mock API.

## 🎵 Features

- **Music Player**: Full-featured player with play/pause, seek, next/prev, volume control, repeat/shuffle toggles
- **Library Management**: Browse all songs with filtering (by genre) and sorting options
- **Playlist Management**: Create, edit, and delete playlists with full CRUD operations
- **Search**: Search across songs and playlists
- **Song Upload**: Upload song metadata (title, artist, album, album art URL, audio URL, duration, genre)
- **User Authentication**: Mock authentication system with localStorage
- **Responsive Design**: Mobile-first responsive UI built with Tailwind CSS
- **Persistent Player**: Compact player footer shown on all pages, expandable to full-screen

## 🛠️ Tech Stack

### Frontend
- **React 19** with **Vite** - Modern React build tool
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API requests
- **react-icons** - Icon library
- **react-toastify** - Toast notifications

### Backend (Mock)
- **JSON-Server** - REST API mock server

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

## 🚀 Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd "React-app Tailwindcss"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start JSON-Server** (in a separate terminal)
   ```bash
   npm run json-server
   ```
   This will start the mock API server at `http://localhost:3000`

4. **Start the development server** (in another terminal)
   ```bash
   npm run dev
   ```
   This will start the Vite dev server at `http://localhost:5173`

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 📁 Project Structure

```
├── db.json                 # JSON-Server database
├── src/
│   ├── api/
│   │   └── axios.js        # Axios instance configuration
│   ├── components/
│   │   ├── AddToPlaylist.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── FooterPlayer.jsx
│   │   ├── Modal.jsx
│   │   ├── Navbar.jsx
│   │   ├── PlaylistCard.jsx
│   │   ├── SongCard.jsx
│   │   └── Spinner.jsx
│   ├── context/
│   │   └── PlayerContext.jsx
│   ├── hooks/
│   │   └── usePlayer.js
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Library.jsx
│   │   ├── Login.jsx
│   │   ├── NowPlaying.jsx
│   │   ├── PlaylistView.jsx
│   │   ├── Profile.jsx
│   │   ├── Register.jsx
│   │   ├── SearchResults.jsx
│   │   └── UploadSong.jsx
│   ├── services/
│   │   ├── playlistService.js
│   │   ├── songService.js
│   │   └── userService.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
└── README.md
```

## 🗺️ Routes

- `/` - Home page (featured playlists, new releases)
- `/library` - Music library (all songs with filters)
- `/playlist/:id` - Individual playlist view
- `/now-playing` - Full-screen player view
- `/upload` - Upload new song metadata
- `/search?q=` - Search results
- `/login` - User login
- `/register` - User registration
- `/profile` - User profile and playlists

## 📡 API Endpoints

The JSON-Server provides the following endpoints:

### Songs
- `GET /songs` - Get all songs
- `GET /songs/:id` - Get song by ID
- `POST /songs` - Create new song
- `PUT /songs/:id` - Update song
- `DELETE /songs/:id` - Delete song

### Playlists
- `GET /playlists` - Get all playlists
- `GET /playlists/:id` - Get playlist by ID
- `POST /playlists` - Create new playlist
- `PUT /playlists/:id` - Update playlist
- `DELETE /playlists/:id` - Delete playlist

### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update user

## 🎨 Sample Data

The `db.json` file includes sample data:
- Demo user: `demo@rhythmtunes.com` (use any password for login)
- Sample songs with various genres
- Sample playlists

## 📝 Usage

### Login
1. Navigate to `/login`
2. Use email: `demo@rhythmtunes.com`
3. Enter any password (mock authentication)

### Playing Music
1. Browse songs in the Library or Home page
2. Click the play button on any song card
3. Use the footer player for quick controls
4. Click the footer player to expand to full-screen view

### Creating Playlists
1. Log in to your account
2. Go to Profile page
3. Click "Create Playlist"
4. Add songs to playlists via the "Add to Playlist" option in song cards

### Uploading Songs
1. Log in to your account
2. Navigate to Upload page
3. Fill in song metadata (Title, Artist, Audio URL are required)
4. Submit the form

## 🏗️ Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

Preview the production build:
```bash
npm run preview
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run json-server` - Start JSON-Server on port 3000
- `npm run lint` - Run ESLint

## 🌟 Features in Detail

### Player Features
- Play/Pause control
- Previous/Next song navigation
- Seek bar with time display
- Volume control
- Repeat mode
- Shuffle mode
- Compact footer player
- Full-screen player view

### Library Features
- Search songs by title, artist, or album
- Filter by genre
- Sort by newest, popular, or title
- Responsive grid/list view

### Playlist Features
- Create custom playlists
- Add/remove songs
- Edit playlist name and description
- Delete playlists
- View playlist details

## 🎯 Design Philosophy

- **Mobile-First**: Responsive design that works on all screen sizes
- **Modern UI**: Clean, minimal design with Tailwind CSS
- **User-Friendly**: Intuitive navigation and clear feedback
- **Accessible**: ARIA labels and semantic HTML

## 🐛 Troubleshooting

### JSON-Server not starting
- Make sure port 3000 is not in use
- Check that `db.json` exists in the root directory

### CORS errors
- Ensure JSON-Server is running on `http://localhost:3000`
- Check that the API base URL in `src/api/axios.js` is correct

### Songs not playing
- Verify that audio URLs are valid and accessible
- Check browser console for CORS or network errors

## 📄 License

This project is open source and available for personal and educational use.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for any improvements.

## 📧 Support

For issues or questions, please check the codebase or create an issue in the repository.

---

**Enjoy your music with RhythmicTunes! 🎵**
