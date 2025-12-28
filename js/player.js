// ========================================
// FlixVerse - Custom Video Player
// ========================================

import { getQueryParam, formatTime, showToast } from './utils.js';
import { updateContinueWatching, getPlaybackPosition, addToHistory } from './watchlist.js';
import { APP_CONFIG } from './config.js';
import * as api from './api.js';

let player = null;
let playerState = {
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    isFullscreen: false,
    currentQuality: '1080p',
    playbackRate: 1,
    currentSubtitle: null,
    skipIntroShown: false,
    skipCreditsShown: false
};

/**
 * Initialize player
 */
export async function initPlayer() {
    const id = getQueryParam('id');
    const type = getQueryParam('type') || 'movie';
    const season = getQueryParam('season');
    const episode = getQueryParam('episode');

    if (!id) {
        window.location.href = '404.html';
        return;
    }

    player = document.getElementById('video-player');

    try {
        // Fetch content details
        const details = type === 'movie'
            ? await api.getMovieDetails(id)
            : await api.getSeriesDetails(id);

        setupPlayer(details, type, season, episode);
        setupControls();
        setupKeyboardShortcuts();

        // Add to history
        addToHistory(id, type);

    } catch (error) {
        console.error('Error initializing player:', error);
        showToast(error.message);
    }
}

/**
 * Setup player with content info
 */
function setupPlayer(details, type, season, episode) {
    const title = details.title || details.name;

    document.getElementById('player-title').textContent = title;

    if (type === 'tv' && season && episode) {
        document.getElementById('player-subtitle').textContent = `Season ${season} • Episode ${episode}`;
        document.getElementById('episodes-btn').style.display = 'flex';
    }

    // Resume playback
    const savedTime = getPlaybackPosition(details.id);
    if (savedTime > 0) {
        player.currentTime = savedTime;
        showToast(`Resuming from ${formatTime(savedTime)}`);
    }

    // Setup quality menu
    setupQualityMenu();

    // Setup subtitles menu
    setupSubtitlesMenu();

    // Setup speed menu
    setupSpeedMenu();

    // Setup audio menu
    setupAudioMenu();
}

/**
 * Setup player controls
 */
function setupControls() {
    const overlay = document.getElementById('player-overlay');
    const controls = document.getElementById('player-controls');
    const bigPlayBtn = document.getElementById('big-play-btn');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const progressBar = document.getElementById('progress-bar');
    const volumeBtn = document.getElementById('volume-btn');
    const volumeSlider = document.getElementById('volume-slider');
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    const backBtn = document.getElementById('back-btn');
    const rewindBtn = document.getElementById('rewind-btn');
    const forwardBtn = document.getElementById('forward-btn');
    const pipBtn = document.getElementById('pip-btn');

    // Auto-hide controls
    let controlsTimeout;
    const showControls = () => {
        overlay.classList.add('active');
        clearTimeout(controlsTimeout);
        controlsTimeout = setTimeout(() => {
            if (playerState.isPlaying) {
                overlay.classList.remove('active');
            }
        }, 3000);
    };

    document.getElementById('player-container').addEventListener('mousemove', showControls);
    document.getElementById('player-container').addEventListener('touchstart', showControls);

    // Play/Pause
    const togglePlay = () => {
        if (player.paused) {
            player.play();
            playerState.isPlaying = true;
            bigPlayBtn.style.display = 'none';
            playPauseBtn.querySelector('.play-icon').style.display = 'none';
            playPauseBtn.querySelector('.pause-icon').style.display = 'block';
        } else {
            player.pause();
            playerState.isPlaying = false;
            bigPlayBtn.style.display = 'flex';
            playPauseBtn.querySelector('.play-icon').style.display = 'block';
            playPauseBtn.querySelector('.pause-icon').style.display = 'none';
        }
    };

    bigPlayBtn.addEventListener('click', togglePlay);
    playPauseBtn.addEventListener('click', togglePlay);
    player.addEventListener('click', togglePlay);

    // Progress bar
    player.addEventListener('timeupdate', () => {
        playerState.currentTime = player.currentTime;
        playerState.duration = player.duration;

        const progress = (player.currentTime / player.duration) * 100;
        progressBar.value = progress;
        document.getElementById('progress-bar-fill').style.width = `${progress}%`;

        document.getElementById('current-time').textContent = formatTime(player.currentTime);
        document.getElementById('duration').textContent = formatTime(player.duration);

        // Save progress every 5 seconds
        if (Math.floor(player.currentTime) % 5 === 0) {
            const id = getQueryParam('id');
            const type = getQueryParam('type') || 'movie';
            updateContinueWatching(id, type, player.currentTime, player.duration);
        }

        // Skip intro/credits
        checkSkipButtons();
    });

    progressBar.addEventListener('input', (e) => {
        const time = (e.target.value / 100) * player.duration;
        player.currentTime = time;
    });

    // Volume
    volumeBtn.addEventListener('click', () => {
        if (player.muted) {
            player.muted = false;
            volumeBtn.querySelector('.volume-muted-icon').style.display = 'none';
            volumeBtn.querySelector('.volume-high-icon').style.display = 'block';
        } else {
            player.muted = true;
            volumeBtn.querySelector('.volume-muted-icon').style.display = 'block';
            volumeBtn.querySelector('.volume-high-icon').style.display = 'none';
        }
    });

    volumeSlider.addEventListener('input', (e) => {
        player.volume = e.target.value / 100;
        playerState.volume = player.volume;
    });

    // Rewind/Forward
    rewindBtn.addEventListener('click', () => {
        player.currentTime = Math.max(0, player.currentTime - 10);
    });

    forwardBtn.addEventListener('click', () => {
        player.currentTime = Math.min(player.duration, player.currentTime + 10);
    });

    // Fullscreen
    fullscreenBtn.addEventListener('click', toggleFullscreen);

    // Picture-in-Picture
    pipBtn.addEventListener('click', async () => {
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
            } else {
                await player.requestPictureInPicture();
            }
        } catch (error) {
            console.error('PiP error:', error);
            showToast('Picture-in-Picture not supported');
        }
    });

    // Back button
    backBtn.addEventListener('click', () => {
        window.history.back();
    });

    // Buffer progress
    player.addEventListener('progress', () => {
        if (player.buffered.length > 0) {
            const bufferedEnd = player.buffered.end(player.buffered.length - 1);
            const bufferProgress = (bufferedEnd / player.duration) * 100;
            document.getElementById('progress-bar-buffer').style.width = `${bufferProgress}%`;
        }
    });
}

/**
 * Setup keyboard shortcuts
 */
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') return;

        switch(e.key) {
            case ' ':
            case 'k':
                e.preventDefault();
                document.getElementById('play-pause-btn').click();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                player.currentTime -= 5;
                break;
            case 'ArrowRight':
                e.preventDefault();
                player.currentTime += 5;
                break;
            case 'ArrowUp':
                e.preventDefault();
                player.volume = Math.min(1, player.volume + 0.1);
                document.getElementById('volume-slider').value = player.volume * 100;
                break;
            case 'ArrowDown':
                e.preventDefault();
                player.volume = Math.max(0, player.volume - 0.1);
                document.getElementById('volume-slider').value = player.volume * 100;
                break;
            case 'f':
                e.preventDefault();
                toggleFullscreen();
                break;
            case 'm':
                e.preventDefault();
                document.getElementById('volume-btn').click();
                break;
        }
    });
}

/**
 * Toggle fullscreen
 */
function toggleFullscreen() {
    const container = document.getElementById('player-container');

    if (!document.fullscreenElement) {
        container.requestFullscreen();
        document.getElementById('fullscreen-btn').querySelector('.fullscreen-open-icon').style.display = 'none';
        document.getElementById('fullscreen-btn').querySelector('.fullscreen-close-icon').style.display = 'block';
    } else {
        document.exitFullscreen();
        document.getElementById('fullscreen-btn').querySelector('.fullscreen-open-icon').style.display = 'block';
        document.getElementById('fullscreen-btn').querySelector('.fullscreen-close-icon').style.display = 'none';
    }
}

/**
 * Check and show skip buttons
 */
function checkSkipButtons() {
    const skipIntroBtn = document.getElementById('skip-intro-btn');
    const skipCreditsBtn = document.getElementById('skip-credits-btn');

    // Skip intro (appears between 10-90 seconds)
    if (player.currentTime >= APP_CONFIG.skipIntroTime.start &&
        player.currentTime <= APP_CONFIG.skipIntroTime.end &&
        !playerState.skipIntroShown) {
        skipIntroBtn.style.display = 'block';
        playerState.skipIntroShown = true;

        skipIntroBtn.querySelector('button').onclick = () => {
            player.currentTime = APP_CONFIG.skipIntroTime.end;
            skipIntroBtn.style.display = 'none';
        };
    } else if (player.currentTime > APP_CONFIG.skipIntroTime.end) {
        skipIntroBtn.style.display = 'none';
    }

    // Skip credits (last 2 minutes)
    const creditsStart = player.duration + APP_CONFIG.skipCreditsTime.start;
    if (player.currentTime >= creditsStart && !playerState.skipCreditsShown) {
        skipCreditsBtn.style.display = 'block';
        playerState.skipCreditsShown = true;

        skipCreditsBtn.querySelector('button').onclick = () => {
            // Play next episode or go back
            showNextEpisodeOverlay();
        };
    }
}

/**
 * Show next episode overlay
 */
function showNextEpisodeOverlay() {
    const overlay = document.getElementById('next-episode-overlay');
    const countdown = document.getElementById('countdown-number');
    const progress = document.getElementById('countdown-progress');

    overlay.style.display = 'block';

    let timeLeft = APP_CONFIG.autoplayNextEpisodeDelay;
    countdown.textContent = timeLeft;

    const interval = setInterval(() => {
        timeLeft--;
        countdown.textContent = timeLeft;

        const dashOffset = 163 - (163 * (timeLeft / APP_CONFIG.autoplayNextEpisodeDelay));
        progress.style.strokeDashoffset = dashOffset;

        if (timeLeft <= 0) {
            clearInterval(interval);
            // Navigate to next episode
            showToast('Playing next episode...');
        }
    }, 1000);

    document.getElementById('cancel-autoplay').onclick = () => {
        clearInterval(interval);
        overlay.style.display = 'none';
    };
}

/**
 * Setup quality menu
 */
function setupQualityMenu() {
    const btn = document.getElementById('quality-btn');
    const menu = document.getElementById('quality-menu');
    const list = document.getElementById('quality-list');

    const qualities = ['360p', '480p', '720p', '1080p', '4K'];

    list.innerHTML = '';
    qualities.forEach(quality => {
        const item = document.createElement('div');
        item.className = 'settings-menu-item';
        if (quality === playerState.currentQuality) {
            item.classList.add('active');
        }
        item.innerHTML = `<span>${quality}</span><span>✓</span>`;

        item.addEventListener('click', () => {
            changeQuality(quality);
            menu.style.display = 'none';
        });

        list.appendChild(item);
    });

    btn.addEventListener('click', () => {
        closeAllMenus();
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    });
}

/**
 * Change video quality (simulated)
 */
function changeQuality(quality) {
    playerState.currentQuality = quality;

    // Show buffering overlay
    const buffering = document.getElementById('buffering-overlay');
    const qualityLabel = document.getElementById('quality-label');
    qualityLabel.textContent = ` ${quality}`;
    buffering.style.display = 'flex';

    // Simulate quality change
    setTimeout(() => {
        buffering.style.display = 'none';
        showToast(`Quality changed to ${quality}`);
    }, 1500);
}

/**
 * Setup subtitles menu
 */
function setupSubtitlesMenu() {
    const btn = document.getElementById('subtitles-btn');
    const menu = document.getElementById('subtitles-menu');
    const list = document.getElementById('subtitles-list');

    const tracks = Array.from(player.textTracks);

    list.innerHTML = '<div class="settings-menu-item active"><span>Off</span><span>✓</span></div>';

    tracks.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = 'settings-menu-item';
        item.innerHTML = `<span>${track.label}</span>`;

        item.addEventListener('click', () => {
            // Disable all tracks
            tracks.forEach(t => t.mode = 'hidden');
            // Enable selected track
            track.mode = 'showing';
            playerState.currentSubtitle = index;
            menu.style.display = 'none';
            showToast(`Subtitles: ${track.label}`);
        });

        list.appendChild(item);
    });

    btn.addEventListener('click', () => {
        closeAllMenus();
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    });
}

/**
 * Setup speed menu
 */
function setupSpeedMenu() {
    const btn = document.getElementById('speed-btn');
    const menu = document.getElementById('speed-menu');
    const list = document.getElementById('speed-list');
    const label = btn.querySelector('.speed-label');

    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

    list.innerHTML = '';
    speeds.forEach(speed => {
        const item = document.createElement('div');
        item.className = 'settings-menu-item';
        if (speed === playerState.playbackRate) {
            item.classList.add('active');
        }
        item.innerHTML = `<span>${speed}x</span><span>✓</span>`;

        item.addEventListener('click', () => {
            player.playbackRate = speed;
            playerState.playbackRate = speed;
            label.textContent = `${speed}x`;
            menu.style.display = 'none';
            showToast(`Speed: ${speed}x`);
        });

        list.appendChild(item);
    });

    btn.addEventListener('click', () => {
        closeAllMenus();
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    });
}

/**
 * Setup audio menu (simulated)
 */
function setupAudioMenu() {
    const btn = document.getElementById('audio-btn');
    const menu = document.getElementById('audio-menu');
    const list = document.getElementById('audio-list');

    const audioTracks = ['English', 'Spanish', 'Hindi', 'French'];

    list.innerHTML = '';
    audioTracks.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = 'settings-menu-item';
        if (index === 0) item.classList.add('active');
        item.innerHTML = `<span>${track}</span><span>✓</span>`;

        item.addEventListener('click', () => {
            menu.style.display = 'none';
            showToast(`Audio: ${track}`);
        });

        list.appendChild(item);
    });

    btn.addEventListener('click', () => {
        closeAllMenus();
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    });
}

/**
 * Close all menus
 */
function closeAllMenus() {
    document.querySelectorAll('.settings-menu').forEach(menu => {
        menu.style.display = 'none';
    });
}
