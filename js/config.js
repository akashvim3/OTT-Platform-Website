// ========================================
// FlixVerse - Configuration
// ========================================

// TMDb API Configuration
// IMPORTANT: Get your free API key from https://www.themoviedb.org/settings/api
// Paste your key below (keep the quotes)
export const TMDB_API_KEY = '16a6206e37d21e717d55ef4459d3ba2d'; // <-- INSERT YOUR API KEY HERE

// Validate API key on load
if (!TMDB_API_KEY && typeof window !== 'undefined') {
    console.warn('⚠️ Warning: TMDb API key not configured. Some features may not work. Please add your key to js/config.js');
}

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';

// Image sizes (TMDb standard sizes)
export const IMAGE_SIZES = {
    poster: {
        small: 'w185',
        medium: 'w342',
        large: 'w500',
        xlarge: 'w780',
        original: 'original'
    },
    backdrop: {
        small: 'w300',
        medium: 'w780',
        large: 'w1280',
        original: 'original'
    },
    profile: {
        small: 'w45',
        medium: 'w185',
        large: 'h632',
        original: 'original'
    }
};

// Cache settings
export const CACHE_TTL = 3600000; // 1 hour in milliseconds
export const CACHE_PREFIX = 'flixverse_api_cache';

// LocalStorage keys
export const STORAGE_KEYS = {
    AUTH_TOKEN: 'flixverse_auth_token',
    CURRENT_PROFILE: 'flixverse_current_profile',
    PROFILES: 'flixverse_profiles',
    LANGUAGE: 'flixverse_language',
    HIGH_CONTRAST: 'flixverse_high_contrast',
    DOWNLOADS: 'flixverse_downloads'
};

// App settings
export const APP_CONFIG = {
    defaultLanguage: 'en',
    maxProfiles: 5,
    skipIntroTime: { start: 10, end: 90 }, // seconds
    skipCreditsTime: { start: -120 }, // seconds from end
    autoplayNextEpisodeDelay: 10, // seconds
    searchDebounceDelay: 400, // milliseconds
    toastDuration: 3000 // milliseconds
};
