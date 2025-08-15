// Файл задаёт глобальные стили для всего приложения.
import { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  html, body, #root {
    height: 100%;
    min-height: 100dvh;
    width: 100%;
    min-width: 0;
    overflow-x: hidden;
  }
  /* Разрешаем вертикальный скролл на мобильных */
  @media (max-width: 800px) {
    html, body, #root {
      overflow-y: auto;
    }
  }
  body {
    font-family: 'Inter', Arial, sans-serif;
    background: #585e80;
    color: #22223b;
    min-height: 100dvh;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overscroll-behavior: none;
    touch-action: manipulation;
  }
  h1, h2, h3 {
    font-family: 'Montserrat', 'Inter', Arial, sans-serif;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  ul, ol {
    list-style: none;
  }
  button {
    font-family: inherit;
    background: none;
    border: none;
    cursor: pointer;
    outline: none;
  }
  input, textarea {
    font-family: inherit;
    outline: none;
    border: none;
    background: none;
  }
`;

export default GlobalStyle;





