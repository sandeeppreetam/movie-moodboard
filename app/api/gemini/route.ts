import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { text } = await req.json()

    const geminiRes = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' +
        process.env.NEXT_PUBLIC_GEMINI_KEY,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `
You are helping to find movies from The Movie Database (TMDB).

Given this description: "${text}"

1. If the user mentions a specific movie (e.g., "like Harry Potter", "like Interstellar"), 
   identify that movie’s general mood, genre, and themes, and return **those** as genres or keywords. 
   Do NOT simply repeat the title as a keyword.

2. If the user describes a feeling or topic, infer suitable genres, keywords, and people.

Return ONLY valid JSON in this format:
{
  "genres": [<TMDB genre names>],
  "yearRange": [<startYear>, <endYear>],
  "sortBy": "<popularity.desc | vote_average.desc | release_date.desc>",
  "includeAdult": <true/false>,
  "language": "<2-letter code>",
  "cast": [<actor names>],
  "director": [<director names>],
  "keywords": [<themes or settings like 'space', 'magic', 'war', 'high school'>]
}
If something isn’t mentioned, skip it.
Return only raw JSON. No markdown, no backticks.
                  `,
                },
              ],
            },
          ],
        }),
      }
    )

    const data = await geminiRes.json()
    let output = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'

    // Clean up markdown fences or junk around JSON
    output = output.replace(/```json|```/g, '').trim()

    // Parse safely
    const parsed = JSON.parse(output)

    return NextResponse.json(parsed)
  } catch (e: any) {
    console.error('Gemini API error:', e)
    return NextResponse.json({ error: e.message || 'Parsing failed' }, { status: 500 })
  }
}
