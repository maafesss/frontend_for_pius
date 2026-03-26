# ВАМ

React-приложение на TypeScript и Vite с архитектурой Feature-Sliced Design (FSD).

## Стек

- **React 19** + **TypeScript**
- **Vite 8** — сборка и dev-сервер
- **ESLint** + **Prettier** — линтинг и форматирование
- **Husky** + **lint-staged** — pre-commit хуки

## Структура проекта (FSD)

```
src/
├── app/          # Инициализация приложения, провайдеры, глобальные стили
├── pages/        # Страницы приложения
├── widgets/      # Композитные блоки UI
├── features/     # Пользовательские сценарии (фичи)
├── entities/     # Бизнес-сущности
└── shared/       # Переиспользуемый код (ui, lib, config)
```

## Алиасы путей

| Алиас   | Путь        |
|---------|-------------|
| `@/*`   | `src/*`     |
| `@app/*`| `src/app/*` |
| `@pages/*`   | `src/pages/*`   |
| `@widgets/*` | `src/widgets/*` |
| `@features/*`| `src/features/*`|
| `@entities/*`| `src/entities/*`|
| `@shared/*`  | `src/shared/*`  |

## Команды

```bash
# Разработка
npm run dev

# Сборка
npm run build

# Превью production-сборки
npm run preview

# Линтинг
npm run lint
npm run lint:fix

# Форматирование
npm run format
npm run format:check
```

## Установка

```bash
# Установка зависимостей
npm install

# Запуск dev-сервера
npm run dev
```

Приложение будет доступно по адресу [http://localhost:5173](http://localhost:5173).

## Pre-commit

При каждом коммите Husky запускает `lint-staged`, который:

- прогоняет ESLint с автоисправлением для `*.ts`, `*.tsx`
- форматирует код через Prettier

## Лицензия

MIT
