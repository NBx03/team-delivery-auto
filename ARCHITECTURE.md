# Архитектура проекта AVTREN

Документ описывает структуру репозитория, внутренние слои backend/frontend, стратегию отказоустойчивости, модель безопасности и схему эксплуатации в production.

---

## 1. Карта директорий

```text
team-delivery-auto/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py        # Pydantic Settings (.env) и пути к БД/загрузкам/seed_assets
│   │   │   ├── database.py      # SQLAlchemy Engine, SessionLocal, PRAGMA foreign_keys & WAL
│   │   │   ├── rate_limit.py    # Sliding-window rate limiter + извлечение IP за Caddy
│   │   │   └── security.py      # bcrypt-хэширование, проверка кредов, выпуск/проверка JWT
│   │   ├── models/
│   │   │   ├── car.py           # ORM-модель Car (таблица cars)
│   │   │   ├── lead.py          # ORM-модель Lead (таблица leads, FK на cars.id)
│   │   │   └── site_content.py  # ORM-модель SiteContent (таблица site_content)
│   │   ├── routers/
│   │   │   ├── public.py        # Публичные эндпоинты: /health, /cars, /content, /leads
│   │   │   ├── auth.py          # Авторизация админа: /auth/login, /auth/me
│   │   │   └── admin.py         # Защищённые CRUD-роуты, загрузка WebP, экспорт CSV
│   │   ├── schemas/             # Pydantic v2 схемы запросов/ответов и валидаторы
│   │   ├── services/
│   │   │   ├── images.py        # Валидация magic bytes, ресайз <= 1600px, конвертация в WebP
│   │   │   └── seed.py          # Идемпотентный сидинг 21 авто, 15 ключей контента и seed_assets
│   │   └── main.py              # Фабрика create_app(), CORS, mount /uploads, lifespan
│   ├── seed_assets/             # Исходные изображения авто (отслеживаются в Git)
│   ├── tests/
│   │   └── test_api.py          # Интеграционные и unit-тесты API (pytest + TestClient)
│   ├── .env.example             # Шаблон переменных окружения
│   └── requirements.txt         # Зависимости Python для чистого venv
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts        # Обёртка fetch: таймаут 8с, JWT-токен, ApiError, resolveMediaUrl
│   │   │   ├── public.ts        # Публичные запросы, DTO и маппер mapBackendCarToCarItem
│   │   │   ├── admin.ts         # Админские запросы, автовыход при 401, экспорт CSV
│   │   │   └── index.ts         # Реэкспорт публичного API-клиента
│   │   ├── components/
│   │   │   ├── admin/           # AdminLogin, LeadsTab, CarsTab, CarFormModal, ContentTab
│   │   │   ├── catalog/         # Панель фильтрации каталога
│   │   │   ├── layout/          # SiteLayout (шапка, футер, модальное окно заявки)
│   │   │   ├── sections/        # Секции лендинга (Hero, PopularCars, Contacts и др.)
│   │   │   └── ui/              # Переиспользуемые UI-компоненты (CarCard, RequestModal и др.)
│   │   ├── context/
│   │   │   └── SiteContentContext.tsx  # Загрузка /api/content с fallback на дефолты
│   │   ├── data/                # Локальные статические данные (fallback для авто и текстов)
│   │   ├── pages/               # HomePage, CatalogPage, CarDetailPage, AdminPage (lazy)
│   │   └── utils/               # Утилиты валидации и форматирования телефона
│   ├── package.json
│   └── vite.config.ts           # Proxy /api и /uploads -> 127.0.0.1:8000 для dev-режима
├── infra/
│   ├── avtren.caddy             # Конфиг Caddy для avtren.documentics.ru
│   ├── avtren-api.service       # Systemd-юнит Uvicorn (127.0.0.1:8010)
│   └── backup_db.sh             # Скрипт горячего бэкапа SQLite WAL + ротация 7 дней
├── README.md
└── ARCHITECTURE.md
```

---

## 2. Слои бэкенда и API-слоя фронтенда

### Backend (FastAPI)

```text
HTTP Request (Caddy -> Uvicorn --proxy-headers)
  │
  ▼
app/main.py (create_app)
  ├─ CORSMiddleware (CORS_ORIGINS)
  ├─ StaticFiles (/uploads -> UPLOAD_DIR)
  ├─ Lifespan: configure rate_limiter -> init_db (SQLite WAL) -> seed_database
  └─ Routers
       ├─ public.py (/api/health, /api/cars, /api/cars/{id}, /api/content, /api/leads)
       ├─ auth.py   (/api/auth/login, /api/auth/me)
       └─ admin.py  (/api/admin/* — Depends(get_current_admin))
            │
            ▼
       schemas/* (Pydantic v2 validation) ──► services/* (images.py, seed.py)
            │                                        │
            ▼                                        ▼
       models/* (SQLAlchemy ORM) ◄──────────── core/* (database.py, security.py, rate_limit.py)
```

### Frontend API-слой (`frontend/src/api/`)

1. **`client.ts`** — единая транспортная прослойка поверх `fetch`:
   - базовый URL из `VITE_API_BASE_URL` (по умолчанию пустая строка — запросы идут на тот же origin `/api/...`);
   - таймаут `8000 мс` через `AbortController` (для загрузки файлов в `admin.ts` увеличен до `20000 мс`);
   - автоматическая подстановка `Authorization: Bearer <token>` из `localStorage` (`avtren_admin_token`) при `auth: true`;
   - нормализация ошибок в `ApiError(status, detail, retryAfter)` и резолв медиа-URL через `resolveMediaUrl`.
2. **`public.ts`** — типизированные функции `fetchCars`, `fetchCarById`, `fetchSiteContent`, `submitLead` и маппер `mapBackendCarToCarItem`, преобразующий snake_case DTO бэкенда во внутреннюю модель `CarItem`.
3. **`admin.ts`** — функции админки (`loginAdmin`, `getAdminMe`, CRUD авто, управление заявками, `exportLeadsCsv`, `uploadAdminImage`, `updateAdminContent`) с централизованным перехватом `401 Unauthorized` через `setOnAdminUnauthorized`.
4. **`SiteContentContext.tsx`** — React Context, загружающий `/api/content` при монтировании и объединяющий серверные значения с локальными константами.

---

## 3. Стратегия Graceful Fallback

Публичная часть сайта спроектирована так, чтобы сохранять работоспособность при временной недоступности бэкенда, сетевых сбоях или таймауте (`8 с`):

- **`SiteContentContext.tsx`:** инициализируется локальными значениями (`DEFAULT_VALUES` из `src/data/*`). При успешном ответе `GET /api/content` обновляет тексты и контакты; при ошибке сети/5xx оставляет локальный контент без падений и мигания UI.
- **`HomePage.tsx`:** стартует с локальным массивом `CARS`, запрашивает `GET /api/cars?is_popular=true&limit=100` и при ошибке тихо сохраняет локальную витрину популярных авто.
- **`CatalogPage.tsx`:** запрашивает фильтрованный список с сервера (`GET /api/cars?...`); при сбое переходит в режим `isFallback = true` и выполняет фильтрацию, сортировку и пагинацию на клиенте по `CARS`.
- **`CarDetailPage.tsx`:** предварительно подставляет локальное совпадение `getCarById(id)`. При ответе `404` от бэкенда явно показывает страницу «Автомобиль не найден», а при сетевой ошибке, `5xx` или таймауте сохраняет локальную карточку.
- **Отправка заявок (`ContactsSection.tsx`, `RequestModal.tsx`):** для `POST /api/leads` fallback не применяется — ошибки валидации, `429` или недоступности сервера честно отображаются пользователю с предложением повторить или позвонить напрямую.

---

## 4. Меры безопасности

### Аутентификация администратора (`core/security.py`, `routers/auth.py`)
- Пароль администратора проверяется либо по bcrypt-хэшу (`ADMIN_PASSWORD_HASH`, рекомендуется для production) через `bcrypt.checkpw`, либо через `hmac.compare_digest` в режиме локальной разработки.
- Выпускается JWT (`PyJWT`, алгоритм `HS256`) с полями `sub`, `role: "admin"`, `iat`, `exp` (по умолчанию `ACCESS_TOKEN_EXPIRE_MINUTES=720`).
- Все маршруты `/api/admin/*` и `/api/auth/me` защищены зависимостью `get_current_admin` (сверка подписи JWT и имени администратора через `hmac.compare_digest`).

### Защита формы заявок (`core/rate_limit.py`, `routers/public.py`, `schemas/lead.py`)
- **Honeypot (`website`):** скрытое поле в формах; если бот заполняет его, сервер возвращает `201 Created` (`id: null`), не записывая спам в БД.
- **Sliding-window rate-limit:** по умолчанию не более `5` запросов за `600` секунд с одного IP-адреса (`429 Too Many Requests` + заголовок `Retry-After`).
- **Реальный IP за Caddy:** в production Uvicorn запускается с `--proxy-headers --forwarded-allow-ips=127.0.0.1`, а `extract_client_ip` при обращении через доверенный локальный прокси также учитывает `X-Real-IP` и крайний правый недоверенный узел из `X-Forwarded-For` (устойчивость к подделке заголовка клиентом).
- **Валидация входа:** Pydantic-валидаторы очищают имя и проверяют формат телефона (`10–15` цифр).

### Загрузка изображений (`services/images.py`, `routers/admin.py`)
- Ограничение размера до `5 МБ` при чтении потока (при превышении возвращается `413`).
- Проверка реального формата файла по magic bytes через `Pillow` (`Image.open` + `probe.verify()`); разрешены только `JPEG`, `PNG`, `WEBP`, `GIF`, `BMP`, `TIFF` (поддельные расширения вроде `.png` с текстом отклоняются с `400`).
- Нормализация ориентации (`ImageOps.exif_transpose`), масштабирование до максимальной ширины `1600 px`, перекодирование в `WEBP` (`quality=82`) с удалением исходных метаданных/контейнера.
- Имя файла формируется исключительно через `uuid.uuid4().hex` с проверкой `target_path.parent == upload_dir.resolve()`, что исключает path traversal.

---

## 5. Схема проксирования Caddy и бэкапов SQLite

### Проксирование трафика (`infra/avtren.caddy` + `infra/avtren-api.service`)

```text
Client (HTTPS :443)
  │
  ▼
Caddy (avtren.documentics.ru, gzip + zstd)
  ├── /api/*          ──► reverse_proxy 127.0.0.1:8010 (+ X-Forwarded-For / X-Real-IP)
  ├── /uploads/*      ──► reverse_proxy 127.0.0.1:8010 (StaticFiles из UPLOAD_DIR)
  ├── /docs*          ──► reverse_proxy 127.0.0.1:8010 (Swagger UI)
  ├── /openapi.json   ──► reverse_proxy 127.0.0.1:8010 (OpenAPI-схема)
  └── /* (остальное)  ──► /var/www/avtren/dist (try_files {path} /index.html -> SPA)
```

Uvicorn работает локально на `127.0.0.1:8010` под управлением systemd (`Restart=always`, переменные из `/opt/avtren/backend/.env`, `--proxy-headers --forwarded-allow-ips=127.0.0.1`).

### Хранение и бэкапы SQLite (`core/database.py` + `infra/backup_db.sh`)
- При старте файловой БД включаются `PRAGMA foreign_keys=ON` и `PRAGMA journal_mode=WAL` для безопасного конкурентного чтения и записи.
- Резервное копирование выполняется скриптом `infra/backup_db.sh` через нативную команду `sqlite3 "$DB_PATH" ".backup '$BACKUP_FILE'"` (в отличие от `cp`, она консистентно объединяет данные с WAL-журналом без остановки сервиса).
- Копия сжимается `gzip`, а архивы `avtren_*.db.gz` старше 7 дней автоматически удаляются (`find ... -mtime +7 -delete`).
