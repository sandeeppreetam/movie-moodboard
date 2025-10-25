export async function parseMoodWithGemini(text: string) {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) {
    console.error('Gemini route failed:', await res.text())
    return {}
  }
  return await res.json()
}
