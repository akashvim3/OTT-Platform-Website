
// ========================================
// FlixVerse - TMDb API Client
// ========================================

import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_BASE_URL, IMAGE_SIZES, CACHE_TTL, CACHE_PREFIX } from './config.js';
import { getCurrentLanguage } from './language.js';

// In-flight requests tracker for deduplication
const inFlightRequests = new Map();

// Abort controllers for cancellable requests
const abortControllers = new Map();

/**
 * Build TMDb image URL
 */
export function getImageUrl(path, size = 'medium', type = 'poster') {
    if (!path) return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"%3E%3Crect fill="%23181818" width="400" height="600"/%3E%3C/svg%3E';
    const sizeStr = IMAGE_SIZES[type][size] || IMAGE_SIZES[type].medium;
    return `${TMDB_IMAGE_BASE_URL}${sizeStr}${path}`;
}

/**
 * Generate cache key
 */
function getCacheKey(endpoint, params) {
    const paramStr = new URLSearchParams(params).toString();
    return `${CACHE_PREFIX}_${endpoint}_${paramStr}`;
}

/**
 * Get cached data if valid
 */
function getCachedData(key) {
    try {
        const cached = localStorage.getItem(key);
        if (!cached) return null;

        const { data, timestamp } = JSON.parse(cached);
        const age = Date.now() - timestamp;

        if (age < CACHE_TTL) {
            return data;
        }

        localStorage.removeItem(key);
        return null;
    } catch (error) {
        console.error('Cache read error:', error);
        return null;
    }
}

/**
 * Set cached data
 */
function setCachedData(key, data) {
    try {
        const cacheItem = {
            data,
            timestamp: Date.now()
        };
        localStorage.setItem(key, JSON.stringify(cacheItem));
    } catch (error) {
        console.error('Cache write error:', error);
        // Handle quota exceeded
        if (error.name === 'QuotaExceededError') {
            clearOldCache();
        }
    }
}

/**
 * Clear old cache entries
 */
function clearOldCache() {
    try {
        const keys = Object.keys(localStorage);
        const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));

        // Remove oldest entries
        cacheKeys.slice(0, Math.floor(cacheKeys.length / 2)).forEach(key => {
            localStorage.removeItem(key);
        });
    } catch (error) {
        console.error('Cache clear error:', error);
    }
}

/**
 * Make API request with caching and deduplication
 */
async function makeRequest(endpoint, params = {}, options = {}) {
    const { useCache = true, signal } = options;

    // Check API key
    if (!TMDB_API_KEY) {
        throw new Error('TMDb API key not configured. Please add your key to js/config.js');
    }

    // Add default params
    const fullParams = {
        api_key: TMDB_API_KEY,
        language: getCurrentLanguage(),
        ...params
    };

    const cacheKey = getCacheKey(endpoint, fullParams);

    // Check cache first
    if (useCache) {
        const cached = getCachedData(cacheKey);
        if (cached) {
            return cached;
        }
    }

    // Check for in-flight request (deduplication)
    if (inFlightRequests.has(cacheKey)) {
        return inFlightRequests.get(cacheKey);
    }

    // Build URL
    const url = `${TMDB_BASE_URL}${endpoint}?${new URLSearchParams(fullParams)}`;

    // Create abort controller
    const controller = new AbortController();
    const requestSignal = signal || controller.signal;
    abortControllers.set(cacheKey, controller);

    // Make request
    const requestPromise = fetch(url, { signal: requestSignal })
        .then(async response => {
            if (!response.ok) {
                if (response.status === 429) {
                    throw new Error('Rate limit exceeded. Please wait a moment.');
                }
                throw new Error(`API error: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Cache successful response
            if (useCache) {
                setCachedData(cacheKey, data);
            }
            return data;
        })
        .finally(() => {
            // Clean up
            inFlightRequests.delete(cacheKey);
            abortControllers.delete(cacheKey);
        });

    // Track in-flight request
    inFlightRequests.set(cacheKey, requestPromise);

    return requestPromise;
}

/**
 * Cancel request by cache key
 */
export function cancelRequest(endpoint, params = {}) {
    const cacheKey = getCacheKey(endpoint, params);
    const controller = abortControllers.get(cacheKey);
    if (controller) {
        controller.abort();
        abortControllers.delete(cacheKey);
        inFlightRequests.delete(cacheKey);
    }
}

// ========================================
// API Endpoints
// ========================================

export async function getTrending(mediaType = 'all', timeWindow = 'week') {
    return makeRequest(`/trending/${mediaType}/${timeWindow}`);
}

export async function getPopularMovies(page = 1) {
    return makeRequest('/movie/popular', { page });
}

export async function getPopularSeries(page = 1) {
    return makeRequest('/tv/popular', { page });
}

export async function getTopRatedMovies(page = 1) {
    return makeRequest('/movie/top_rated', { page });
}

export async function getTopRatedSeries(page = 1) {
    return makeRequest('/tv/top_rated', { page });
}

export async function discoverMovies(params = {}) {
    return makeRequest('/discover/movie', params);
}

export async function discoverSeries(params = {}) {
    return makeRequest('/discover/tv', params);
}

export async function getMovieDetails(id) {
    return makeRequest(`/movie/${id}`, { append_to_response: 'credits,videos,similar,recommendations' });
}

export async function getSeriesDetails(id) {
    return makeRequest(`/tv/${id}`, { append_to_response: 'credits,videos,similar,recommendations' });
}

export async function getSeasonDetails(seriesId, seasonNumber) {
    return makeRequest(`/tv/${seriesId}/season/${seasonNumber}`);
}

export async function searchMulti(query, page = 1) {
    if (!query.trim()) return { results: [] };
    return makeRequest('/search/multi', { query, page });
}

export async function searchMovies(query, page = 1) {
    if (!query.trim()) return { results: [] };
    return makeRequest('/search/movie', { query, page });
}

export async function searchSeries(query, page = 1) {
    if (!query.trim()) return { results: [] };
    return makeRequest('/search/tv', { query, page });
}

export async function getGenres(type = 'movie') {
    const endpoint = type === 'movie' ? '/genre/movie/list' : '/genre/tv/list';
    return makeRequest(endpoint);
}

export async function getSimilar(type, id) {
    return makeRequest(`/${type}/${id}/similar`);
}

export async function getRecommendations(type, id) {
    return makeRequest(`/${type}/${id}/recommendations`);
}

export async function getMoviesByGenre(genreId, page = 1) {
    return makeRequest('/discover/movie', { with_genres: genreId, page });
}

export async function getSeriesByGenre(genreId, page = 1) {
    return makeRequest('/discover/tv', { with_genres: genreId, page });
}
