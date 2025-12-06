# 🚀 Quick Reference - RhythmicTunes

## ⚡ Quick Start Commands

```bash
# Terminal 1: Start JSON-Server
npm run json-server

# Terminal 2: Start Dev Server
npm run dev
```

## 🔑 Login Credentials

- **Email:** `demo@rhythmtunes.com`
- **Password:** Any password (mock authentication)

## 📋 Before Making Changes

1. ✅ **Create a backup** (copy folder or zip it)
2. ✅ **Test current version** works
3. ✅ **Make your changes**
4. ✅ **Test again**

## 🛠️ Common Fixes

### Port 3000 Already in Use
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Clear Vite Cache
```bash
# Delete node_modules/.vite folder
# Or: Remove-Item -Recurse -Force node_modules/.vite
```

### Reinstall Dependencies
```bash
npm install
```

## 📁 Important Files

- `src/pages/Home.jsx` - Home page with iTunes
- `src/pages/Library.jsx` - Library with search
- `src/pages/Playlists.jsx` - Playlists page
- `src/components/AddToPlaylist.jsx` - Add songs to playlists
- `src/hooks/usePlayer.js` - Player logic
- `src/services/itunesService.js` - iTunes API

## ✅ Current Working Features

- ✅ iTunes API integration
- ✅ Search functionality
- ✅ Playlists (create, add songs, view)
- ✅ Recently played songs
- ✅ Next up queue
- ✅ Player controls

## 🎯 Key Points

1. **Playlists store full song objects** in `playlist.songs[]`
2. **User IDs are strings** for consistency
3. **iTunes API** requires no API key
4. **JSON-Server** must be running for playlists/users

## 📞 If Something Breaks

1. Check `WORKING_STATE.md` for what should work
2. Check `BACKUP_GUIDE.md` for backup/restore
3. Check browser console (F12) for errors
4. Verify both servers are running
5. Restore from backup if needed

---

**Remember:** Always backup before making changes! 💾




