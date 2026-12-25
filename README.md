# Film React Nest

Веб-приложение для просмотра афиши кинотеатра,
выбора сеансов и бронирования билетов.

## Ссылка на проект

http://film-vladimir.nomorepartiessite.ru

## API

http://film-vladimir.nomorepartiessite.ru/api/afisha/films

## Стек технологий

- Frontend: React, TypeScript, Vite
- Backend: NestJS, TypeScript
- Database: PostgreSQL
- ORM: TypeORM
- Testing: Jest
- Web server: Nginx
- Containerization: Docker, Docker Compose
- CI: GitHub Actions
- Container Registry: GHCR
- Hosting: Yandex Cloud

## Локальный запуск

Создать файл `.env` на основе `.env.example`.

```bash
docker compose up -d --build
```

Приложение доступно по адресу http://localhost.

## Тестирование бэкенда

```bash
cd backend
npm ci
npm test
```

## Логирование

Приложение поддерживает три формата логирования:

- DevLogger
- JsonLogger
- TskvLogger

Формат логирования выбирается через переменную
окружения LOGGER_TYPE.

## Деплой

Docker-образы автоматически собираются и публикуются
в GitHub Container Registry через GitHub Actions.

На удалённом сервере приложение запускается
с помощью Docker Compose.

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --no-build
```