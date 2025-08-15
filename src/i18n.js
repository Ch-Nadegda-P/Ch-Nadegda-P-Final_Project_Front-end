// Файл настраивает i18next — чтобы приложение поддерживало несколько языков.

import i18n from "i18next"; // Основная библиотека для интернационализации
import { initReactI18next } from "react-i18next"; // Связка i18next с React
import HttpBackend from "i18next-http-backend"; // Позволяет загружать переводы через http (например, из файлов)

// Настройка i18next
i18n
  .use(HttpBackend) // Использует backend для загрузки переводов из файлов
  .use(initReactI18next) // Подключает интеграцию с React
  .init({
    fallbackLng: "ru", // Язык по умолчанию, если перевод не найден
    lng: "ru",         // Стартовый язык приложения
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: "/locales/{{lng}}/translation.json"
    }
  });

export default i18n;






