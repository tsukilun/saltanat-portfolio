import {palette} from './palette';
export type CaseImage = { src: string; caption: string; alt: string; width: number; height: number; kind: string };
export type PortfolioCase = { id: string; title: string; lines: string[]; subtitle: string; teaser: string; color: string; dark?: boolean; personal?: boolean; description: string; features: string[]; role: string; result: string; stack: string[]; images: CaseImage[] };

export const portfolioCases: PortfolioCase[] = [
  {
    "id": "cqa",
    "title": "CQA",
    "lines": [
      "CQA"
    ],
    "subtitle": "Оценка качества диалогов",
    "teaser": "AI-оценка диалогов с доказательствами",
    "color": palette.teaGreen,
    "description": "Система контроля качества поддержки, которая оценивает диалоги по чек-листу и связывает каждый вывод с репликами-доказательствами.",
    "features": [
      "Оценка с цитатами-доказательствами.",
      "Апелляции, тренажёр и ассистент руководителя."
    ],
    "role": "Фронтенд и AI-пайплайны",
    "result": "2-е место · Freedom Broker · DepaTeam",
    "stack": [
      "JavaScript / Web Components",
      "Python / FastAPI",
      "SQLite",
      "Gemini / локальная LLM",
      "Dynamics 365 web resource"
    ],
    "images": [
      {
        "src": "/images/cases/cqa/dialog-evaluation.png",
        "caption": "Оценка с доказательствами",
        "alt": "Карточка оценки диалога: итоговый балл, потери по критериям и подсвеченные реплики-доказательства.",
        "width": 1920,
        "height": 1080,
        "kind": "demo-app-organizer-data"
      },
      {
        "src": "/images/cases/cqa/appeal-review.png",
        "caption": "Разбор апелляции",
        "alt": "Экран апелляции с контрдоказательствами оператора, вторым мнением модели и решением проверяющего.",
        "width": 1920,
        "height": 1080,
        "kind": "demo-app-organizer-data"
      },
      {
        "src": "/images/cases/cqa/operator-training.png",
        "caption": "Тренажёр оператора",
        "alt": "Результат тренировки оператора с сравнением исходного ответа и нового диалога по критериям.",
        "width": 1920,
        "height": 1080,
        "kind": "demo-app-organizer-data"
      },
      {
        "src": "/images/cases/cqa/manager-assistant.png",
        "caption": "Ассистент руководителя",
        "alt": "Ответ ассистента о нарушениях со ссылками на диалоги-источники и раскрытым SQL-запросом.",
        "width": 1920,
        "height": 1080,
        "kind": "demo-app-organizer-data"
      },
      {
        "src": "/images/cases/cqa/manager-dashboard.png",
        "caption": "Сводка руководителя",
        "alt": "Сводка руководителя с задачами на сегодня, оценками, радаром рисков и вопросами без ответа.",
        "width": 1920,
        "height": 1080,
        "kind": "demo-app-organizer-data"
      }
    ]
  },
  {
    "id": "not-so-far",
    "title": "Not So Far",
    "lines": [
      "Not So",
      "Far"
    ],
    "subtitle": "Инклюзивные медиа · v5",
    "teaser": "Новости без языковых барьеров",
    "color": palette.lavender,
    "description": "Новостной портал, который помогает редактору готовить статьи на английском, русском и казахском, а читателю — находить и слушать их.",
    "features": [
      "Редактор с переводом на три языка.",
      "Семантический поиск и озвучка статей."
    ],
    "role": "Фронтенд и AI-пайплайны",
    "result": "Редактор, поиск и озвучка на EN / RU / KZ",
    "stack": [
      "Rust / Axum",
      "Qdrant",
      "Gemini API",
      "HTML / CSS / JavaScript",
      "Docker Compose"
    ],
    "images": [
      {
        "src": "/images/cases/not-so-far/semantic-search.png",
        "caption": "Поиск по смыслу",
        "alt": "Результаты семантического поиска новостей по запросу о процентных ставках и инфляции.",
        "width": 2880,
        "height": 1800,
        "kind": "working-app"
      },
      {
        "src": "/images/cases/not-so-far/article-kazakh-audio.png",
        "caption": "Статья на казахском с озвучкой",
        "alt": "Казахская версия статьи с переключателем EN, RU, KZ и активной кнопкой паузы озвучки.",
        "width": 2880,
        "height": 1800,
        "kind": "working-app"
      },
      {
        "src": "/images/cases/not-so-far/editor-draft.png",
        "caption": "Редактор статьи",
        "alt": "Черновик статьи с Markdown слева, предпросмотром справа и кнопкой публикации.",
        "width": 2880,
        "height": 1800,
        "kind": "working-app-with-previous-real-generation"
      },
      {
        "src": "/images/cases/not-so-far/mobile-article-kazakh.png",
        "caption": "Мобильная версия",
        "alt": "Казахская статья и управление озвучкой в мобильном интерфейсе Not So Far.",
        "width": 1170,
        "height": 1992,
        "kind": "working-app"
      }
    ]
  },
  {
    "id": "voice-router",
    "title": "Voice Router",
    "lines": [
      "Voice",
      "Router"
    ],
    "subtitle": "Голосовой AI-оператор",
    "teaser": "Голосовой AI-агент контакт-центра",
    "color": palette.midnight,
    "dark": true,
    "description": "Голосовой AI-оператор для страхового контакт-центра, который выбирает сценарий разговора и объясняет своё решение.",
    "features": [
      "Русская, казахская речь и телефония.",
      "40 сценариев, трассировка и улучшение каталога."
    ],
    "role": "Фронтенд и AI-пайплайны",
    "result": "HackAlem AI · финал · трек Halyk Bank",
    "stack": [
      "React / TypeScript",
      "Python / FastAPI",
      "WebSocket",
      "STT → LLM → TTS",
      "Asterisk"
    ],
    "images": [
      {
        "src": "/images/cases/voice-router/call-trace.jpg",
        "caption": "Звонок и трассировка · демо",
        "alt": "Демонстрационный звонок со смешанной казахской и русской речью, действиями агента и выбранными сценариями.",
        "width": 1600,
        "height": 1000,
        "kind": "demo-replay"
      },
      {
        "src": "/images/cases/voice-router/turn-trace.jpg",
        "caption": "Разбор хода и второе мнение",
        "alt": "Разбор настоящей сессии: разговор, выбранный сценарий, альтернативы, второе мнение модели и задержки по этапам.",
        "width": 1600,
        "height": 1500,
        "kind": "live-session"
      },
      {
        "src": "/images/cases/voice-router/catalog-patch.jpg",
        "caption": "Патч каталога и регрессия · демо",
        "alt": "Демонстрационная карточка изменения каталога с диффом правил, проверкой регрессии и версиями.",
        "width": 1600,
        "height": 1500,
        "kind": "demo-fixtures"
      },
      {
        "src": "/images/cases/voice-router/supervisor-dashboard.jpg",
        "caption": "Панель супервизора",
        "alt": "Панель супервизора NotSoFar с журналом звонков и сводкой показателей настоящих сессий.",
        "width": 1600,
        "height": 1000,
        "kind": "live-sessions-including-automatic-probes"
      }
    ]
  },
  {
    "id": "dauys",
    "personal": true,
    "title": "Dauys",
    "lines": [
      "Dauys"
    ],
    "subtitle": "AI-дубляж на казахский",
    "teaser": "Видео, которое говорит по-казахски",
    "color": palette.grape,
    "dark": true,
    "description": "AI-дубляж видео на казахский с сохранением музыки, отдельным голосом для каждого спикера и редактором реплик.",
    "features": [
      "Gemini переводит, озвучивает и проверяет каждую реплику.",
      "Правка текста, переозвучка строки и экспорт видео с субтитрами."
    ],
    "role": "Фронтенд и AI-пайплайны",
    "result": "Личный проект · демо-режим",
    "stack": [
      "React / TypeScript",
      "Python / FastAPI",
      "Google Gemini API",
      "Demucs / Silero VAD",
      "ffmpeg / yt-dlp",
      "SQLite / Docker"
    ],
    "images": [
      {
        "src": "/images/cases/dauys/studio.png",
        "caption": "Студия дубляжа",
        "alt": "Студия Dauys: видео, спикеры, таймлайн с тремя дорожками и таблица оригинальных и переведённых реплик.",
        "width": 2880,
        "height": 1800,
        "kind": "working-prototype"
      },
      {
        "src": "/images/cases/dauys/processing.png",
        "caption": "Обработка в реальном времени",
        "alt": "Этапы AI-дубляжа и текущий прогресс обработки видео в Dauys.",
        "width": 2880,
        "height": 1800,
        "kind": "working-prototype"
      },
      {
        "src": "/images/cases/dauys/line-editor.png",
        "caption": "Редактор реплик и проверка качества",
        "alt": "Редактор строки с переводом на казахский, оценками Gemini, услышанным текстом и историей версий.",
        "width": 2880,
        "height": 1800,
        "kind": "working-prototype"
      },
      {
        "src": "/images/cases/dauys/speakers.png",
        "caption": "Голоса для каждого спикера",
        "alt": "Панель одиннадцати спикеров с подобранными голосами и статусами проверки реплик.",
        "width": 1274,
        "height": 2016,
        "kind": "working-prototype"
      },
      {
        "src": "/images/cases/dauys/export.png",
        "caption": "Экспорт видео, аудио и субтитров",
        "alt": "Окно экспорта Dauys: видео с двумя звуковыми дорожками, аудио и субтитры.",
        "width": 2880,
        "height": 1800,
        "kind": "working-prototype"
      },
      {
        "src": "/images/cases/dauys/mobile-studio.png",
        "caption": "Мобильная студия",
        "alt": "Мобильная версия Dauys с видео, управлением звуком, таймлайном и панелью спикеров.",
        "width": 1170,
        "height": 2532,
        "kind": "working-prototype"
      }
    ]
  }
];
