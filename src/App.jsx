import React, { useState, useEffect } from 'react'
import Search from './components/Search.jsx'
import Spinner from './components/Spinner.jsx';
import MovieCard from './components/MovieCard.jsx';
import { useDebounce } from 'react-use';
import { getTrendingMovies, updateSearchCount } from './appwrite.js'; // Uncomment if using Appwrite for analytics

const API_BASE_URL = 'https://api.themoviedb.org/3'; // Replace with your actual API URL

const API_KEY = import.meta.env.VITE_TMDB_API_KEY; // Ensure you have this in your .env file
// Example of how you might use the API_KEY
// const fetchMovies = async () => {
//   const response = await fetch(`${API_BASE_URL}/movie/popular?api_key=${API_KEY}`);
//   const data = await response.json();
//   return data.results;
// };

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`, // Replace with your actual API key
  }
}

const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [movielist, setMovielist] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debounceSearchTerm, setDebounceSearchTerm] = useState('');

  // Debounce the search term to avoid too many API calls
  // by waiting for 500ms after the user stops typing
  useDebounce(() => {
    setDebounceSearchTerm(searchTerm);
  }, 500, [searchTerm]);

  const fetchMovies = async (query = '') => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      // const response = await fetch(`${API_BASE_URL}/movie/popular?api_key=${API_KEY}`);
      // const data = await response.json();
      // return data.results;
      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}&sort_by=popularity.desc`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint, API_OPTIONS);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.Response === 'False') {
        setErrorMessage(data.Error || 'failed to fetch movies');
        setMovielist([]);
        return;
      }
      setMovielist(data.results || []);

      if (query && data.results && data.results.length > 0) {
      await updateSearchCount(query, data.results[0]); // Call the function to update search count
        // Uncomment the line below if you want to pass the search term and movie details
        // updateSearchCount(query, data.results[0]); // Assuming you want to log the first movie found
      }
    } catch (error) {
      //console.error('Error fetching movies:', error);
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage('An error occurred while fetching movies.');
    } finally {
      setIsLoading(false);
    }
};

  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      setTrendingMovies(movies); 
    } catch (error) {
      console.error('Error fetching trending movies:', error);
    }
  }


  useEffect(() => {
    fetchMovies(debounceSearchTerm);
  }, [debounceSearchTerm]);

  useEffect(() => {
    loadTrendingMovies();
  }, []);
  
  

  return (
    <main>

      <div className="pattern" />

      <div className="wrapper">
        <header>
          <img src="./hero-img.png" alt="Hero Banner" />
          <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy without the Hassle</h1>
        <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>

          {trendingMovies.length > 0 && (
            <section className='trending'>
              <h2>Trending Movies</h2>
              <ul>
                {trendingMovies.map((movie, index) => (
                  <li key={movie.$id}>
                    <p>{index + 1}</p>
                    <img src={movie.poster_url} alt={movie.title} />
                  </li>
                ))}
              </ul>

            </section>
          )}

        <section className='all-movies'>
          <h2>All Movies</h2>

          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className='text-red-500'>{errorMessage}</p>
          ) : (
            <ul>
              {movielist.map((movie) => (
                // <li key={movie.id}>
                //   {/* <div className='movie-card'>
                //     <img src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} alt={movie.title} />
                //     <h3>{movie.title}</h3>
                //     <p>{movie.release_date}</p>
                //     <p>{movie.overview}</p>
                //   </div> */}
                //   <p>{movie.title}</p>
                // </li>
                <MovieCard key={movie.id} movie={movie} />
                
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}

export default App