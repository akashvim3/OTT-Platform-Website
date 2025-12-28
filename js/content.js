// ========================================
// FlixVerse - Content Management
// ========================================

import * as api from './api.js';
import { formatYear, formatRuntime, lazyLoadImages, showToast, getQueryParam, createElement } from './utils.js';
import { isInWatchlist, addToWatchlist, removeFromWatchlist } from './watchlist.js';
import { getCurrentProfile } from './auth.js';
import { translate } from './language.js';

/**
 * Create content card
 */
export function createContentCard(item) {
    const type = item.media_type || (item.first_air_date ? 'tv' : 'movie');
    const title = item.title || item.name;
    const releaseDate = item.release_date || item.first_air_date;
    const posterPath = item.poster_path;

    const card = createElement('div', { className: 'content-card' });

    // Lazy loading image
    const img = createElement('img', {
        className: 'content-card-image',
        'data-src': api.getImageUrl(posterPath, 'medium', 'poster'),
        alt: title,
        loading: 'lazy'
    });

    // Skeleton while loading
    if (!img.complete) {
        img.style.display = 'none';
        const skeleton = createElement('div', { className: 'content-card-skeleton' });
        card.appendChild(skeleton);

        img.onload = () => {
            skeleton.remove();
            img.style.display = 'block';
        };
    }

    card.appendChild(img);

    // Overlay
    const overlay = createElement('div', { className: 'content-card-overlay' });
    overlay.innerHTML = `
        <h3 class="content-card-title">${title}</h3>
        <div class="content-card-meta">
            <span>${formatYear(releaseDate)}</span>
            ${item.vote_average ? `<span>⭐ ${item.vote_average.toFixed(1)}</span>` : ''}
        </div>
        <div class="content-card-actions">
            <button class="card-action-btn play-btn" aria-label="Play" data-id="${item.id}" data-type="${type}">
                <svg width="16" height="16" fill="currentColor">
                    <path d="M5 3v10l8-5z"></path>
                </svg>
            </button>
            <button class="card-action-btn watchlist-btn ${isInWatchlist(item.id) ? 'active' : ''}" aria-label="Add to list" data-id="${item.id}" data-type="${type}">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M8 3v10M3 8h10"></path>
                </svg>
            </button>
            <button class="card-action-btn info-btn" aria-label="More info" data-id="${item.id}" data-type="${type}">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="8" cy="8" r="6"></circle>
                    <path d="M8 11V8M8 5h.01"></path>
                </svg>
            </button>
        </div>
    `;

    card.appendChild(overlay);

    // Event listeners
    const playBtn = overlay.querySelector('.play-btn');
    const watchlistBtn = overlay.querySelector('.watchlist-btn');
    const infoBtn = overlay.querySelector('.info-btn');

    playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.location.href = `player.html?id=${item.id}&type=${type}`;
    });

    watchlistBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isInWatchlist(item.id)) {
            removeFromWatchlist(item.id);
            watchlistBtn.classList.remove('active');
            showToast(translate('removed_from_list'));
        } else {
            addToWatchlist(item.id, type);
            watchlistBtn.classList.add('active');
            showToast(translate('added_to_list'));
        }
    });

    infoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.location.href = `details.html?id=${item.id}&type=${type}`;
    });

    card.addEventListener('click', () => {
        window.location.href = `details.html?id=${item.id}&type=${type}`;
    });

    return card;
}

/**
 * Load content row
 */
export async function loadContentRow(containerId, fetchFunction, ...args) {
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
        const data = await fetchFunction(...args);
        const results = data.results || [];

        container.innerHTML = '';

        if (results.length === 0) {
            container.innerHTML = '<p style="padding: 0 4%; color: var(--text-secondary);">No content available</p>';
            return;
        }

        const fragment = document.createDocumentFragment();
        results.slice(0, 20).forEach(item => {
            fragment.appendChild(createContentCard(item));
        });

        container.appendChild(fragment);
        lazyLoadImages(container);

    } catch (error) {
        console.error('Error loading content row:', error);
        container.innerHTML = `<p style="padding: 0 4%; color: var(--error-color);">${error.message}</p>`;
    }
}

/**
 * Initialize home page
 */
export async function initHomePage() {
    try {
        // Load hero
        const trending = await api.getTrending('all', 'day');
        if (trending.results && trending.results.length > 0) {
            const hero = trending.results[0];
            updateHero(hero);
        }

        // Load content rows
        await Promise.all([
            loadContentRow('trending-row', api.getTrending, 'all', 'week'),
            loadContentRow('popular-movies-row', api.getPopularMovies),
            loadContentRow('top-series-row', api.getTopRatedSeries),
            loadContentRow('action-row', api.getMoviesByGenre, 28),
            loadContentRow('comedy-row', api.getSeriesByGenre, 35)
        ]);

    } catch (error) {
        console.error('Error initializing home page:', error);
        showToast(error.message);
    }
}

/**
 * Update hero section
 */
function updateHero(item) {
    const heroSection = document.getElementById('hero-section');
    const title = item.title || item.name;
    const overview = item.overview;
    const backdropPath = item.backdrop_path;
    const type = item.media_type || (item.first_air_date ? 'tv' : 'movie');

    if (backdropPath) {
        heroSection.style.backgroundImage = `url(${api.getImageUrl(backdropPath, 'large', 'backdrop')})`;
    }

    document.getElementById('hero-title').textContent = title;
    document.getElementById('hero-overview').textContent = overview;

    const meta = [];
    if (item.vote_average) meta.push(`⭐ ${item.vote_average.toFixed(1)}`);
    if (item.release_date || item.first_air_date) {
        meta.push(formatYear(item.release_date || item.first_air_date));
    }
    document.getElementById('hero-meta').innerHTML = meta.join(' • ');

    // Play button
    document.getElementById('hero-play-btn').onclick = () => {
        window.location.href = `player.html?id=${item.id}&type=${type}`;
    };

    // Info button
    document.getElementById('hero-info-btn').onclick = () => {
        window.location.href = `details.html?id=${item.id}&type=${type}`;
    };
}

/**
 * Initialize movies page
 */
export async function initMoviesPage() {
    let currentPage = 1;
    let currentFilters = {};
    let isLoading = false;

    const grid = document.getElementById('movies-grid');
    const loadMoreBtn = document.getElementById('load-more-btn');
    const genreFilter = document.getElementById('genre-filter');
    const yearFilter = document.getElementById('year-filter');
    const ratingFilter = document.getElementById('rating-filter');
    const sortFilter = document.getElementById('sort-filter');

    // Load genres
    try {
        const genresData = await api.getGenres('movie');
        genresData.genres.forEach(genre => {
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
    for (let year = currentYear; year >= 1900; year -= 10) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = `${year}s`;
        yearFilter.appendChild(option);
    }

    async function loadMovies(reset = false) {
        if (isLoading) return;
        isLoading = true;

        if (reset) {
            currentPage = 1;
            grid.innerHTML = '';
        }

        try {
            const params = {
                page: currentPage,
                sort_by: sortFilter.value
            };

            if (currentFilters.genre) params.with_genres = currentFilters.genre;
            if (currentFilters.year) {
                params.primary_release_year = currentFilters.year;
            }
            if (currentFilters.rating) {
                params['vote_average.gte'] = currentFilters.rating;
            }

            const data = await api.discoverMovies(params);

            if (data.results.length === 0) {
                if (currentPage === 1) {
                    grid.innerHTML = '<div class="empty-state"><p>No movies found</p></div>';
                }
                loadMoreBtn.style.display = 'none';
            } else {
                const fragment = document.createDocumentFragment();
                data.results.forEach(movie => {
                    fragment.appendChild(createContentCard(movie));
                });
                grid.appendChild(fragment);
                lazyLoadImages(grid);

                loadMoreBtn.style.display = currentPage < data.total_pages ? 'block' : 'none';
            }

        } catch (error) {
            console.error('Error loading movies:', error);
            showToast(error.message);
        } finally {
            isLoading = false;
        }
    }

    // Filter event listeners
    genreFilter.addEventListener('change', () => {
        currentFilters.genre = genreFilter.value;
        loadMovies(true);
    });

    yearFilter.addEventListener('change', () => {
        currentFilters.year = yearFilter.value;
        loadMovies(true);
    });

    ratingFilter.addEventListener('change', () => {
        currentFilters.rating = ratingFilter.value;
        loadMovies(true);
    });

    sortFilter.addEventListener('change', () => {
        loadMovies(true);
    });

    loadMoreBtn.addEventListener('click', () => {
        currentPage++;
        loadMovies();
    });

    // Initial load
    await loadMovies();
}

/**
 * Initialize series page
 */
export async function initSeriesPage() {
    let currentPage = 1;
    let currentFilters = {};
    let isLoading = false;

    const grid = document.getElementById('series-grid');
    const loadMoreBtn = document.getElementById('load-more-btn');
    const genreFilter = document.getElementById('genre-filter');
    const yearFilter = document.getElementById('year-filter');
    const ratingFilter = document.getElementById('rating-filter');
    const sortFilter = document.getElementById('sort-filter');

    // Load genres
    try {
        const genresData = await api.getGenres('tv');
        genresData.genres.forEach(genre => {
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
    for (let year = currentYear; year >= 1950; year -= 10) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = `${year}s`;
        yearFilter.appendChild(option);
    }

    async function loadSeries(reset = false) {
        if (isLoading) return;
        isLoading = true;

        if (reset) {
            currentPage = 1;
            grid.innerHTML = '';
        }

        try {
            const params = {
                page: currentPage,
                sort_by: sortFilter.value
            };

            if (currentFilters.genre) params.with_genres = currentFilters.genre;
            if (currentFilters.year) {
                params.first_air_date_year = currentFilters.year;
            }
            if (currentFilters.rating) {
                params['vote_average.gte'] = currentFilters.rating;
            }

            const data = await api.discoverSeries(params);

            if (data.results.length === 0) {
                if (currentPage === 1) {
                    grid.innerHTML = '<div class="empty-state"><p>No series found</p></div>';
                }
                loadMoreBtn.style.display = 'none';
            } else {
                const fragment = document.createDocumentFragment();
                data.results.forEach(series => {
                    fragment.appendChild(createContentCard(series));
                });
                grid.appendChild(fragment);
                lazyLoadImages(grid);

                loadMoreBtn.style.display = currentPage < data.total_pages ? 'block' : 'none';
            }

        } catch (error) {
            console.error('Error loading series:', error);
            showToast(error.message);
        } finally {
            isLoading = false;
        }
    }

    // Filter event listeners
    genreFilter.addEventListener('change', () => {
        currentFilters.genre = genreFilter.value;
        loadSeries(true);
    });

    yearFilter.addEventListener('change', () => {
        currentFilters.year = yearFilter.value;
        loadSeries(true);
    });

    ratingFilter.addEventListener('change', () => {
        currentFilters.rating = ratingFilter.value;
        loadSeries(true);
    });

    sortFilter.addEventListener('change', () => {
        loadSeries(true);
    });

    loadMoreBtn.addEventListener('click', () => {
        currentPage++;
        loadSeries();
    });

    // Initial load
    await loadSeries();
}

/**
 * Initialize details page
 */
export async function initDetailsPage() {
    const id = getQueryParam('id');
    const type = getQueryParam('type') || 'movie';

    if (!id) {
        window.location.href = '404.html';
        return;
    }

    try {
        const details = type === 'movie'
            ? await api.getMovieDetails(id)
            : await api.getSeriesDetails(id);

        renderDetails(details, type);

    } catch (error) {
        console.error('Error loading details:', error);
        showToast(error.message);
    }
}

/**
 * Render details page
 */
function renderDetails(details, type) {
    const title = details.title || details.name;
    const overview = details.overview;
    const backdropPath = details.backdrop_path;

    // Hero background
    const hero = document.getElementById('details-hero');
    if (backdropPath) {
        hero.style.backgroundImage = `url(${api.getImageUrl(backdropPath, 'original', 'backdrop')})`;
    }

    // Title and overview
    document.getElementById('details-title').textContent = title;
    document.getElementById('details-overview').textContent = overview;

    // Meta information
    const meta = [];
    if (details.vote_average) {
        meta.push(`<span class="rating">⭐ ${details.vote_average.toFixed(1)}</span>`);
    }
    if (details.release_date || details.first_air_date) {
        meta.push(`<span>${formatYear(details.release_date || details.first_air_date)}</span>`);
    }
    if (details.runtime) {
        meta.push(`<span>${formatRuntime(details.runtime)}</span>`);
    }
    if (details.genres) {
        meta.push(`<span>${details.genres.map(g => g.name).join(', ')}</span>`);
    }

    document.getElementById('details-meta').innerHTML = meta.join('');

    // Buttons
    document.getElementById('play-btn').onclick = () => {
        window.location.href = `player.html?id=${details.id}&type=${type}`;
    };

    const watchlistBtn = document.getElementById('watchlist-btn');
    if (isInWatchlist(details.id)) {
        watchlistBtn.innerHTML = `
            <svg width="24" height="24" fill="currentColor" stroke="currentColor" stroke-width="2" style="margin-right: 8px;">
                <path d="M5 13l4 4L19 7"></path>
            </svg>
            <span>${translate('in_my_list')}</span>
        `;
    }

    watchlistBtn.onclick = () => {
        if (isInWatchlist(details.id)) {
            removeFromWatchlist(details.id);
            watchlistBtn.innerHTML = `
                <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px;">
                    <path d="M12 5v14M5 12h14"></path>
                </svg>
                <span>${translate('add_to_list')}</span>
            `;
            showToast(translate('removed_from_list'));
        } else {
            addToWatchlist(details.id, type);
            watchlistBtn.innerHTML = `
                <svg width="24" height="24" fill="currentColor" stroke="currentColor" stroke-width="2" style="margin-right: 8px;">
                    <path d="M5 13l4 4L19 7"></path>
                </svg>
                <span>${translate('in_my_list')}</span>
            `;
            showToast(translate('added_to_list'));
        }
    };

    // Cast
    if (details.credits && details.credits.cast) {
        const castRow = document.getElementById('cast-row');
        castRow.innerHTML = '';

        details.credits.cast.slice(0, 10).forEach(person => {
            const card = document.createElement('div');
            card.className = 'cast-card';
            card.innerHTML = `
                <img src="${api.getImageUrl(person.profile_path, 'medium', 'profile')}"
                     alt="${person.name}" class="cast-image">
                <div class="cast-name">${person.name}</div>
                <div class="cast-character">${person.character}</div>
            `;
            castRow.appendChild(card);
        });
    }

    // Similar content
    if (details.similar && details.similar.results) {
        loadContentRow('similar-row', () => Promise.resolve(details.similar));
    }

    // Trailer
    if (details.videos && details.videos.results) {
        const trailer = details.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
        if (trailer) {
            const trailerSection = document.getElementById('trailer-section');
            trailerSection.style.display = 'block';
            document.getElementById('trailer-container').innerHTML = `
                <iframe src="https://www.youtube.com/embed/${trailer.key}"
                        frameborder="0" allowfullscreen></iframe>
            `;
        }
    }

    // Episodes (for TV shows)
    if (type === 'tv' && details.seasons) {
        renderSeasons(details);
    }
}

/**
 * Render seasons/episodes
 */
async function renderSeasons(details) {
    const episodesSection = document.getElementById('episodes-section');
    const seasonSelect = document.getElementById('season-select');
    const episodesGrid = document.getElementById('episodes-grid');

    episodesSection.style.display = 'block';

    // Populate season select
    details.seasons.forEach(season => {
        if (season.season_number === 0) return; // Skip specials
        const option = document.createElement('option');
        option.value = season.season_number;
        option.textContent = `${season.name}`;
        seasonSelect.appendChild(option);
    });

    async function loadEpisodes(seasonNumber) {
        try {
            const season = await api.getSeasonDetails(details.id, seasonNumber);
            episodesGrid.innerHTML = '';

            season.episodes.forEach(episode => {
                const card = document.createElement('div');
                card.className = 'episode-card';
                card.innerHTML = `
                    <img src="${api.getImageUrl(episode.still_path, 'medium', 'backdrop')}"
                         alt="${episode.name}" class="episode-thumbnail">
                    <div class="episode-info">
                        <div class="episode-number">Episode ${episode.episode_number}</div>
                        <h4 class="episode-title">${episode.name}</h4>
                        <p class="episode-overview">${episode.overview || 'No description available'}</p>
                    </div>
                `;

                card.onclick = () => {
                    window.location.href = `player.html?id=${details.id}&type=tv&season=${seasonNumber}&episode=${episode.episode_number}`;
                };

                episodesGrid.appendChild(card);
            });

        } catch (error) {
            console.error('Error loading episodes:', error);
        }
    }

    seasonSelect.addEventListener('change', () => {
        loadEpisodes(seasonSelect.value);
    });

    // Load first season
    if (details.seasons.length > 0) {
        const firstSeason = details.seasons.find(s => s.season_number > 0) || details.seasons[0];
        seasonSelect.value = firstSeason.season_number;
        loadEpisodes(firstSeason.season_number);
    }
}

/**
 * Initialize downloads page
 */
export function initDownloadsPage() {
    const downloadsList = document.getElementById('downloads-list');
    const emptyState = document.getElementById('empty-state');
    const downloads = JSON.parse(localStorage.getItem('flixverse_downloads') || '[]');

    if (downloads.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    downloadsList.innerHTML = '';
    downloads.forEach(download => {
        const item = createElement('div', { className: 'download-item' });
        item.innerHTML = `
            <img src="${download.poster}" alt="${download.title}" class="download-thumbnail">
            <div class="download-info">
                <h3 class="download-title">${download.title}</h3>
                <div class="download-meta">${download.type} • ${download.quality} • ${download.size}</div>
                <div class="download-progress">
                    <span>Downloaded ${download.progress}%</span>
                    <div class="download-progress-bar">
                        <div class="download-progress-fill" style="width: ${download.progress}%"></div>
                    </div>
                </div>
                <div class="download-actions">
                    <button class="btn btn-primary btn-sm">${download.progress === 100 ? 'Watch' : 'Resume'}</button>
                    <button class="btn btn-secondary btn-sm delete-download" data-id="${download.id}">Delete</button>
                </div>
            </div>
        `;

        downloadsList.appendChild(item);
    });

    // Delete buttons
    downloadsList.querySelectorAll('.delete-download').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            const updated = downloads.filter(d => d.id !== id);
            localStorage.setItem('flixverse_downloads', JSON.stringify(updated));
            initDownloadsPage();
            showToast('Download removed');
        });
    });
}
