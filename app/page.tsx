'use client'

import { useState } from 'react'
import { Film, Sparkles, Heart, Smile, CloudRain, Coffee, Sun, Moon } from 'lucide-react'
import { searchMovies } from '../lib/tmdb'

export default function MovieMoodboard() {
  const [mood, setMood] = useState('')
  const [movies, setMovies] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const [parsed, setParsed] = useState<any>(null) // show Gemini output

  const moodSuggestions = [
    { icon: Heart, text: 'romantic' },
    { icon: Smile, text: 'happy' },
    { icon: CloudRain, text: 'melancholic' },
    { icon: Coffee, text: 'cozy' },
  ]

  async function handleSearch() {
    if (!mood) return
    setLoading(true)
    try {
      // searchMovies now returns both movies and parsed data
      const data = await searchMovies(mood)
      if (Array.isArray(data)) {
        setMovies(data.slice(0, 5))
        setParsed(null)
      } else {
        setMovies(data.results.slice(0, 5))
        setParsed(data.parsed)
      }
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }

  function handleKeyPress(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleSearch()
  }

  function handleSuggestionClick(suggestion: string) {
    setMood(suggestion)
    setLoading(true)
    searchMovies(suggestion).then((data) => {
      if (Array.isArray(data)) {
        setMovies(data.slice(0, 5))
        setParsed(null)
      } else {
        setMovies(data.results.slice(0, 5))
        setParsed(data.parsed)
      }
      setLoading(false)
    })
  }

  const theme = darkMode
    ? {
        bg: 'bg-black',
        text: 'text-white',
        accent: 'text-yellow-400',
        accentBg: 'bg-yellow-400',
        border: 'border-yellow-400',
        hoverBorder: 'hover:border-yellow-400',
        glow: 'bg-yellow-500',
        cardBg: 'bg-zinc-900',
        cardHover: 'hover:bg-zinc-800',
        placeholder: 'placeholder-gray-500',
        mutedText: 'text-gray-400',
        buttonText: 'text-black',
        buttonHover: 'hover:bg-yellow-300',
        shadow: 'shadow-yellow-400',
      }
    : {
        bg: 'bg-yellow-400',
        text: 'text-black',
        accent: 'text-black',
        accentBg: 'bg-black',
        border: 'border-black',
        hoverBorder: 'hover:border-black',
        glow: 'bg-black',
        cardBg: 'bg-yellow-300',
        cardHover: 'hover:bg-yellow-200',
        placeholder: 'placeholder-gray-700',
        mutedText: 'text-gray-700',
        buttonText: 'text-yellow-400',
        buttonHover: 'hover:bg-gray-900',
        shadow: 'shadow-black',
      }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Raleway:wght@400;500;600;700;800&display=swap');
        * { font-family: 'Raleway', sans-serif; }
      `}</style>

      <main
        className={`min-h-screen ${theme.bg} ${theme.text} relative overflow-hidden transition-colors duration-300`}
      >
        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`fixed top-6 right-6 z-50 p-3 rounded-full ${theme.cardBg} ${theme.border} border-2 ${theme.cardHover} transition-all hover:scale-110`}
        >
          {darkMode ? (
            <Sun className="w-6 h-6 text-yellow-400" />
          ) : (
            <Moon className="w-6 h-6 text-black" />
          )}
        </button>

        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute top-20 left-10 w-72 h-72 ${theme.glow} opacity-5 rounded-full blur-3xl`}></div>
          <div className={`absolute bottom-20 right-10 w-96 h-96 ${theme.glow} opacity-5 rounded-full blur-3xl`}></div>
          <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] ${theme.glow} opacity-3 rounded-full blur-3xl`}></div>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Film className={`w-10 h-10 ${theme.accent}`} />
              <h1 className={`text-5xl font-bold ${theme.accent}`}>Movie Moodboard</h1>
              <Sparkles className={`w-10 h-10 ${theme.accent}`} />
            </div>
            <p className={`${theme.mutedText} text-lg`}>Discover films that match your vibe</p>
          </div>

          {/* Search Bar */}
          <div className="w-full max-w-2xl mb-8">
            <div className="relative">
              <input
                type="text"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="How are you feeling? (e.g., lonely but hopeful, adventurous, nostalgic...)"
                className={`w-full p-4 pr-32 rounded-2xl ${theme.cardBg} border-2 ${theme.border} border-opacity-30 ${theme.text} ${theme.placeholder} focus:outline-none transition-all`}
              />
              <button
                onClick={handleSearch}
                disabled={loading}
                className={`absolute right-2 top-1/2 transform -translate-y-1/2 ${theme.accentBg} ${theme.buttonText} px-6 py-2 rounded-xl ${theme.buttonHover} transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg ${theme.shadow}`}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 border-2 ${
                        darkMode
                          ? 'border-black border-opacity-30 border-t-black'
                          : 'border-yellow-400 border-opacity-30 border-t-yellow-400'
                      } rounded-full animate-spin`}
                    ></div>
                    Searching...
                  </span>
                ) : (
                  'Find Movies'
                )}
              </button>
            </div>
          </div>

          {/* Mood Suggestions */}
          {!movies.length && (
            <div className="flex flex-wrap gap-3 mb-12 justify-center">
              {moodSuggestions.map((s, i) => {
                const Icon = s.icon
                return (
                  <button
                    key={i}
                    onClick={() => handleSuggestionClick(s.text)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full ${theme.cardBg} border-2 ${theme.border} border-opacity-30 ${theme.hoverBorder} ${theme.cardHover} transition-all hover:scale-105 ${theme.accent}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="capitalize font-medium">{s.text}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Movies Grid */}
          {loading ? (
            <div className={`flex items-center gap-3 ${theme.accent}`}>
              <div
                className={`w-6 h-6 border-3 ${
                  darkMode
                    ? 'border-yellow-400 border-opacity-30 border-t-yellow-400'
                    : 'border-black border-opacity-30 border-t-black'
                } rounded-full animate-spin`}
              ></div>
              <p>Finding the perfect movies for your mood...</p>
            </div>
          ) : (
            movies.length > 0 && (
              <div className="w-full max-w-6xl">
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles className={`w-5 h-5 ${theme.accent}`} />
                  <h2 className="text-2xl font-semibold">
                    Movies for <span className={theme.accent}>{mood}</span>
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {movies.map((m) => (
                    <div
                      key={m.id}
                      className="group cursor-pointer transform transition-all duration-300 hover:scale-105"
                    >
                      <div
                        className={`relative overflow-hidden rounded-xl shadow-2xl border-2 border-transparent ${theme.hoverBorder} transition-all`}
                      >
                        {m.poster_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w500${m.poster_path}`}
                            alt={m.title}
                            className="w-full h-auto transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div
                            className={`${theme.cardBg} aspect-[2/3] flex items-center justify-center`}
                          >
                            <Film className="w-12 h-12 text-gray-700" />
                          </div>
                        )}
                      </div>
                      <p
                        className={`mt-3 text-sm font-medium text-center ${theme.mutedText} transition-colors group-hover:text-yellow-400`}
                      >
                        {m.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {/* Gemini Debug Panel */}
          {!loading && parsed && (
            <div className="mt-10 bg-opacity-10 p-4 rounded-lg text-sm text-gray-400 max-w-xl overflow-x-auto">
              <pre>{JSON.stringify(parsed, null, 2)}</pre>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
