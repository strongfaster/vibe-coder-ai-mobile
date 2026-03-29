# Qwen Chat

Мобільний AI-чат з локальним виконанням LLM на пристрої, побудований на React Native + Expo з використанням [llama.rn](https://github.com/mybigday/llama.rn).

> Оскільки проєкт використовує нативні модулі (`expo-dev-client`, `llama.rn`), **Expo Go не підтримується** — потрібна повна нативна збірка.

---

## Вимоги

| Інструмент | Версія |
|---|---|
| Node.js | 18+ |
| npm | — |
| Expo CLI | `npm i -g expo-cli` або через `npx expo` |

**iOS:**
- macOS
- Xcode 15+
- CocoaPods (`sudo gem install cocoapods`)
- Симулятор або фізичний iPhone/iPad

**Android:**
- Android Studio з SDK
- JDK 17+
- Android SDK API level 29+ (minSdkVersion 29)
- Емулятор або фізичний пристрій

---

## Встановлення

```bash
git clone <repo-url>
cd vibe-coder-ai-mobile
npm install
```

---

## Запуск на iOS

```bash
# Встановлення CocoaPods залежностей (лише перший раз або після npm install)
npx pod-install

# Збірка та запуск
npm run ios
# або
npx expo run:ios
```

Щоб вибрати конкретний симулятор:

```bash
npx expo run:ios --device
```

---

## Запуск на Android

Переконайтесь, що запущений емулятор або підключений пристрій:

```bash
adb devices
```

```bash
npm run android
# або
npx expo run:android
```

---

## Модель

Додаток вимагає GGUF-файл моделі на пристрої. Помістіть файл у доступне місце у файловій системі пристрою та вкажіть шлях у налаштуваннях застосунку.

---

## Тести

```bash
npm test
```

---

## Структура проєкту

```
src/
  components/   — UI-компоненти (ChatBubble тощо)
  screens/      — екрани (ChatScreen, ModelScreen)
  hooks/        — кастомні хуки (useLlama)
  navigation/   — налаштування навігації
```
