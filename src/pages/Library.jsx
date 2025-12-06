import { useEffect, useState } from 'react';
import { searchSongs, transformItunesSong } from '../services/itunesService';
import SongCard from '../components/SongCard';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';
import { FaSearch } from 'react-icons/fa';

const Library = () => {
  const [songs, setSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    if (initialLoad) {
      loadDefaultSongs();
      setInitialLoad(false);
    }
  }, [initialLoad]);

  useEffect(() => {
    filterAndSortSongs();
  }, [songs, searchTerm, selectedGenre, sortBy]);

  const loadDefaultSongs = async () => {
    try {
      setLoading(true);
      // Load popular songs by default
      const results = await searchSongs('popular music', 50);
      const transformed = results.map(transformItunesSong);
      setSongs(transformed);
      setFilteredSongs(transformed);
    } catch (error) {
      toast.error('Failed to load songs from iTunes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadDefaultSongs();
      return;
    }

    try {
      setLoading(true);
      const results = await searchSongs(searchTerm, 50);
      const transformed = results.map(transformItunesSong);
      setSongs(transformed);
      setFilteredSongs(transformed);
      toast.success(`Found ${transformed.length} songs`);
    } catch (error) {
      toast.error('Failed to search iTunes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortSongs = () => {
    let filtered = [...songs];

    if (searchTerm) {
      filtered = filtered.filter(
        (song) =>
          song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          song.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
          song.album.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedGenre !== 'all') {
      filtered = filtered.filter((song) => song.genre === selectedGenre);
    }

    if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.released || 0) - new Date(a.released || 0));
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
    } else if (sortBy === 'title') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    setFilteredSongs(filtered);
  };

  const genres = ['all', ...new Set(songs.map((song) => song.genre).filter(Boolean))].sort();

  if (loading && initialLoad) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-white mb-8">Music Library</h1>

        <div className="mb-6 space-y-4 md:space-y-0 md:flex md:items-center md:gap-4">
          <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Search iTunes for songs, artists, albums..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors flex items-center gap-2"
            >
              <FaSearch />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre.charAt(0).toUpperCase() + genre.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="newest">Newest</option>
            <option value="popular">Popular</option>
            <option value="title">Title</option>
          </select>
        </div>

        <div className="space-y-2">
          {filteredSongs.length > 0 ? (
            filteredSongs.map((song) => <SongCard key={song.id} song={song} />)
          ) : (
            <p className="text-gray-400 text-center py-12">No songs found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Library;
