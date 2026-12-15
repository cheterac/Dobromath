# Dobromath на VPS

[Основной сайт](https://dobromath.online/) открывается из корня домена. Nginx отдаёт файлы из `/var/www/dobromath.online/site/` и передаёт `/api` и `/health` в контейнер `app` на `127.0.0.1:3170`. [Прежний адрес](https://art14st.clodocd.com/dobromath/) остаётся доступен для старых ссылок, установленных приложений и гостевых сессий.

У обоих адресов одна база SQLite `/opt/dobromath/data/study.db` и один процесс Telegram. Для копирования работающей базы используйте SQLite Backup API или команду `.backup` клиента SQLite. При обновлении сохраняйте каталог `data` и файл `/opt/dobromath/.env`.

## Обновление сайта

Из корня проекта соберите обе версии. Первая команда сборки задаёт префикс прежнего адреса. Скрипт `runtime.mjs` копирует эту сборку, сервер и зависимости из lock-файла в `tmp/vps`. Последняя сборка создаёт сайт для основного домена.

```sh
npm test
BASE_PATH=/dobromath npm run build
node deploy/runtime.mjs
BASE_PATH= npm run build
```

| Локальный каталог | Каталог на VPS | Назначение |
|---|---|---|
| `tmp/vps/` | `/opt/dobromath/` | Контейнер API, бот и клиент по старому адресу |
| `dist/` | `/var/www/dobromath.online/site/` | Основной сайт |
| [deploy/domain](domain) | `/opt/dobromath/domain/` | Настройки Nginx для основного домена |

Файлы для разных адресов отличаются путями к скриптам и областью действия PWA. Переносите содержимое каталогов по SSH. При обновлении статических файлов заменяйте `sw.js` последним. Изменения серверной части применяются на VPS.

```sh
cd /opt/dobromath
docker compose build app
docker compose up -d --wait app
curl -fsS https://dobromath.online/health
curl -fsS https://art14st.clodocd.com/dobromath/health
docker compose ps
```

## Telegram и приложения

В `.env` заданы `PUBLIC_URL=https://dobromath.online`, `TELEGRAM_MODE=poll`, `TELEGRAM_NAME` и `TELEGRAM_TOKEN`. После изменения `PUBLIC_URL` пересоздайте контейнер командой `docker compose up -d --wait app`. На старте бот обновляет кнопку «Аккаунт». Для проверки меню и состояния бота запустите из корня проекта следующую команду, подставив свой SSH-алиас VPS.

```sh
ssh vps 'cd /opt/dobromath && docker compose exec -T app node --input-type=module -' < deploy/bot-check.mjs
```

Ожидаемый адрес меню — `https://dobromath.online/telegram`. Без аргументов проверка ничего не меняет. Не запускайте два получателя обновлений с одним токеном.

Клиенты Android и iOS собираются без `BASE_PATH`. По умолчанию `MOBILE_API` указывает на `https://dobromath.online`. При обновлении нативное приложение использует прежний ключ локального хранилища для входа и несинхронизированных решений. Браузер хранит гостевые профили разных доменов раздельно.

## DNS и HTTPS

A-записи `dobromath.online` и `www.dobromath.online` указывают на `185.200.179.220`. Публичного IPv6 у VPS нет. Записи AAAA для этих двух имён отсутствуют. HTTP и HTTPS с `www` перенаправляются на основной HTTPS-адрес с исходным путём и параметрами запроса.

[Активная конфигурация](domain/https.conf) установлена в `/etc/nginx/sites-available/dobromath.online`. Она подключает [правила раздачи файлов и API](domain/site.inc). [Временная конфигурация](domain/http.conf) нужна только при первичном выпуске сертификата. Каталог для проверки домена — `/var/www/dobromath.online/acme/`.

Certbot обновляет сертификат для обоих имён по таймеру. После успешного продления он запускает `nginx -t && systemctl reload nginx`. Проверить таймер, сертификат и переадресацию можно на VPS.

```sh
systemctl is-active certbot.timer
certbot certificates --cert-name dobromath.online
curl -sSI 'https://www.dobromath.online/practice/root?variant=16'
```
