# media-play-engine
Media Play Engine (MPE)

**Media Play Engine (MPE)** — это легковесный видеоплеер. Поддерживает воспроизведение видео и аудио с плейлистами, полностью на чистом JavaScript без зависимостей.

- **MediaPlayEngine()** - ручная программная инициализация (смотри ниже)

## ✨ Особенности

- 🎥 **Видео и аудио** — поддержка обоих форматов
- 📋 **Плейлисты** — автоматическое переключение треков
- 🎨 **Кастомные контролы** — play/pause, прогресс, громкость, полноэкранный режим
- 📱 **Адаптивность** — работает на всех устройствах
- ⌨️ **Клавиатура** — управление с клавиатуры (Space, стрелки)
- 🎯 **Автозапуск** — умный autoplay с учётом политик браузеров
- 🔊 **Громкость** — регулировка + mute/unmute
- 🖥️ **Fullscreen** — полноэкранный режим для видео
- 🎬 **Постеры** — превью-изображения для видео
- 📦 **Без зависимостей** — чистый JavaScript + HTML5
- 🪶 **Легковесный** — ~15KB
- 🆓 **MIT лицензия** — полная свобода использования

## 📋 Требования

### Обязательные требования

| Требование | Минимальная версия | Описание |
|------------|-------------------|----------|
| **Браузер** | ES6+ | Chrome 60+, Firefox 55+, Safari 11+, Edge 79+ |

## 📦 Установка

### Шаг 1: Подключите CSS

Скопируйте CSS из файла `mp-engine.css` в ваш основной файл стилей или подключите отдельно:

```html
<link rel="stylesheet" href="/media-play-engine/mp-engine.css">
```

### Шаг 2: Подключите JavaScript

```html
<script src="/media-play-engine/mp-engine.js"></script>
```

### Шаг 3: Инициализация

Плеер инициализируется автоматически при загрузке DOM.

### Шаг 4: Использование

**HTML разметка**

- Одиночное видео:
```html
<!-- Одиночное видео -->
<div class="mpe-container" data-mpe-id="video_1" data-mpe-type="video" style="width:640px;">
    <div class="mpe-media-wrapper">
        <video class="mpe-media" playsinline poster="/images/poster.jpg" src="/videos/sample.mp4"></video>
    </div>
</div>
```

- Видео с плейлистом:
```html
<!-- Видео с плейлистом -->
<div class="mpe-container" data-mpe-id="video_2" data-mpe-type="video" style="width:640px;">
    <div class="mpe-media-wrapper">
        <video class="mpe-media" playsinline></video>
    </div>
    <div class="mpe-playlist">
        <div class="mpe-playlist-item" data-src="/videos/1.mp4" data-title="Первое видео">
            <span class="mpe-playlist-number">1.</span>
            <span class="mpe-playlist-title">Первое видео</span>
        </div>
        <div class="mpe-playlist-item" data-src="/videos/2.mp4" data-title="Второе видео">
            <span class="mpe-playlist-number">2.</span>
            <span class="mpe-playlist-title">Второе видео</span>
        </div>
    </div>
</div>
```

## 🏗️ HTML структура

**Data-атрибуты:**

| Атрибут | Описание | Обязательный |
| ----------- | ----------- | ----------- |
| data-mpe-id	| Уникальный ID плеера				| Да |
| data-mpe-type	| Тип: video или audio				| Да |
| data-src		| URL медиафайла (для плейлиста)	| Да (для плейлиста) |
| data-title	| Название трека (для плейлиста)	| Нет |

**Классы:**

| Класс | Описание |
| ----------- | ----------- |
| .mpe-container		| Контейнер плеера	|
| .mpe-media-wrapper	| Обёртка для media-элемента	|
| .mpe-media			| Видео или аудио элемент	|
| .mpe-audio			| Модификатор для аудио	|
| .mpe-controls			| Панель управления	|
| .mpe-playlist			| Список плейлиста	|
| .mpe-playlist-item	| Элемент плейлиста	|
| .mpe-playlist-item.active	| Активный элемент плейлиста	|

## 🔧 JavaScript API

**Программная инициализация:**

```html
// Автоматическая инициализация всех плееров на странице
document.querySelectorAll('[data-mpe-id]').forEach(container => {
    new MediaPlayEngine(container);
});

// Или используйте короткий алиас
document.querySelectorAll('[data-mpe-id]').forEach(container => {
    new MPE(container);
});
```

## 🎨 Кастомизация

- Вы можете легко изменить внешний вид, переопределив CSS классы:
```html
/* Тёмная тема */
.mpe-container.theme-dark .mpe-controls {
    background: rgba(0, 0, 0, 0.95);
}

/* Минималистичная тема */
.mpe-container.theme-minimal .mpe-btn {
    background: transparent;
}
```

## 🔌 Интеграция с другими модулями

- Unified Modal System (UM) — открытие видео в модальном окне
```html
UM_ShowModal({
    url: '',
    title: 'Просмотр видео',
    width: 800,
    onLoad: function(html, api) {
        api.setContent(`
            <div class="mpe-container" data-mpe-id="modal_video" data-mpe-type="video">
                <div class="mpe-media-wrapper">
                    <video class="mpe-media" src="/videos/sample.mp4"></video>
                </div>
            </div>
        `);
        
        // Инициализируем плеер после вставки в модалку
        new MPE(api.element.querySelector('.mpe-container'));
    }
});
```

### 🙏 Благодарности
- HTML5 Working Group — за спецификацию `<video>` и `<audio>`
- Проект разработан при поддержке AI-ассистента [Qwen](https://qwen.ai).
Логика архитектуры, рефакторинг кода и документация создавались совместно.