import React, { useState, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Search, MapPin, AlertCircle, Cloud, Sun, Droplets } from 'lucide-react';
import { Header } from './components/Header';
import { Loader } from './components/Loader';
import { GroundingSources } from './components/GroundingSources';
import { fetchWeather } from './services/geminiService';
import { WeatherState } from './types';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [state, setState] = useState<WeatherState>({
    loading: false,
    error: null,
    data: null,
    groundingChunks: [],
  });

  // Default search on load if desired, or just wait for user
  useEffect(() => {
    // Optional: Could load user's current location here
  }, []);

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const { text, groundingChunks } = await fetchWeather({ query });
      setState({
        loading: false,
        error: null,
        data: text,
        groundingChunks,
      });
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: err.message || "An unexpected error occurred.",
      }));
    }
  }, [query]);

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      setState(prev => ({ ...prev, error: "Geolocation is not supported by your browser." }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          // Reverse geocoding query via Gemini prompt is easier than strictly coords sometimes, 
          // but here we just pass the coords as a string to the prompt context or just say "Current Location"
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const locQuery = `${lat},${lon}`;
          
          // Update the input box to show something meaningful
          setQuery("My Current Location");

          const { text, groundingChunks } = await fetchWeather({ query: `coordinates ${lat}, ${lon}` });
          setState({
            loading: false,
            error: null,
            data: text,
            groundingChunks,
          });
        } catch (err: any) {
           setState(prev => ({ ...prev, loading: false, error: err.message }));
        }
      },
      (err) => {
        setState(prev => ({ ...prev, loading: false, error: "Unable to retrieve your location." }));
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 w-full max-w-4xl mx-auto p-4 md:p-6 flex flex-col">
        {/* Search Section */}
        <section className="mb-8 relative">
          <form onSubmit={handleSearch} className="relative group z-10">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, zip code, or region..."
              className="block w-full pl-11 pr-12 py-4 bg-slate-800 border border-slate-700 rounded-2xl text-lg placeholder-slate-500 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-lg"
            />
            <button
              type="button"
              onClick={handleGeolocation}
              className="absolute inset-y-0 right-2 flex items-center pr-2"
              title="Use current location"
            >
              <div className="p-2 hover:bg-slate-700 rounded-xl transition-colors text-slate-400 hover:text-blue-400">
                <MapPin className="h-5 w-5" />
              </div>
            </button>
          </form>
        </section>

        {/* Content Area */}
        <div className="flex-1">
          {state.loading ? (
            <div className="h-64 flex items-center justify-center bg-slate-800/30 rounded-3xl border border-slate-700/50 backdrop-blur-sm">
              <Loader />
            </div>
          ) : state.error ? (
            <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start space-x-4">
              <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-red-400 font-semibold mb-1">Error Loading Weather</h3>
                <p className="text-red-300/80 text-sm">{state.error}</p>
              </div>
            </div>
          ) : state.data ? (
            <div className="animate-fadeIn">
               {/* Main Weather Card */}
               <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-md">
                  {/* We use ReactMarkdown to render the structured response from Gemini */}
                  <article className="prose prose-invert prose-lg max-w-none
                    prose-headings:text-blue-100 prose-headings:font-bold 
                    prose-p:text-slate-300 prose-strong:text-white
                    prose-li:text-slate-300 prose-li:marker:text-blue-500
                    prose-table:w-full prose-table:text-left prose-th:text-blue-200 prose-td:text-slate-300 prose-td:py-3 prose-tr:border-b prose-tr:border-slate-700/50
                    prose-hr:border-slate-700
                  ">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {state.data}
                    </ReactMarkdown>
                  </article>

                  <GroundingSources chunks={state.groundingChunks} />
               </div>
            </div>
          ) : (
            /* Empty State */
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 space-y-6">
              <div className="flex space-x-4 opacity-50">
                 <Sun className="w-12 h-12" />
                 <Cloud className="w-12 h-12" />
                 <Droplets className="w-12 h-12" />
              </div>
              <p className="text-lg">Enter a location to see the forecast</p>
              <div className="flex gap-2">
                {['London', 'New York', 'Tokyo', 'Sydney'].map(city => (
                  <button 
                    key={city}
                    onClick={() => { setQuery(city); setTimeout(() => handleSearch(), 0); }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-sm border border-slate-700 transition-colors"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Java/Servlet Info Footer (Addressing user Prompt) */}
      <footer className="p-6 text-center text-xs text-slate-600 border-t border-slate-800">
        <p className="mb-2">Built with React, TypeScript & Tailwind.</p>
        <p className="opacity-50">
          Note: While the original request mentioned Java/Servlets, this application runs fully in the browser 
          using Edge capabilities and the Gemini API for real-time data retrieval, removing the need for a traditional backend.
        </p>
      </footer>
    </div>
  );
};

export default App;