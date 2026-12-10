# Архитектура проекта AVTREN

Техническая карта репозитория: структура модулей, слои бэкенда и фронтенда, отказоустойчивость, меры безопасности и схема работы в production.

---

## 1. Структура репозитория

```text
team-delivery-auto/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py        # Настройки через pydantic-settings (.env) и пути к БД/медиа
│   │   │   ├── database.py      # SQLAlchemy 2 Engine, SessionLocal, PRAGMA foreign_keys & WAL
│   │   │   ├── rate_limit.py    # Sliding-window rate limiter + извлечение реального IP за Caddy
│   │   │   └── security.py      # Проверка пароля (bcrypt), выпуск и валидация JWT (HS256)
│   │   ├── models/
│   │   │   ├── car.py           # ORM-модель Car (таблица cars)
│   │   │   ├── lead.py          # ORM-модель Lead (таблица leads, FK -> cars.id)
│   │   │   └── site_content.py  # ORM-модель SiteContent (таблица site_content)
│   │   ├── routers/
│   │   │   ├── public.py        # /api/health, /api/cars, /api/cars/{id}, /api/content, /api/leads
│   │   │   ├── auth.py          # /api/auth/login, /api/auth/me
│   │   │   └── admin.py         # Защищённые CRUD-ручки, загрузка WebP, экспорт CSV
│   │   ├── schemas/             # Pydantic v2 схемы запросов/ответов и валидаторы
│   │   ├── services/
│   │   │   ├── images.py        # Проверка magic bytes, ресайз <= 1600px, конвертация в WebP
│   │   │   └── seed.py          # Идемпотентный сидинг 21 авто, 15 ключей контента и seed_assets
│   │   └── main.py              # Фабрика create_app(), CORS, StaticFiles /uploads, lifespan
│   ├── seed_assets/             # Исходные изображения авто (хранятся в Git)
│   ├── tests/
│   │   └── test_api.py          # Интеграционные и unit-тесты API (pytest + TestClient)
│   ├── .env.example             # Шаблон переменных окружения
│   └── requirements.txt         # Зависимости Python
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts        # Обёртка над fetch: таймаут, Bearer-токен, ApiError, resolveMediaUrl
│   │   │   ├── public.ts        # Публичные запросы, DTO и маппер mapBackendCarToCarItem
│   │   │   ├── admin.ts         # Админские запросы, автовыход при 401, экспорт CSV
│   │   │   └── index.ts         # Реэкспорт публичного API-клиента
│   │   ├── components/
│   │   │   ├── admin/           # AdminLogin, LeadsTab, CarsTab, CarFormModal, ContentTab
│   │   │   ├── catalog/         # Панель фильтров каталога
│   │   │   ├── layout/          # SiteLayout (шапка, футер, модальное окно заявки)
│   │   │   ├── sections/        # Секции главной страницы и общие блоки (Contacts, Footer и др.)
│   │   │   └── ui/              # Переиспользуемые компоненты (CarCard, RequestModal и др.)
│   │   ├── context/
│   │   │   └── SiteContentContext.tsx  # Загрузка /api/content с локальным fallback
│   │   ├── data/                # Статические данные (fallback для витрины и текстов)
│   │   ├── pages/               # HomePage, CatalogPage, CarDetailPage, AdminPage (lazy)
│   │   └── utils/               # Валидация и форматирование телефона
│   ├── package.json
│   └── vite.config.ts           # Dev-прокси /api и /uploads -> 127.0.0.1:8000
├── infra/
│   ├── avtren.caddy             # Конфиг Caddy для avtren.documentics.ru
│   ├── avtren-api.service       # Systemd-юнит Uvicorn (127.0.0.1:8010)
│   └── backup_db.sh             # Горячий бэкап SQLite WAL + ротация 7 дней
├── README.md
└── ARCHITECTURE.md
```

---

## 2. Поток данных и разделение слоёв

### Backend (FastAPI)

```text
HTTP Request (Caddy -> Uvicorn --proxy-headers)
  │
  ▼
app/main.py (create_app)
  ├─ CORSMiddleware (CORS_ORIGINS)
  ├─ StaticFiles (/uploads -> UPLOAD_DIR)
  ├─ Lifespan: rate_limiter -> init_db (SQLite WAL) -> seed_database
  └─ Routers
       ├─ public.py (/api/health, /api/cars, /api/cars/{id}, /api/content, /api/leads)
       ├─ auth.py   (/api/auth/login, /api/auth/me)
       └─ admin.py  (/api/admin/* — Depends(get_current_admin))
            │
            ▼
       schemas/* (Pydantic v2) ──► services/* (images.py, seed.py)
            │                                  │
            ▼                                  ▼
       models/* (SQLAlchemy ORM) ◄──────── core/* (database.py, security.py, rate_limit.py)
```

### Frontend API-слой (`frontend/src/api/`)

- **`client.ts`** — единый HTTP-клиент поверх `fetch`:
  - использует `VITE_API_BASE_URL` (по умолчанию `""` — относительные пути `/api/...` на одном домене);
  - таймаут `8000 мс` через `AbortController` (для загрузки изображений в `admin.ts` увеличен до `20000 мс`);
  - при `auth: true` подставляет `Authorization: Bearer <token>` из `localStorage` (`avtren_admin_token`);
  - приводит ошибки к `ApiError(status, detail, retryAfter)` и резолвит пути картинок через `resolveMediaUrl`.
- **`public.ts`** — функции `fetchCars`, `fetchCarById`, `fetchSiteContent`, `submitLead` и маппер `mapBackendCarToCarItem` (преобразует snake_case DTO бэкенда в клиентскую модель `CarItem`).
- **`admin.ts`** — методы админки (`loginAdmin`, `getAdminMe`, CRUD авто, работа с заявками, `exportLeadsCsv`, `uploadAdminImage`, `updateAdminContent`) с централизованным сбросом сессии при `401 Unauthorized` (`setOnAdminUnauthorized`).
- **`AdminPage`** загружается через `React.lazy` + `Suspense`, поэтому код админки изолирован в отдельный чанк и не нагружает публичные страницы.

---

## 3. Отказоустойчивость (Graceful Fallback)

Публичная часть сайта остаётся работоспособной при временной недоступности API, сетевых сбоях или таймауте (`8 с`):

| Компонент / страница | Поведение при сбое API |
| --- | --- |
| `SiteContentContext.tsx` | Стартует с локальными значениями (`DEFAULT_VALUES` из `src/data/*`). Если `GET /api/content` недоступен, локальные тексты и контакты остаются на месте без мигания. |
| `HomePage.tsx` | Показывает локальный массив `CARS` до ответа сервера; при ошибке `GET /api/cars?is_popular=true` тихо оставляет локальную витрину. |
| `CatalogPage.tsx` | Переключается в режим `isFallback = true` и выполняет фильтрацию, сортировку и пагинацию на клиенте по `CARS`. |
| `CarDetailPage.tsx` | При `404` от API честно отображает «Автомобиль не найден». При сетевой ошибке, `5xx` или таймауте показывает локальное совпадение из `getCarById(id)`. |
| Формы заявок (`POST /api/leads`) | Fallback не применяется: ошибки валидации, `429` или недоступности сервера явно показываются пользователю с предложением повторить попытку или позвонить. |

---

## 4. Безопасность

### Авторизация администратора (`core/security.py`, `routers/auth.py`)
- В production пароль проверяется по bcrypt-хэшу (`ADMIN_PASSWORD_HASH`) через `bcrypt.checkpw`; для локальной разработки поддерживается сравнение через `hmac.compare_digest`.
- Выпускается JWT (`PyJWT`, `HS256`) с полями `sub`, `role: "admin"`, `iat`, `exp` (по умолчанию `ACCESS_TOKEN_EXPIRE_MINUTES=720`).
- Все эндпоинты `/api/admin/*` и `/api/auth/me` закрыты зависимостью `get_current_admin`.

### Защита форм заявок (`core/rate_limit.py`, `routers/public.py`, `schemas/lead.py`)
- **Honeypot (`website`):** скрытое поле в формах; при его заполнении сервер возвращает `201 Created` (`id: null`) и не сохраняет запись в БД.
- **Rate-limit:** sliding-window ограничение по IP (по умолчанию `5` запросов за `600` секунд; при превышении — `429 Too Many Requests` + `Retry-After`).
- **Реальный IP за Caddy:** Uvicorn запускается с `--proxy-headers --forwarded-allow-ips=127.0.0.1`, а `extract_client_ip` при обращении от локального прокси учитывает `X-Real-IP` и крайний правый недоверенный адрес из `X-Forwarded-For`, что защищает от подделки заголовка клиентом.
- **Валидация:** Pydantic очищает имя и проверяет телефон (`10–15` цифр).

### Загрузка изображений (`services/images.py`, `routers/admin.py`)
- Лимит размера — `5 МБ` при чтении потока (при превышении возвращается `413`).
- Проверка реального типа файла по magic bytes через `Pillow` (`Image.open` + `verify()`); допускаются только `JPEG`, `PNG`, `WEBP`, `GIF`, `BMP`, `TIFF` (поддельные расширения отклоняются с `400`).
- Автоповорот по EXIF (`ImageOps.exif_transpose`), уменьшение до максимальной ширины `1600 px` и перекодирование в `WEBP` (`quality=82`).
- Имя файла генерируется через `uuid.uuid4().hex` с проверкой `target_path.parent == upload_dir.resolve()`, исключающей path traversal.

---

## 5. Production-инфраструктура

### Проксирование (`infra/avtren.caddy` + `infra/avtren-api.service`)

```text
Client (HTTPS :443)
  │
  ▼
Caddy (avtren.documentics.ru, gzip + zstd)
  ├── /api/*         ──► reverse_proxy 127.0.0.1:8010 (+ X-Forwarded-For / X-Real-IP)
  ├── /uploads/*     ──► reverse_proxy 127.0.0.1:8010 (StaticFiles из UPLOAD_DIR)
  ├── /docs*         ──► reverse_proxy 127.0.0.1:8010 (Swagger UI)
  ├── /openapi.json  ──► reverse_proxy 127.0.0.1:8010 (OpenAPI-схема)
  └── /* (остальное) ──► /var/www/avtren/dist (try_files {path} /index.html -> SPA)
```

Uvicorn запущен на `127.0.0.1:8010` под управлением systemd (`Restart=always`, переменные из `/opt/avtren/backend/.env`).

### Хранение и бэкапы SQLite (`core/database.py` + `infra/backup_db.sh`)
- При старте файловой БД включаются `PRAGMA foreign_keys=ON` и `PRAGMA journal_mode=WAL` для безопасного конкурентного доступа.
- Скрипт `infra/backup_db.sh` делает горячую копию через `sqlite3 "$DB_PATH" ".backup '$BACKUP_FILE'"` (консистентно с WAL-журналом, без остановки сервиса), сжимает архив в `gzip` и автоматически удаляет бэкапы старше 7 дней.