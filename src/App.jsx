import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PlayerProvider } from './context/PlayerContext';
import Navbar from './components/Navbar';
import FooterPlayer from './components/FooterPlayer';
import Home from './pages/Home';
import Library from './pages/Library';
import Playlists from './pages/Playlists';
import PlaylistView from './pages/PlaylistView';
import NowPlaying from './pages/NowPlaying';
import UploadSong from './pages/UploadSong';
import SearchResults from './pages/SearchResults';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(JSON.parse(localStorage.getItem('user') || 'null'));
    };

    // Listen for storage events (cross-tab)
    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom login/logout events (same-tab)
    window.addEventListener('userLogin', handleStorageChange);
    window.addEventListener('userLogout', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userLogin', handleStorageChange);
      window.removeEventListener('userLogout', handleStorageChange);
    };
  }, []);

  // Also check for changes within the same tab
  useEffect(() => {
    const interval = setInterval(() => {
      const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
      if (JSON.stringify(currentUser) !== JSON.stringify(user)) {
        setUser(currentUser);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [user]);

  return (
    <Router>
      <PlayerProvider>
        <div className="min-h-screen bg-gray-900">
          {user && <Navbar />}
          <main className="pb-24">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={user ? <Home /> : <Navigate to="/login" replace />} />
              <Route path="/library" element={user ? <Library /> : <Navigate to="/login" replace />} />
              <Route path="/playlists" element={user ? <Playlists /> : <Navigate to="/login" replace />} />
              <Route path="/playlist/:id" element={user ? <PlaylistView /> : <Navigate to="/login" replace />} />
              <Route path="/now-playing" element={user ? <NowPlaying /> : <Navigate to="/login" replace />} />
              <Route path="/upload" element={user ? <UploadSong /> : <Navigate to="/login" replace />} />
              <Route path="/search" element={user ? <SearchResults /> : <Navigate to="/login" replace />} />
              <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" replace />} />
            </Routes>
          </main>
          {user && <FooterPlayer />}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="dark"
          />
        </div>
      </PlayerProvider>
    </Router>
  );
}
export default App;
