# AVTREN (Team Delivery Auto)

Сайт-каталог для подбора, расчёта стоимости и заказа автомобилей и спецтехники из Японии, Китая и Южной Кореи с встроенной админ-панелью и приёмом заявок.

## Что реализовано

- **Публичный сайт и каталог:**
  - адаптивная главная страница (1920 / 1440 / 760 / 360px), каталог по странам (`japan`, `china`, `korea`) и детальная карточка автомобиля с полноэкранным слайдером фото;
  - фильтрация по марке, модели, цене, году, пробегу, объёму двигателя, топливу, приводу, КПП и цвету, сортировка, пагинация и пустое состояние (empty state);
  - устойчивость к сбоям API: при недоступности бэкенда витрина автоматически отображает локальные данные без падения интерфейса.
- **Приём заявок:**
  - формы в Hero-блоке, модальном окне, секции контактов и на карточке авто (с автоматической привязкой выбранной машины);
  - валидация номера телефона, защита от ботов через honeypot-поле и rate-limit по IP.
- **Админ-панель (`/admin`):**
  - подключается лениво (`React.lazy`) и не попадает в основной клиентский бандл;
  - JWT-авторизация, управление заявками (статусы, удаление, выгрузка в CSV для Excel);
  - CRUD автомобилей с загрузкой фото (автоматическая проверка формата и сжатие в WebP);
  - редактирование ключевых текстов, метрик и контактов сайта.
- **Эксплуатация:**
  - готовые конфиги для Ubuntu + Caddy + systemd и скрипт горячего бэкапа SQLite.

## Стек

- **Frontend:** React 19, TypeScript 5.8, Vite 6, React Router 7, Tailwind CSS v4
- **Backend:** Python 3.11+, FastAPI, Uvicorn, SQLAlchemy 2, Pydantic v2, `pydantic-settings`
- **БД и медиа:** SQLite (`WAL`), Pillow (конвертация загрузок в WebP)
- **Безопасность и тесты:** `PyJWT` (`HS256`), `bcrypt`, `pytest`, `httpx`
- **Инфраструктура:** Caddy, systemd, `sqlite3 .backup` + cron

## Локальный запуск

### 1. Backend (`http://127.0.0.1:8000`)

```bash
cd backend
python -m venv .venv

# Linux / macOS
source .venv/bin/activate

# Windows PowerShell
.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

При первом запуске автоматически создастся `backend/app.db` (в режиме `WAL`), скопируются стартовые фото из `backend/seed_assets/` в `backend/uploads/seed/` и заполнятся начальные данные (21 автомобиль и 15 текстовых ключей).

Интерактивная документация API (Swagger UI): `http://127.0.0.1:8000/docs`.

### 2. Frontend (`http://127.0.0.1:5173`)

```bash
cd frontend
npm install
npm run dev
```

В dev-режиме Vite автоматически проксирует `/api/*` и `/uploads/*` на `http://127.0.0.1:8000` (настроено в `frontend/vite.config.ts`).

### 3. Тесты и сборка

```bash
# Тесты бэкенда
cd backend
pytest -v

# Проверка типов и production-сборка фронтенда
cd ../frontend
npx tsc --noEmit
npm run build
```

## Доступ в админ-панель

- **URL:** `/admin` (локально — `http://127.0.0.1:5173/admin`)
- **Логин:** `admin`
- **Пароль:** `admin`

Учётные данные задаются в `backend/.env` (`ADMIN_USERNAME`, `ADMIN_PASSWORD` или `ADMIN_PASSWORD_HASH`). На сервере обязательно замените `SECRET_KEY`, пароль администратора (лучше через bcrypt-хэш в `ADMIN_PASSWORD_HASH`) и `CORS_ORIGINS`.

## Деплой на сервер (Ubuntu + Caddy + systemd)

Конфигурационные файлы лежат в папке [`infra/`](infra/):

1. Подготовьте директории и скопируйте проект в `/opt/avtren`:
   ```bash
   sudo mkdir -p /opt/avtren /var/www/avtren /opt/avtren/backups
   ```
2. Установите зависимости бэкенда и настройте `.env`:
   ```bash
   cd /opt/avtren/backend
   python3 -m venv .venv
   .venv/bin/pip install --upgrade pip
   .venv/bin/pip install -r requirements.txt
   cp .env.example .env
   # Укажите SECRET_KEY, ADMIN_PASSWORD_HASH и CORS_ORIGINS=https://avtren.documentics.ru
   sudo chown -R www-data:www-data /opt/avtren/backend /opt/avtren/backups
   ```
3. Соберите фронтенд и скопируйте статику:
   ```bash
   cd /opt/avtren/frontend
   npm ci
   npm run build
   sudo rm -rf /var/www/avtren/dist
   sudo cp -r dist /var/www/avtren/dist
   ```
4. Подключите systemd-сервис бэкенда:
   ```bash
   sudo cp /opt/avtren/infra/avtren-api.service /etc/systemd/system/avtren-api.service
   sudo systemctl daemon-reload
   sudo systemctl enable --now avtren-api
   ```
5. Подключите конфиг Caddy и перезагрузите его:
   ```bash
   sudo cp /opt/avtren/infra/avtren.caddy /etc/caddy/sites-enabled/avtren.caddy
   sudo caddy validate --config /etc/caddy/Caddyfile
   sudo systemctl reload caddy
   ```
6. Включите ежедневный бэкап базы данных:
   ```bash
   sudo chmod +x /opt/avtren/infra/backup_db.sh
   # В sudo crontab -e:
   # 30 3 * * * /opt/avtren/infra/backup_db.sh >> /var/log/avtren-backup.log 2>&1
   ```

Подробное устройство слоёв, потоков данных, безопасности и fallback-механики описано в [ARCHITECTURE.md](ARCHITECTURE.md).