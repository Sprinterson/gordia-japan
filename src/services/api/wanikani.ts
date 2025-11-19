/**
 * WaniKani API Client (V2)
 *
 * https://docs.api.wanikani.com/
 */

const BASE_URL = 'https://api.wanikani.com/v2';
const TIMEOUT_MS = 10000;

// Error types
export class WaniKaniError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'WaniKaniError';
  }
}

export class InvalidApiKeyError extends WaniKaniError {
  constructor() {
    super('Invalid WaniKani API key', 401);
    this.name = 'InvalidApiKeyError';
  }
}

export class NetworkError extends WaniKaniError {
  constructor(message: string = 'Network error') {
    super(message);
    this.name = 'NetworkError';
  }
}

// Types
export interface WaniKaniUser {
  id: string;
  username: string;
  level: number;
  profileUrl: string;
  startedAt: string;
  currentVacationStartedAt: string | null;
  subscription: {
    active: boolean;
    type: string;
    maxLevelGranted: number;
    periodEndsAt: string | null;
  };
  preferences: {
    lessonsAutoplayAudio: boolean;
    lessonsBatchSize: number;
    reviewsAutoplayAudio: boolean;
    reviewsDisplaySrsIndicator: boolean;
  };
}

interface WaniKaniApiResponse<T> {
  object: string;
  url: string;
  data_updated_at: string | null;
  data: T;
}

interface WaniKaniUserData {
  id: string;
  username: string;
  level: number;
  profile_url: string;
  started_at: string;
  current_vacation_started_at: string | null;
  subscription: {
    active: boolean;
    type: string;
    max_level_granted: number;
    period_ends_at: string | null;
  };
  preferences: {
    lessons_autoplay_audio: boolean;
    lessons_batch_size: number;
    reviews_autoplay_audio: boolean;
    reviews_display_srs_indicator: boolean;
  };
}

/**
 * Fetch user information from WaniKani
 */
export async function fetchUser(apiKey: string): Promise<WaniKaniUser> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}/user`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Wanikani-Revision': '20170710',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.status === 401) {
      throw new InvalidApiKeyError();
    }

    if (!response.ok) {
      throw new WaniKaniError(`API error: ${response.status}`, response.status);
    }

    const json: WaniKaniApiResponse<WaniKaniUserData> = await response.json();

    return {
      id: json.data.id,
      username: json.data.username,
      level: json.data.level,
      profileUrl: json.data.profile_url,
      startedAt: json.data.started_at,
      currentVacationStartedAt: json.data.current_vacation_started_at,
      subscription: {
        active: json.data.subscription.active,
        type: json.data.subscription.type,
        maxLevelGranted: json.data.subscription.max_level_granted,
        periodEndsAt: json.data.subscription.period_ends_at,
      },
      preferences: {
        lessonsAutoplayAudio: json.data.preferences.lessons_autoplay_audio,
        lessonsBatchSize: json.data.preferences.lessons_batch_size,
        reviewsAutoplayAudio: json.data.preferences.reviews_autoplay_audio,
        reviewsDisplaySrsIndicator: json.data.preferences.reviews_display_srs_indicator,
      },
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof WaniKaniError) {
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
