interface Env {
  GAME_CACHE: KVNamespace
  AI: Ai
}

interface WorldIdeaRequest {
  prompt?: unknown
}

interface CachedIdea {
  idea: string
  createdAt: string
}

function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  })
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

async function createWorldIdea(request: Request, env: Env): Promise<Response> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return json({ error: 'Send a JSON request body.' }, 415)
  }

  let body: WorldIdeaRequest
  try {
    body = (await request.json()) as WorldIdeaRequest
  } catch {
    return json({ error: 'The request body is not valid JSON.' }, 400)
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  if (prompt.length < 8 || prompt.length > 600) {
    return json({ error: 'Describe your world in 8 to 600 characters.' }, 400)
  }

  const normalizedPrompt = prompt.toLowerCase().replace(/\s+/g, ' ')
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(normalizedPrompt)
  )
  const cacheKey = `world-idea:v1:${toHex(digest)}`

  try {
    const cached = await env.GAME_CACHE.get(cacheKey)
    if (cached) {
      const value = JSON.parse(cached) as CachedIdea
      return json({ ...value, cached: true })
    }
  } catch {
    // A cache miss or malformed cache entry should not block generation.
  }

  try {
    const result = await env.AI.run('@cf/zai-org/glm-4.7-flash', {
      messages: [
        {
          role: 'system',
          content:
            'You are the world designer for a lightweight voxel sandbox game. Turn the player description into one vivid, practical world concept. Include a short title, biome, terrain shape, atmosphere, three landmarks, and one optional gameplay twist. Keep it under 180 words. Do not claim to modify the game world.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 420,
      temperature: 0.75
    })

    const idea =
      typeof result === 'object' &&
      result !== null &&
      'response' in result &&
      typeof result.response === 'string'
        ? result.response.trim()
        : ''

    if (!idea) {
      return json({ error: 'The world designer returned an empty result. Try again.' }, 502)
    }

    const value: CachedIdea = {
      idea,
      createdAt: new Date().toISOString()
    }

    await env.GAME_CACHE.put(cacheKey, JSON.stringify(value), {
      expirationTtl: 21600
    })

    return json({ ...value, cached: false })
  } catch {
    return json(
      { error: 'World design is temporarily unavailable. Please try again shortly.' },
      503
    )
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return json({
        ok: true,
        service: 'minecraft-js-edition',
        features: ['workers-ai-world-designer', 'kv-response-cache']
      })
    }

    if (url.pathname === '/api/world-idea' && request.method === 'POST') {
      return createWorldIdea(request, env)
    }

    if (url.pathname.startsWith('/api/')) {
      return json({ error: 'API route not found.' }, 404)
    }

    return new Response('Not Found', { status: 404 })
  }
} satisfies ExportedHandler<Env>
