// Файл — точка входа.

import "./i18n"; // Импортирует настройки мультиязычности (i18next)
import { StrictMode } from "react"; // StrictMode помогает выявлять потенциальные проблемы в приложении
import { createRoot } from "react-dom/client"; // Новый способ рендера для React 18+
import App from "./App.jsx"; // Главный компонент приложения

// Получает элемент с id="root" из index.html — сюда будет монтироваться всё приложение
const rootElement = document.getElementById("root");

// Запускает приложение и рендерим его в rootElement
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);





