// ========================================
// FlixVerse - Multi-language Support
// ========================================

import { STORAGE_KEYS } from './config.js';
import { getStorage, setStorage } from './utils.js';

// Translation dictionary
const translations = {
    en: {
        play: 'Play',
        more_info: 'More Info',
        add_to_list: 'Add to My List',
        in_my_list: 'In My List',
        removed_from_list: 'Removed from My List',
        added_to_list: 'Added to My List',
        continue_watching: 'Continue Watching',
        trending_now: 'Trending Now',
        popular_movies: 'Popular Movies',
        top_rated_series: 'Top Rated Series',
        action_movies: 'Action Movies',
        comedy_series: 'Comedy Series',
        my_list: 'My List',
        movies: 'Movies',
        series: 'Series',
        downloads: 'Downloads',
        live_tv: 'Live TV',
        search_results: 'Search Results',
        no_results: 'No results found',
        view_all_results: 'View all results',
        load_more: 'Load More',
        genre: 'Genre',
        year: 'Year',
        rating: 'Rating',
        sort_by: 'Sort By',
        all_genres: 'All Genres',
        all_years: 'All Years',
        most_popular: 'Most Popular',
        highest_rated: 'Highest Rated',
        newest: 'Newest',
        oldest: 'Oldest',
        relevance: 'Relevance',
        type: 'Type',
        all: 'All',
        people: 'People',
        trailer: 'Trailer',
        episodes: 'Episodes',
        cast: 'Cast',
        more_like_this: 'More Like This',
        download: 'Download',
        sign_in: 'Sign In',
        sign_out: 'Sign Out',
        manage_profiles: 'Manage Profiles',
        who_is_watching: "Who's watching?",
        edit_profile: 'Edit Profile',
        add_profile: 'Add Profile',
        delete_profile: 'Delete Profile',
        save: 'Save',
        cancel: 'Cancel',
        name: 'Name',
        kids_mode: 'Kids Mode',
        kids_mode_help: 'Only show content suitable for children',
        age_limit: 'Age Limit',
        choose_avatar: 'Choose Avatar',
        offline_viewing: 'Watch offline anytime',
        no_downloads: 'No downloads yet',
        download_message: 'Download content to watch offline',
        browse_content: 'Browse Content',
        list_empty: 'Your list is empty',
        add_content_message: 'Add movies and series to watch them later',
        watch_live: 'Watch live streams and events',
        featured_channels: 'Featured Channels',
        upcoming_events: 'Upcoming Events',
        live: 'LIVE',
        set_reminder: 'Set Reminder',
        skip_intro: 'Skip Intro',
        skip_credits: 'Skip Credits',
        next_episode: 'Next Episode',
        subtitles: 'Subtitles',
        audio: 'Audio',
        quality: 'Quality',
        playback_speed: 'Playback Speed',
        remember_me: 'Remember me',
        need_help: 'Need help?',
        demo_note: 'Demo Mode: Enter any email/password to continue'
    },
    hi: {
        play: 'चलाएं',
        more_info: 'अधिक जानकारी',
        add_to_list: 'मेरी सूची में जोड़ें',
        in_my_list: 'मेरी सूची में',
        removed_from_list: 'सूची से हटाया गया',
        added_to_list: 'सूची में जोड़ा गया',
        continue_watching: 'देखना जारी रखें',
        trending_now: 'अभी ट्रेंडिंग',
        popular_movies: 'लोकप्रिय फ़िल्में',
        top_rated_series: 'शीर्ष रेटेड सीरीज़',
        action_movies: 'एक्शन फ़िल्में',
        comedy_series: 'कॉमेडी सीरीज़',
        my_list: 'मेरी सूची',
        movies: 'फ़िल्में',
        series: 'सीरीज़',
        downloads: 'डाउनलोड',
        live_tv: 'लाइव टीवी',
        search_results: 'खोज परिणाम',
        no_results: 'कोई परिणाम नहीं मिला',
        view_all_results: 'सभी परिणाम देखें',
        load_more: 'और लोड करें',
        genre: 'शैली',
        year: 'वर्ष',
        rating: 'रेटिंग',
        sort_by: 'इसके अनुसार क्रमबद्ध करें'
    },
    es: {
        play: 'Reproducir',
        more_info: 'Más información',
        add_to_list: 'Añadir a mi lista',
        in_my_list: 'En mi lista',
        removed_from_list: 'Eliminado de mi lista',
        added_to_list: 'Añadido a mi lista',
        continue_watching: 'Seguir viendo',
        trending_now: 'Tendencias',
        popular_movies: 'Películas populares',
        top_rated_series: 'Series mejor valoradas',
        action_movies: 'Películas de acción',
        comedy_series: 'Series de comedia',
        my_list: 'Mi lista',
        movies: 'Películas',
        series: 'Series',
        downloads: 'Descargas',
        live_tv: 'TV en vivo',
        search_results: 'Resultados de búsqueda',
        no_results: 'No se encontraron resultados',
        view_all_results: 'Ver todos los resultados',
        load_more: 'Cargar más'
    },
    fr: {
        play: 'Lecture',
        more_info: "Plus d'infos",
        add_to_list: 'Ajouter à ma liste',
        in_my_list: 'Dans ma liste',
        removed_from_list: 'Retiré de ma liste',
        added_to_list: 'Ajouté à ma liste',
        continue_watching: 'Reprendre',
        trending_now: 'Tendances actuelles',
        popular_movies: 'Films populaires',
        top_rated_series: 'Séries les mieux notées',
        my_list: 'Ma liste',
        movies: 'Films',
        series: 'Séries'
    },
    de: {
        play: 'Abspielen',
        more_info: 'Weitere Infos',
        add_to_list: 'Zu meiner Liste hinzufügen',
        in_my_list: 'In meiner Liste',
        removed_from_list: 'Von meiner Liste entfernt',
        added_to_list: 'Zu meiner Liste hinzugefügt',
        continue_watching: 'Weiterschauen',
        trending_now: 'Aktuell im Trend',
        my_list: 'Meine Liste',
        movies: 'Filme',
        series: 'Serien'
    },
    ja: {
        play: '再生',
        more_info: '詳細情報',
        add_to_list: 'マイリストに追加',
        in_my_list: 'マイリスト',
        continue_watching: '視聴を続ける',
        my_list: 'マイリスト',
        movies: '映画',
        series: 'シリーズ'
    },
    ko: {
        play: '재생',
        more_info: '상세 정보',
        add_to_list: '내가 찜한 콘텐츠에 추가',
        in_my_list: '내가 찜한 콘텐츠',
        continue_watching: '시청 중인 콘텐츠',
        my_list: '내가 찜한 콘텐츠',
        movies: '영화',
        series: '시리즈'
    },
    pt: {
        play: 'Reproduzir',
        more_info: 'Mais informações',
        add_to_list: 'Adicionar à minha lista',
        in_my_list: 'Na minha lista',
        continue_watching: 'Continuar assistindo',
        my_list: 'Minha lista',
        movies: 'Filmes',
        series: 'Séries'
    }
};

/**
 * Get current language
 */
export function getCurrentLanguage() {
    return getStorage(STORAGE_KEYS.LANGUAGE, 'en');
}

/**
 * Set language
 */
export function setLanguage(lang) {
    setStorage(STORAGE_KEYS.LANGUAGE, lang);
    updatePageLanguage();
}

/**
 * Get translation
 */
export function translate(key) {
    const lang = getCurrentLanguage();
    return translations[lang]?.[key] || translations.en[key] || key;
}

/**
 * Update page language
 */
export function updatePageLanguage() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translation = translate(key);
        if (translation) {
            if (el.tagName === 'INPUT' && el.type !== 'submit') {
                el.placeholder = translation;
            } else {
                el.textContent = translation;
            }
        }
    });
}

/**
 * Initialize language selector
 */
export function initLanguageSelector() {
    const select = document.getElementById('language-select');
    if (!select) return;

    // Set current language
    select.value = getCurrentLanguage();

    // Change handler
    select.addEventListener('change', () => {
        setLanguage(select.value);
        // Reload page to apply new language to API requests
        window.location.reload();
    });
}

/**
 * Get TMDb language code
 */
export function getTMDbLanguageCode() {
    const lang = getCurrentLanguage();
    const mapping = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'ja': 'ja-JP',
        'ko': 'ko-KR',
        'pt': 'pt-BR'
    };
    return mapping[lang] || 'en-US';
}
