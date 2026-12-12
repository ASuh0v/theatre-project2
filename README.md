# THEATRE — учебный проект сайта театра

Учебный проект по мотивам закупки на разработку сайта учреждения культуры с публичной частью и административной панелью.

## Стек
- React + TypeScript + Vite
- CSS (адаптивная вёрстка)
- Supabase (Postgres + Auth)
- Lucide React

## Запуск в VS Code
1. Установите Node.js 20 или новее.
2. Распакуйте архив и откройте папку `theatre-project` в VS Code.
3. Откройте Terminal → New Terminal.
4. Выполните:
   ```bash
   npm install
   ```
5. Для запуска:
   ```bash
   npm run dev
   ```
6. Откройте адрес, который покажет Vite (обычно http://localhost:5173).

## Демо-режим
Сайт работает без Supabase. Афиша и заявки сохраняются в localStorage браузера.
Вход в административную панель находится внизу сайта:
- Email: `admin@theatre.demo`
- Пароль: `theatre2026`

Демо-доступ предназначен только для локального учебного просмотра.

## Подключение Supabase
1. Создайте проект на https://supabase.com.
2. В Supabase откройте SQL Editor и выполните содержимое `supabase/schema.sql`.
3. В Authentication → Users создайте пользователя администратора с email и паролем.
4. В Settings → API скопируйте Project URL и anon/public key.
5. Скопируйте `.env.example` в `.env` и заполните значения:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
6. Перезапустите `npm run dev`.

После подключения:
- публичная афиша загружается из `performances`;
- заявки отправляются в `bookings`;
- вход администратора идёт через Supabase Auth;
- управление афишей доступно после авторизации.

Важно: не помещайте `service_role` key в клиентский `.env`. Используйте только anon/public key и политики RLS из SQL-файла. Для production перед запуском проверьте политики безопасности и добавьте защиту от спама на форму заявок.

## Структура
```text
src/
  App.tsx
  data.ts
  main.tsx
  styles.css
  lib/supabase.ts
supabase/
  schema.sql
```

## Примечание по учебному сценарию
Название, афиша, изображения, адресные и контактные данные демонстрационные. Это не официальный сайт театра, не действующая билетная система и не подключение к кассе.


## Публикация на GitHub Pages

1. Создайте на GitHub **публичный** репозиторий с точным именем `theatre-project`.
2. Загрузите в корень репозитория всё содержимое этой папки, включая скрытые папки/файлы (особенно `.github/workflows/deploy.yml`). Не загружайте сам ZIP как единственный файл.
3. Откройте в репозитории **Settings → Pages**. В разделе **Build and deployment** выберите **GitHub Actions** как Source.
4. Откройте вкладку **Actions**. Дождитесь, пока workflow **Deploy to GitHub Pages** завершится зелёной галочкой.
5. Сайт будет доступен по адресу `https://ВАШ-ЛОГИН.github.io/theatre-project/`.

Важно: имя репозитория должно быть именно `theatre-project`, потому что путь настроен в `vite.config.ts`. Если выберете другое имя, поменяйте `base` на `/ИМЯ-РЕПОЗИТОРИЯ/`.
