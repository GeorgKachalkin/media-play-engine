/**
 * Media Play Engine (MPE)
 * @description Легковесный медиаплеер с поддержкой плейлистов
 * @version 1.0.0
 * @date 2026-06-26
 * @license MIT
 * @copyright 2026 GeorgKachalkin
 * @author GeorgKachalkin + Qwen Assistant
 */

(function() {
    'use strict';

    class MediaPlayEngine {
        constructor(container) {
            this.container = container;
            this.playerId = container.dataset.mpeId;
            this.type = container.dataset.mpeType || 'video';
            this.playlist = this.parsePlaylist();
            this.currentIndex = 0;
            this.media = null;
            this.isPlaying = false;
            this.init();
        }

        parsePlaylist() {
            const items = [];
            const playlistEl = this.container.querySelector('.mpe-playlist');
            if (!playlistEl) return items;

            playlistEl.querySelectorAll('.mpe-playlist-item').forEach((item, index) => {
                items.push({
                    src: item.dataset.src,
                    title: item.dataset.title || '',
                    index: index
                });
            });

            return items;
        }

        init() {
            // Используем СУЩЕСТВУЮЩИЙ медиа элемент из HTML
            this.media = this.container.querySelector('.mpe-media-wrapper video, .mpe-media-wrapper audio');
            
            if (!this.media) {
                console.error('[MPE] Media element not found in', this.container);
                return;
            }

            // Настраиваем существующий элемент
            this.media.controls = false;
            this.media.preload = 'metadata';
            this.media.volume = 1.0;
            this.media.muted = false;
            
            if (this.type === 'video') {
                this.media.setAttribute('playsinline', '');
            }

            // Создаём контролы
            this.createControls();

            // Если есть плейлист — загружаем первый трек
            if (this.playlist.length > 0) {
                this.loadMedia(this.currentIndex);
            }

            // Привязываем события
            this.bindEvents();

            // Инициализируем плейлист
            this.initPlaylist();
            
            // Обновляем иконку громкости
            this.updateVolumeIcon();
        }

        createControls() {
            const controlsHTML = `
                <div class="mpe-controls">
                    <div class="mpe-controls-top">
                        <button class="mpe-btn mpe-play" title="Воспроизвести">
                            <span class="mpe-icon-play">▶</span>
                            <span class="mpe-icon-pause" style="display:none;">⏸</span>
                        </button>
                        <div class="mpe-progress-container">
                            <div class="mpe-progress-bar">
                                <div class="mpe-progress-filled"></div>
                            </div>
                            <div class="mpe-time">
                                <span class="mpe-current-time">0:00</span>
                                <span class="mpe-duration">0:00</span>
                            </div>
                        </div>
                        <button class="mpe-btn mpe-volume" title="Громкость">
                            <span class="mpe-icon-volume">🔊</span>
                        </button>
                        <input type="range" class="mpe-volume-slider" min="0" max="1" step="0.05" value="1">
                        ${this.type === 'video' ? '<button class="mpe-btn mpe-fullscreen" title="Полный экран">⛶</button>' : ''}
                    </div>
                    <div class="mpe-title"></div>
                </div>
            `;

            this.container.insertAdjacentHTML('beforeend', controlsHTML);
        }

        bindEvents() {
            // Play/Pause
            this.container.querySelector('.mpe-play').addEventListener('click', () => this.togglePlay());

            // Клик по видео
            this.media.addEventListener('click', () => this.togglePlay());

            // Progress bar
            const progressBar = this.container.querySelector('.mpe-progress-bar');
            progressBar.addEventListener('click', (e) => this.seek(e));

            // Time update
            this.media.addEventListener('timeupdate', () => this.updateProgress());

            // Duration loaded
            this.media.addEventListener('loadedmetadata', () => this.updateDuration());

            // Ended
            this.media.addEventListener('ended', () => this.next());

            // Volume slider
            const volumeSlider = this.container.querySelector('.mpe-volume-slider');
            volumeSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                this.setVolume(value);
            });

            // Volume button (mute/unmute)
            this.container.querySelector('.mpe-volume').addEventListener('click', () => this.toggleMute());

            // Fullscreen
            if (this.type === 'video') {
                this.container.querySelector('.mpe-fullscreen').addEventListener('click', () => this.toggleFullscreen());
            }
            
            // События изменения громкости
            this.media.addEventListener('volumechange', () => {
                this.updateVolumeIcon();
                const volumeSlider = this.container.querySelector('.mpe-volume-slider');
                if (volumeSlider) {
                    volumeSlider.value = this.media.muted ? 0 : this.media.volume;
                }
            });
        }

        initPlaylist() {
            const items = this.container.querySelectorAll('.mpe-playlist-item');
            items.forEach((item, index) => {
                item.addEventListener('click', () => this.loadMedia(index));
            });

            this.updatePlaylistActive();
        }

        loadMedia(index) {
            if (index < 0 || index >= this.playlist.length) return;

            this.currentIndex = index;
            const item = this.playlist[index];

            this.media.src = item.src;
            this.media.load();
            
            // Восстанавливаем громкость после загрузки
            this.media.volume = 1.0;
            this.media.muted = false;

            // Обновляем заголовок
            const titleEl = this.container.querySelector('.mpe-title');
            if (titleEl) {
                titleEl.textContent = item.title || `Трек ${index + 1}`;
            }

            // Обновляем плейлист
            this.updatePlaylistActive();

            // Обновляем volume slider
            const volumeSlider = this.container.querySelector('.mpe-volume-slider');
            if (volumeSlider) {
                volumeSlider.value = 1;
            }
            
            this.updateVolumeIcon();

            // Автозапуск
            this.media.play().catch(() => {
                // Браузер может блокировать автозапуск
            });
        }

        updatePlaylistActive() {
            const items = this.container.querySelectorAll('.mpe-playlist-item');
            items.forEach((item, index) => {
                item.classList.toggle('active', index === this.currentIndex);
            });
        }

        togglePlay() {
            if (this.media.paused) {
                this.media.play();
            } else {
                this.media.pause();
            }
        }

        seek(e) {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            this.media.currentTime = percent * this.media.duration;
        }

        updateProgress() {
            const percent = (this.media.currentTime / this.media.duration) * 100;
            const filled = this.container.querySelector('.mpe-progress-filled');
            if (filled) {
                filled.style.width = percent + '%';
            }

            const currentTimeEl = this.container.querySelector('.mpe-current-time');
            if (currentTimeEl) {
                currentTimeEl.textContent = this.formatTime(this.media.currentTime);
            }

            // Обновляем иконку play/pause
            const playIcon = this.container.querySelector('.mpe-icon-play');
            const pauseIcon = this.container.querySelector('.mpe-icon-pause');
            if (playIcon && pauseIcon) {
                if (this.media.paused) {
                    playIcon.style.display = '';
                    pauseIcon.style.display = 'none';
                } else {
                    playIcon.style.display = 'none';
                    pauseIcon.style.display = '';
                }
            }
        }

        updateDuration() {
            const durationEl = this.container.querySelector('.mpe-duration');
            if (durationEl) {
                durationEl.textContent = this.formatTime(this.media.duration);
            }
        }

        formatTime(seconds) {
            if (isNaN(seconds)) return '0:00';
            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return mins + ':' + (secs < 10 ? '0' : '') + secs;
        }

        setVolume(value) {
            value = parseFloat(value);
            if (isNaN(value)) value = 1.0;
            
            this.media.volume = value;
            this.media.muted = (value === 0);
            this.updateVolumeIcon();
        }

        toggleMute() {
            this.media.muted = !this.media.muted;
            const volumeSlider = this.container.querySelector('.mpe-volume-slider');
            if (volumeSlider) {
                volumeSlider.value = this.media.muted ? 0 : this.media.volume;
            }
            this.updateVolumeIcon();
        }

        updateVolumeIcon() {
            const icon = this.container.querySelector('.mpe-icon-volume');
            if (icon) {
                if (this.media.muted || this.media.volume === 0) {
                    icon.textContent = '🔇';
                } else if (this.media.volume < 0.5) {
                    icon.textContent = '🔉';
                } else {
                    icon.textContent = '🔊';
                }
            }
        }

        toggleFullscreen() {
            if (!document.fullscreenElement) {
                this.container.requestFullscreen().catch(err => {
                    console.log('Fullscreen error:', err);
                });
            } else {
                document.exitFullscreen();
            }
        }

        next() {
            if (this.currentIndex < this.playlist.length - 1) {
                this.loadMedia(this.currentIndex + 1);
            }
        }

        prev() {
            if (this.currentIndex > 0) {
                this.loadMedia(this.currentIndex - 1);
            }
        }
    }

    // Автоматическая инициализация
    function initPlayers() {
        document.querySelectorAll('[data-mpe-id]').forEach(container => {
            if (!container.mpeInstance) {
                container.mpeInstance = new MediaPlayEngine(container);
            }
        });
    }

    // Инициализация при загрузке DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPlayers);
    } else {
        initPlayers();
    }

    // Экспорт
    window.MediaPlayEngine = MediaPlayEngine;
    window.MPE = MediaPlayEngine;

})();