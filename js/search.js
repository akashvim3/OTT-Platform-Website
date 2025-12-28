// ========================================
// FlixVerse - Search Functionality
// ========================================

import * as api from './api.js';
import { debounce } from './utils.js';
import { createContentCard } from './content.js';
import { translate } from './language.js';

let currentSearchQuery = '';
let currentAbortController = null;

/**
 * Initialize navbar search
 */
export function initNavbarSearch() {
    const searchBtn = document.getElementById('search-btn');
    const searchBar = document.getElementById('search-bar');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');

    if (!searchBtn || !searchBar || !searchInput || !searchResults) return;

    // Toggle search bar
    searchBtn.addEventListener('click', () => {
        const isActive = searchBar.classList.toggle('active');
        if (isActive) {
            searchInput.focus();
        } else {
            searchInput.value = '';
            searchResults.classList.remove('active');
        }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!searchBar.contains(e.target) && !searchBtn.contains(e.target)) {
            searchBar.classList.remove('active');
            searchResults.classList.remove('active');
        }
    });

    // Debounced search
    const debouncedSearch = debounce(async (query) => {
        if (!query.trim()) {
            searchResults.classList.remove('active');
            return;
        }

        // Cancel previous request
        if (currentAbortController) {
            currentAbortController.abort();
        }

        currentAbortController = new AbortController();

        try {
            const data = await api.searchMulti(query);
            displayQuickResults(data.results.slice(0, 5), searchResults);
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Search error:', error);
            }
        }
    }, 400);

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        currentSearchQuery = query;
        debouncedSearch(query);
    });

    // Navigate to search page on Enter
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && currentSearchQuery.trim()) {
            window.location.href = `search.html?q=${encodeURIComponent(currentSearchQuery)}`;
        }
    });
}

/**
 * Display quick search results
 */
function displayQuickResults(results, container) {
    container.innerHTML = '';

    if (results.length === 0) {
        container.innerHTML = `<div style="padding: 16px; color: var(--text-secondary);">${translate('no_results')}</div>`;
        container.classList.add('active');
        return;
    }

    results.forEach(item => {
        const type = item.media_type || (item.first_air_date ? 'tv' : 'movie');
        const title = item.title || item.name;
        const year = item.release_date || item.first_air_date;

        const resultItem = document.createElement('a');
        resultItem.className = 'search-result-item';
        resultItem.href = `details.html?id=${item.id}&type=${type}`;
        resultItem.innerHTML = `
            <img src="${api.getImageUrl(item.poster_path, 'small', 'poster')}"
                 alt="${title}"
                 style="width: 50px; height: 75px; object-fit: cover; border-radius: 4px; margin-right: 12px;">
            <div>
                <div style="font-weight: 600;">${title}</div>
                <div style="font-size: 12px; color: var(--text-secondary);">
                    ${year ? new Date(year).getFullYear() : ''} • ${type === 'movie' ? 'Movie' : 'TV Show'}
                </div>
            </div>
        `;

        container.appendChild(resultItem);
    });

    // View all results link
    const viewAll = document.createElement('a');
    viewAll.className = 'search-result-item';
    viewAll.href = `search.html?q=${encodeURIComponent(currentSearchQuery)}`;
    viewAll.style.fontWeight = '600';
    viewAll.style.justifyContent = 'center';
    viewAll.innerHTML = `${translate('view_all_results')} →`;
    container.appendChild(viewAll);

    container.classList.add('active');
}

/**
 * Initialize search page
 */
export async function initSearchPage() {
    const searchInput = document.getElementById('search-page-input');
    const resultsGrid = document.getElementById('search-results-grid');
    const resultsTitle = document.getElementById('search-results-title');
    const resultsCount = document.getElementById('search-results-count');
    const emptyState = document.getElementById('search-empty-state');
    const loadMoreBtn = document.getElementById('load-more-btn');

    const typeFilter = document.getElementById('type-filter');
    const genreFilter = document.getElementById('genre-filter');
    const yearFilter = document.getElementById('year-filter');
    const sortFilter = document.getElementById('sort-filter');

    let currentPage = 1;
    let currentQuery = '';
    let currentFilters = {
        type: 'all'
    };
    let totalResults = 0;

    // Get initial query from URL
    const urlParams = new URLSearchParams(window.location.search);
    const initialQuery = urlParams.get('q') || '';
    searchInput.value = initialQuery;

    // Load genres
    try {
        const movieGenres = await api.getGenres('movie');
        const tvGenres = await api.getGenres('tv');

        const allGenres = [...movieGenres.genres, ...tvGenres.genres];
        const uniqueGenres = Array.from(new Map(allGenres.map(g => [g.id, g])).values());

        uniqueGenres.forEach(genre => {
            const option = document.createElement('option');
            option.value = genre.id;
            option.textContent = genre.name;
            genreFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading genres:', error);
    }

    // Populate year filter
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= 1900; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    }

    async function performSearch(reset = false) {
        const query = searchInput.value.trim();

        if (!query) {
            resultsGrid.innerHTML = '';
            emptyState.style.display = 'none';
            resultsCount.textContent = '';
            return;
        }

        if (reset) {
            currentPage = 1;
            resultsGrid.innerHTML = '';
        }

        currentQuery = query;

        try {
            let data;

            if (currentFilters.type === 'movie') {
                data = await api.searchMovies(query, currentPage);
            } else if (currentFilters.type === 'tv') {
                data = await api.searchSeries(query, currentPage);
            } else {
                data = await api.searchMulti(query, currentPage);
            }

            // Apply filters
            let results = data.results || [];

            if (currentFilters.genre) {
                results = results.filter(item =>
                    item.genre_ids && item.genre_ids.includes(parseInt(currentFilters.genre))
                );
            }

            if (currentFilters.year) {
                results = results.filter(item => {
                    const year = item.release_date || item.first_air_date;
                    return year && year.startsWith(currentFilters.year);
                });
            }

            // Apply sorting
            if (currentFilters.sort === 'popularity') {
                results.sort((a, b) => b.popularity - a.popularity);
            } else if (currentFilters.sort === 'rating') {
                results.sort((a, b) => b.vote_average - a.vote_average);
            } else if (currentFilters.sort === 'newest') {
                results.sort((a, b) => {
                    const dateA = a.release_date || a.first_air_date || '';
                    const dateB = b.release_date || b.first_air_date || '';
                    return dateB.localeCompare(dateA);
                });
            }

            if (reset) {
                totalResults = results.length;
            } else {
                totalResults += results.length;
            }

            if (results.length === 0) {
                if (currentPage === 1) {
                    emptyState.style.display = 'flex';
                    resultsGrid.style.display = 'none';
                }
                loadMoreBtn.style.display = 'none';
            } else {
                emptyState.style.display = 'none';
                resultsGrid.style.display = 'grid';

                const fragment = document.createDocumentFragment();
                results.forEach(item => {
                    fragment.appendChild(createContentCard(item));
                });
                resultsGrid.appendChild(fragment);

                loadMoreBtn.style.display = currentPage < data.total_pages ? 'block' : 'none';
            }

            resultsCount.textContent = `${totalResults} result${totalResults !== 1 ? 's' : ''} found`;

        } catch (error) {
            console.error('Search error:', error);
            resultsCount.textContent = 'Search error occurred';
        }
    }

    // Search input with debounce
    const debouncedSearch = debounce(() => performSearch(true), 400);
    searchInput.addEventListener('input', debouncedSearch);

    // Filter change handlers
    typeFilter.addEventListener('change', () => {
        currentFilters.type = typeFilter.value;
        performSearch(true);
    });

    genreFilter.addEventListener('change', () => {
        currentFilters.genre = genreFilter.value;
        performSearch(true);
    });

    yearFilter.addEventListener('change', () => {
        currentFilters.year = yearFilter.value;
        performSearch(true);
    });

    sortFilter.addEventListener('change', () => {
        currentFilters.sort = sortFilter.value;
        performSearch(true);
    });

    loadMoreBtn.addEventListener('click', () => {
        currentPage++;
        performSearch(false);
    });

    // Initial search if query exists
    if (initialQuery) {
        performSearch(true);
    }
}
