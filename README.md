# Trip Budget UI (ЛР № 7)

Веб-интерфейс на Node.js (Vite) для работы с серверным приложением Trip Budget API из лабораторной работы № 6.

## Docker-образ сервера (ЛР № 6)

docker pull ghcr.io/elizavetaradaeva598/6lb:latest

docker run --rm -p 8000:8000 ghcr.io/elizavetaradaeva598/6lb:latest

## Локальный запуск интерфейса

npm install
npm run dev

После запуска откройте приложение в браузере, укажите адрес сервера (например, [http://127.0.0.1:8000](http://127.0.0.1:8000)) — он сохранится в localStorage.

## Команды проверки и сборки

* npm test — запуск автоматических тестов (vitest run);
* npm run lint — проверка оформления кода (eslint);
* npm run build — сборка приложения в каталог dist.
