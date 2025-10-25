import axios from "axios";
import { parseMoodWithGemini } from "./gemini";

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_KEY;
const TMDB_BASE = "https://api.themoviedb.org/3";

const genreMap: Record<string, number> = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Music: 10402,
  Mystery: 9648,
  Romance: 10749,
  "Science Fiction": 878,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

// Helper: search person → IDs
async function getPersonIds(names: string[]): Promise<number[]> {
  const ids: number[] = [];
  for (const name of names) {
    try {
      const res = await axios.get(`${TMDB_BASE}/search/person`, {
        params: { api_key: TMDB_API_KEY, query: name },
      });
      const id = res.data?.results?.[0]?.id;
      if (id) ids.push(id);
    } catch {
      console.error("Cast lookup failed for", name);
    }
  }
  return ids;
}

// Helper: search keyword → IDs
async function getKeywordIds(keywords: string[]): Promise<number[]> {
  const ids: number[] = [];
  for (const word of keywords) {
    try {
      const res = await axios.get(`${TMDB_BASE}/search/keyword`, {
        params: { api_key: TMDB_API_KEY, query: word },
      });
      const id = res.data?.results?.[0]?.id;
      if (id) ids.push(id);
    } catch {
      console.error("Keyword lookup failed for", word);
    }
  }
  return ids;
}

export async function searchMovies(mood: string) {
  const parsed = await parseMoodWithGemini(mood);
  console.log("Gemini Parsed:", parsed);

  // If user said “movies like X” or gave specific keywords → search by title
  if (parsed.keywords && parsed.keywords.length === 1 && parsed.keywords[0].length > 2) {
    const keyword = parsed.keywords[0];
    console.log(`Switching to direct search for: ${keyword}`);
    const res = await axios.get(`${TMDB_BASE}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query: keyword,
        include_adult: false,
        language: "en-US",
      },
    });
    return { results: res.data.results, parsed };
  }

  // Otherwise → discovery mode
  const genres = (parsed.genres || ["Drama"]).map(
    (g: string) => genreMap[g] || 18
  );
  const yearRange = parsed.yearRange || [1970, new Date().getFullYear()];
  const sortBy = parsed.sortBy || "popularity.desc";
  const includeAdult = parsed.includeAdult ?? false;
  const language = parsed.language || "en";

  const castIds = parsed.cast ? await getPersonIds(parsed.cast) : [];
  const directorIds = parsed.director ? await getPersonIds(parsed.director) : [];
  const keywordIds = parsed.keywords ? await getKeywordIds(parsed.keywords) : [];

  const params: Record<string, string | number | boolean> = {
    api_key: TMDB_API_KEY!,
    with_genres: genres.join(","),
    "primary_release_date.gte": `${yearRange[0]}-01-01`,
    "primary_release_date.lte": `${yearRange[1]}-12-31`,
    sort_by: sortBy,
    include_adult: includeAdult,
    language,
    page: 1,
  };

  if (castIds.length) params["with_cast"] = castIds.join(",");
  if (directorIds.length) params["with_crew"] = directorIds.join(",");
  if (keywordIds.length) params["with_keywords"] = keywordIds.join(",");

  console.log("Final TMDB Query:", params);

  const res = await axios.get(`${TMDB_BASE}/discover/movie`, { params });
  return { results: res.data.results, parsed };
}
