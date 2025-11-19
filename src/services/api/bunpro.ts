/**
 * Bunpro API Client
 *
 * https://bunpro.jp/api/docs
 */

const BASE_URL = 'https://bunpro.jp/api/v5';
const TIMEOUT_MS = 10000;

// Error types
export class BunproError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'BunproError';
  }
}

export class InvalidApiKeyError extends BunproError {
  constructor() {
    super('Invalid Bunpro API key', 401);
    this.name = 'InvalidApiKeyError';
  }
}

export class NetworkError extends BunproError {
  constructor(message: string = 'Network error') {
    super(message);
    this.name = 'NetworkError';
  }
}

// Types
export interface BunproUser {
  id: number;
  username: string;
  grammarPointCount: number;
  ghostReviewCount: number;
  createdAt: string;
}

interface BunproUserData {
  id: number;
  username: string;
  grammar_point_count: number;
  ghost_review_count: number;
  created_at: string;
}

interface BunproApiResponse {
  data: BunproUserData;
}

/**
 * Fetch user information from Bunpro
 */
export async function fetchUser(apiKey: string): Promise<BunproUser> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}/user`, {
      method: 'GET',
      headers: {
        'Authorization': `Token token=${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.status === 401) {
      throw new InvalidApiKeyError();
    }

    if (!response.ok) {
      throw new BunproError(`API error: ${response.status}`, response.status);
    }

    const json: BunproApiResponse = await response.json();

    return {
      id: json.data.id,
      username: json.data.username,
      grammarPointCount: json.data.grammar_point_count,
      ghostReviewCount: json.data.ghost_review_count,
      createdAt: json.data.created_at,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof BunproError) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new NetworkError('Request timeout');
      }
      throw new NetworkError(error.message);
    }

    throw new NetworkError('Unknown error');
  }
}
