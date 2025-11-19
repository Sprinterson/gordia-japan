/**
 * Bunpro API Client
 *
 * API uses public key in URL path: /api/user/{apiKey}/endpoint
 */

const BASE_URL = 'https://bunpro.jp/api/user';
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

// Study Queue metadata (API only returns counts, not items)
export interface BunproStudyQueueInfo {
  reviews_available: number;
  next_review_date: number; // Unix timestamp
  reviews_available_next_hour: number;
  reviews_available_next_day: number;
}

interface BunproStudyQueueResponse {
  user_information: {
    username: string;
    grammar_point_count: number;
    ghost_review_count: number;
    creation_date: number;
  };
  requested_information: BunproStudyQueueInfo;
}

export class RateLimitError extends BunproError {
  constructor() {
    super('Too many requests', 429);
    this.name = 'RateLimitError';
  }
}

/**
 * Fetch user information from Bunpro
 * Uses study_queue endpoint which returns user info
 */
export async function fetchUser(apiKey: string): Promise<BunproUser> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    // Bunpro API uses public key in URL path
    const response = await fetch(`${BASE_URL}/${apiKey}/study_queue`, {
      method: 'GET',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.status === 401 || response.status === 404) {
      throw new InvalidApiKeyError();
    }

    if (response.status === 429) {
      throw new RateLimitError();
    }

    if (!response.ok) {
      throw new BunproError(`API error: ${response.status}`, response.status);
    }

    const json: BunproStudyQueueResponse = await response.json();

    // Extract user info from study_queue response
    const userInfo = json.user_information;

    return {
      id: 0, // API doesn't return user ID
      username: userInfo?.username || 'Bunpro User',
      grammarPointCount: userInfo?.grammar_point_count || 0,
      ghostReviewCount: userInfo?.ghost_review_count || 0,
      createdAt: userInfo?.creation_date
        ? new Date(userInfo.creation_date * 1000).toISOString()
        : new Date().toISOString(),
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

/**
 * Fetch study queue info from Bunpro
 * Note: API only returns counts, not actual grammar items
 */
export async function fetchStudyQueueInfo(apiKey: string): Promise<BunproStudyQueueInfo> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    // Bunpro API uses public key in URL path
    const response = await fetch(`${BASE_URL}/${apiKey}/study_queue`, {
      method: 'GET',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.status === 401 || response.status === 404) {
      throw new InvalidApiKeyError();
    }

    if (response.status === 429) {
      throw new RateLimitError();
    }

    if (!response.ok) {
      throw new BunproError(`API error: ${response.status}`, response.status);
    }

    const json: BunproStudyQueueResponse = await response.json();

    return json.requested_information;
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
