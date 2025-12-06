# ✅ RhythmicTunes - Working State Documentation

**Last Verified:** 2024-12-XX (Current)
**Last Updated:** Recently played made user-specific

## 🎯 Current Working Features

### ✅ Core Features
- [x] Home page with iTunes API integration
- [x] Recently Played songs (with Clear button)
- [x] Next Up Queue (with Clear button)
- [x] Featured Playlists section
- [x] New Releases from iTunes

### ✅ Library Page
- [x] iTunes API search integration
- [x] Loads popular songs by default
- [x] Search functionality works
- [x] Filter by genre
- [x] Sort by newest/popular/title

### ✅ Search Functionality
- [x] Searches iTunes API for songs
- [x] Shows results from iTunes
- [x] Also searches local playlists
- [x] Displays both songs and playlists

### ✅ Playlists
- [x] Create playlists (requires login)
- [x] View all playlists
- [x] Add songs to playlists (stores full song objects)
- [x] View individual playlist
- [x] Edit playlist name/description
- [x] Delete playlists
- [x] Playlists page accessible from navbar

### ✅ Player Features
- [x] Play/Pause functionality
- [x] Recently played songs (saved to localStorage, **USER-SPECIFIC**)
- [x] Next up queue (add songs to queue)
- [x] "Add to Queue" button in song menu
- [x] Footer player shows current song
- [x] Full-screen player view

### ✅ User Authentication
- [x] Login functionality
- [x] Registration functionality
- [x] Profile page with user playlists
- [x] User ID normalization (string consistency)

## 🔧 Technical Details

### Dependencies (package.json)
- React 19.2.0
- React Router DOM 7.1.0
- Axios 1.7.0
- React Icons 5.3.0
- React Toastify 11.0.0
- JSON-Server 0.17.4
- Tailwind CSS 4.1.17

### Key Files Structure
```
src/
├── api/axios.js              # Axios configuration
├── components/               # Reusable components
│   ├── AddToPlaylist.jsx    # ✅ Stores full song objects
│   ├── ErrorBoundary.jsx    # Error handling
│   ├── FooterPlayer.jsx     # Compact player
│   ├── Navbar.jsx           # Navigation with Playlists link
│   ├── PlaylistCard.jsx     # ✅ Uses playlist.songs array
│   └── SongCard.jsx         # ✅ Has "Add to Queue" button
├── context/PlayerContext.jsx # Player state management
├── hooks/usePlayer.js       # ✅ Has recently played & queue
├── pages/
│   ├── Home.jsx             # ✅ iTunes API + Recently Played + Next Up
│   ├── Library.jsx          # ✅ iTunes API integration
│   ├── Playlists.jsx        # ✅ Create/view playlists
│   ├── PlaylistView.jsx     # ✅ Shows songs from playlist.songs
│   └── SearchResults.jsx    # ✅ iTunes search
└── services/
    ├── itunesService.js     # ✅ iTunes API integration
    ├── playlistService.js   # CRUD operations
    └── userService.js       # User management
```

## 🚀 How to Run

1. **Start JSON-Server** (Terminal 1):
   ```bash
   npm run json-server
   ```
   Should run on `http://localhost:3000`

2. **Start Development Server** (Terminal 2):
   ```bash
   npm run dev
   ```
   Should run on `http://localhost:5173`

3. **Open Browser**: Navigate to `http://localhost:5173`

## ⚠️ Important Notes

### Playlist Storage Format
- Playlists store **full song objects** in `playlist.songs[]` array
- Also maintain `playlist.songIds[]` for backward compatibility
- This allows iTunes songs (not in JSON-Server) to be stored properly

### User ID Consistency
- User IDs are normalized to strings throughout the app
- Comparison uses `String(userId) === String(otherId)` pattern

### User-Specific Data Storage
- **Recently Played:** Stored as `recentlyPlayed_${userId}` in localStorage
- **Each user** has their own separate recently played history
- **Guests** use `recentlyPlayed_guest` key
- **Playlists:** Filtered by userId in JSON-Server

### iTunes API
- No API key required (free API)
- Provides 30-second previews
- Songs are fetched in real-time

## 🐛 Known Issues / Solutions

### If JSON-Server port is in use:
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

### If React Router errors occur:
1. Clear Vite cache: Delete `node_modules/.vite` folder
2. Reinstall: `npm install`
3. Restart dev server

### If playlists don't update:
- Make sure JSON-Server is running
- Check browser console for errors
- Verify user is logged in
- Songs are stored in `playlist.songs[]` array

## 📦 Backup Instructions

### Option 1: Manual Backup (Recommended for now)
1. Copy the entire project folder
2. Paste to a safe location (external drive, cloud storage)
3. Name it with date: `RhythmicTunes-backup-YYYY-MM-DD`

### Option 2: Install Git (For version control)
1. Download Git: https://git-scm.com/download/win
2. Install Git
3. In project folder, run:
   ```bash
   git init
   git add .
   git commit -m "Working state - all features functional"
   ```

### Option 3: OneDrive Backup (You're already using OneDrive!)
- Your project is in OneDrive, so it's already being synced
- Make sure OneDrive is syncing properly
- Consider creating a backup folder outside OneDrive as well

## ✅ Pre-Demo Checklist

Before showing to evaluator:
- [ ] Clear recently played songs (use Clear button on Home page)
- [ ] Test login: `demo@rhythmtunes.com` with any password
- [ ] Create a test playlist
- [ ] Add a song to playlist
- [ ] Test search functionality
- [ ] Test playing a song
- [ ] Verify JSON-Server is running
- [ ] Verify dev server is running

## 📝 Next Steps (Optional Improvements)

- [ ] Add Git version control
- [ ] Create production build: `npm run build`
- [ ] Add more error handling
- [ ] Add loading states
- [ ] Improve mobile responsiveness

---

**Status:** ✅ All core features working
**Last Tested:** All major features verified and functional

