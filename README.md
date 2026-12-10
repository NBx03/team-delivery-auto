# AVTREN (Team Delivery Auto)

Веб-платформа для подбора, расчёта стоимости и заказа автомобилей и спецтехники из Японии, Китая и Южной Кореи с каталогом, фильтрацией, приёмом заявок и встроенной админ-панелью.

## Технологический стек

| Слой | Технологии |
| --- | --- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6, React Router 7, Tailwind CSS v4 |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy 2, Pydantic v2, pydantic-settings |
| **Database & Media** | SQLite (режим `WAL`), локальное хранилище `/uploads` (конвертация в WebP через Pillow) |
| **Auth & Security** | JWT (`PyJWT`, `HS256`), `bcrypt`, sliding-window rate limiter, honeypot-фильтрация |
| **Tests** | `pytest`, `httpx` (`fastapi.testclient.TestClient`) |
| **Production Infra** | Ubuntu Linux, Caddy (HTTPS + статика + reverse proxy), systemd, `sqlite3 .backup` + cron |

## Границы MVP (MoSCoW)

| Приоритет | Область | Что входит |
| --- | --- | --- |
| **Must** | Публичный сайт и каталог | Главная страница, каталог по странам (`japan`, `china`, `korea`), фильтры (марка, модель, кузов, цена, год, пробег, объём, топливо, привод, КПП, цвет), сортировка, карточка авто |
| **Must** | Приём заявок | Формы в модальном окне, блоке контактов и на карточке авто; валидация телефона, запись в БД, защита honeypot + rate-limit |
| **Must** | Админ-панель (`/admin`) | JWT-авторизация, управление заявками (статусы `new` / `in_progress` / `processed`, удаление, экспорт CSV), CRUD автомобилей, загрузка фото в WebP, редактирование текстов и контактов |
| **Should** | Отказоустойчивость и эксплуатация | Graceful fallback на фронтенде при недоступности API, автоинициализация и идемпотентный сидинг 21 авто и 15 текстовых ключей, горячий бэкап SQLite |
| **Could** | Интеграции и расширение | Telegram/email-уведомления менеджерам о новых заявках, автопарсинг аукционных площадок, личный кабинет клиента |
| **Won't (в MVP)** | Внешние сервисы | Онлайн-оплата и эквайринг, многоролевой RBAC с несколькими администраторами, S3/CDN для медиа |

## Быстрый локальный запуск

### 1. Backend (`http://127.0.0.1:8000`)

```bash
cd backend
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
# Windows PowerShell:
# .\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

При первом старте автоматически создастся `backend/app.db` (в режиме `WAL`), скопируются стартовые изображения из `backend/seed_assets/` в `backend/uploads/seed/` и заполнятся демо-данные (21 автомобиль и 15 записей контента).

Swagger UI доступен по адресу: `http://127.0.0.1:8000/docs`.

### 2. Frontend (`http://127.0.0.1:5173`)

```bash
cd frontend
npm install
npm run dev
```

В режиме разработки Vite проксирует запросы `/api/*` и `/uploads/*` на `http://127.0.0.1:8000` (настроено в `frontend/vite.config.ts`).

### 3. Прогон тестов и production-сборка

```bash
# Backend-тесты (из корня или из backend/)
cd backend
pytest -v

# Сборка фронтенда (результат в frontend/dist/)
cd ../frontend
npm run build
```

## Демо-доступ в админ-панель (`/admin`)

- **URL:** `/admin` (локально `http://127.0.0.1:5173/admin`)
- **Логин по умолчанию:** `admin`
- **Пароль по умолчанию:** `admin` (задаётся в `backend/.env` через `ADMIN_USERNAME` и `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH`)

> Перед публикацией на сервере обязательно смените `SECRET_KEY`, `ADMIN_PASSWORD` (или задайте `ADMIN_PASSWORD_HASH` с bcrypt-хэшем) и `CORS_ORIGINS` в `/opt/avtren/backend/.env`.

## Краткая инструкция деплоя (Ubuntu + Caddy + systemd)

Готовые конфиги находятся в каталоге [`infra/`](infra/):

1. **Подготовьте директории и код на сервере:**
   ```bash
   sudo mkdir -p /opt/avtren /var/www/avtren /opt/avtren/backups
   # Скопируйте репозиторий в /opt/avtren
   ```
2. **Настройте backend:**
   ```bash
   cd /opt/avtren/backend
   python3 -m venv .venv
   .venv/bin/pip install --upgrade pip
   .venv/bin/pip install -r requirements.txt
   cp .env.example .env
   # Отредактируйте .env: SECRET_KEY, ADMIN_PASSWORD_HASH, CORS_ORIGINS=https://avtren.documentics.ru
   sudo chown -R www-data:www-data /opt/avtren/backend /opt/avtren/backups
   ```
3. **Соберите frontend и выложите статику:**
   ```bash
   cd /opt/avtren/frontend
   npm ci
   npm run build
   sudo rm -rf /var/www/avtren/dist
   sudo cp -r dist /var/www/avtren/dist
   ```
4. **Запустите backend через systemd:**
   ```bash
   sudo cp /opt/avtren/infra/avtren-api.service /etc/systemd/system/avtren-api.service
   sudo systemctl daemon-reload
   sudo systemctl enable --now avtren-api
   sudo systemctl status avtren-api
   ```
5. **Настройте Caddy и перезагрузите конфиг:**
   ```bash
   sudo cp /opt/avtren/infra/avtren.caddy /etc/caddy/sites-enabled/avtren.caddy
   # или подключите блок в /etc/caddy/Caddyfile
   sudo caddy validate --config /etc/caddy/Caddyfile
   sudo systemctl reload caddy
   ```
6. **Настройте горячий бэкап SQLite (cron):**
   ```bash
   sudo chmod +x /opt/avtren/infra/backup_db.sh
   # Добавьте в crontab (sudo crontab -e):
   # 30 3 * * * /opt/avtren/infra/backup_db.sh >> /var/log/avtren-backup.log 2>&1
   ```

Подробнее об архитектуре системы, безопасности и потоках данных — в [ARCHITECTURE.md](ARCHITECTURE.md).
