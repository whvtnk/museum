# Музей «Боевой славы» — сайт музея с QR-кодами

Сайт для информирования посетителей: у каждой витрины — QR-код, при сканировании открывается страница витрины с экспонатами на 3 языках (қазақ / русский / english).

- **backend/** — Django + PostgreSQL + REST API + админ-панель
- **frontend/** — React (Vite), бежевая «бумажная» тема для посетителей

---

## Запуск (2 терминала)

### 1. Бэкенд (Django)

```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Создай файл `.env` (скопируй из `.env.example`) и впиши пароль PostgreSQL.
В pgAdmin создай пустую базу `museum`.

> Хочешь запустить без PostgreSQL для пробы? В `.env` поставь `DB_ENGINE=sqlite` — база создастся сама.

```bash
python manage.py migrate
python manage.py seed                 # загрузит начальные данные о ВОВ
python manage.py createsuperuser      # создай логин/пароль администратора
python manage.py runserver            # http://localhost:8000
```

Админ-панель: **http://localhost:8000/admin/** — сюда заходит только администратор.
Посетители её не видят.

### 2. Фронтенд (React)

```bash
cd frontend
npm install
npm run dev                           # http://localhost:3000
```

Открой **http://localhost:3000** — это сайт для посетителей.

---

## Как админ добавляет экспонат

1. Зайти на http://localhost:8000/admin/
2. Витрины → выбрать нужную (напр. «Витрина №1: Герои-лётчики»)
3. Внизу секция «Экспонаты» → добавить фото + текст на 3 языках → Сохранить
4. Экспонат сразу появляется у посетителей на странице этой витрины

Админ может создавать/переименовывать/удалять этажи, экспозиции, витрины — всё через админку.

## Структура данных

```
Этаж → Экспозиция → Витрина (QR-код) → Экспонаты (фото + текст KZ/RU/EN)
```

## Ссылки витрин (для будущих QR-кодов)

`http://САЙТ/showcase/<id>` — напр. `/showcase/1` = Герои-лётчики


## Скриншоты

| Главная (список этажей) | Витрины на этаже |
|---|---|
| ![Главная](screenshots/01-home.png) | ![Этаж](screenshots/02-floor.png) |

| Экспонаты в витрине | Страница экспоната |
|---|---|
| ![Витрина](screenshots/03-showcase.png) | ![Экспонат](screenshots/04-exhibit.png) |

**Админ-панель** (кастомная, `/admin-panel`):

![Админ-панель](screenshots/05-admin.png)
