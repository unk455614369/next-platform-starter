const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

class APIClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async request(endpoint: string, options?: RequestInit) {
    const url = `${this.baseUrl}/api/v1${endpoint}`
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`)
    }

    return response.json()
  }

  async getEnvironmentData(lat: number, lon: number, radius?: number) {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lon.toString(),
      ...(radius && { radius: radius.toString() }),
    })
    return this.request(`/env/current?${params}`)
  }

  async submitMood(data: { moodEmoji: string; text?: string; lat: number; lon: number }) {
    return this.request('/mood', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getPulseAggregate(bbox: [number, number, number, number]) {
    const params = new URLSearchParams({
      bbox: bbox.join(','),
    })
    return this.request(`/pulse/aggregate?${params}`)
  }

  async getRecommendations(lat: number, lon: number) {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lon.toString(),
    })
    return this.request(`/recommendations?${params}`)
  }

  async completeAction(actionId: string) {
    return this.request(`/actions/${actionId}/complete`, {
      method: 'POST',
    })
  }

  async getPoints() {
    return this.request('/points/me')
  }

  async getEthicsTraces(limit: number = 20) {
    const params = new URLSearchParams({
      limit: limit.toString(),
    })
    return this.request(`/ethics/traces?${params}`)
  }

  async sendMentorMessage(message: string, context?: { lat?: number; lon?: number }) {
    return this.request('/mentor/respond', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    })
  }
}

export const apiClient = new APIClient(API_URL)
