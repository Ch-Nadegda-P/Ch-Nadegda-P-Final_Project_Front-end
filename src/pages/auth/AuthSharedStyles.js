// Импорт styled-components и keyframes для создания анимаций и стилизованных компонентов
import styled, { keyframes } from 'styled-components';

// ======= Основные переменные и анимации =======

// Основной цвет фона всей страницы
export const pastelBg = "#585e80";

// Анимация плавного появления элементов формы снизу вверх с небольшим увеличением
export const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

// ======= Основные контейнеры =======

// Главный контейнер всей страницы авторизации
export const Wrapper = styled.div`
  min-height: 100dvh;          /* Занимает всю высоту экрана */
  width: 100%;
  display: flex;
  flex-direction: column;
  background: #585e80;         /* Цвет фона */
  box-sizing: border-box;
  position: relative;
  overflow-y: auto;            /* Вертикальный скролл, если нужно */
  overflow-x: hidden;          /* Запрет горизонтального скролла */
`;

// Контейнер для логотипа
export const LogoWrapper = styled.div`
  display: flex;
  justify-content: center;     /* Центрирует логотип по горизонтали */
  align-items: flex-start;
  width: 100%;
  margin-top: 70px;
  margin-bottom: 8px;
  padding: 0;
  height: auto;

  /* Стили для SVG-логотипа внутри */
  svg {
    width: 300px;
    height: 300px;
    display: block;
    /* Адаптивные размеры логотипа для разных экранов */
    @media (min-width: 375px)  { width: 340px; height: 340px; }
    @media (min-width: 425px)  { width: 350px; height: 350px; }
    @media (min-width: 768px)  { width: 540px; height: 540px; }
    @media (min-width: 1024px) { width: 560px; height: 560px; }
    @media (min-width: 1280px) { width: 580px; height: 580px; }
    @media (min-width: 1440px) { width: 600px; height: 600px; }
  }

  /* Стили для текста внутри логотипа */
  .logo-text {
    font-size: 85px;
    @media (min-width: 375px)  { font-size: 90px; }
    @media (min-width: 425px)  { font-size: 90px; }
    @media (min-width: 768px)  { font-size: 70px; }
    @media (min-width: 1024px) { font-size: 75px; }
    @media (min-width: 1280px) { font-size: 80px; }
    @media (min-width: 1440px) { font-size: 85px; }
  }

  /* Для очень маленьких экранов увеличиваем отступ сверху */
  @media (max-width: 425px) {
    margin-top: 100px;
    margin-bottom: 8px;
  }
`;

// Центрирует содержимое формы по горизонтали и добавляет отступы для мобильных устройств
export const Centered = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 0;
  min-width: 0;
  margin-top: 0;
  padding-bottom: 0;

  /* Для больших экранов — без отступов */
  @media (min-width: 601px) {
    margin-top: 0;
    padding-bottom: 0;
  }
  /* Для мобильных — добавляем отступ снизу для безопасной зоны */
  @media (max-width: 600px) {
    padding-top: 0;
    padding-bottom: env(safe-area-inset-bottom, 100px);
  }
`;

// ======= Форма и её элементы =======

// Контейнер формы с анимацией 
export const Form = styled.form`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 400px;            /* Ограничение ширины формы */
  background: transparent;
  box-shadow: none;
  border-radius: 0;
  padding: 0 32px;
  animation: ${fadeInUp} 0.5s cubic-bezier(.22,1,.36,1) both; /* Анимация появления */
  position: relative;
  z-index: 2;
  box-sizing: border-box;
  margin-top: 32px;

  /* Адаптивные размеры формы и отступы для разных экранов */
  @media (max-width: 1440px) {
    max-width: 480px;
    margin-top: 32px;
    padding: 0 32px;
  }
  @media (max-width: 1280px) {
    max-width: 440px;
    margin-top: 32px;
    padding: 0 32px;
  }
  @media (max-width: 1024px) {
    max-width: 400px;
    margin-top: 24px;
    padding: 0 24px;
  }
  @media (max-width: 768px) {
    max-width: 360px;
    margin-top: 24px;
    padding: 0 24px;
  }
  @media (max-width: 425px) {
    max-width: 360px;
    margin-top: 40px;
    padding: 0 16px;
  }
  @media (max-width: 375px) {
    max-width: 300px;
    margin-top: 24px;
    padding: 0 12px;
  }
`;

// Горизонтальный ряд для кнопки переключателя языка
export const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 0;
  margin-top: 0;
`;

// Обёртка для input, чтобы разместить иконку "глаз" внутри поля (для показа/скрытия пароля)
export const InputWrapper = styled.div`
  position: relative; 
  width: 100%;
`;

// Стили для input
export const Input = styled.input`
  padding: 12px 0 8px 0;      /* Отступы сверху и снизу */
  border: none;
  border-bottom: 1px solid #bfc5e0; /* Светлая нижняя граница */
  background: transparent !important;
  color: #fff;
  outline: none;
  width: 100%;
  box-sizing: border-box;
  font-family: 'Inter', Arial, sans-serif;
  transition: border-color 0.2s;
  border-radius: 8px;
  box-shadow: none !important;
  font-size: 15px;

  /* Адаптивный размер шрифта для разных экранов */
  @media (min-width: 375px)  { font-size: 15px; }
  @media (min-width: 425px)  { font-size: 15px; }
  @media (min-width: 768px)  { font-size: 15px; }
  @media (min-width: 1024px) { font-size: 14px; }
  @media (min-width: 1280px) { font-size: 14px; }
  @media (min-width: 1440px) { font-size: 16px; }

  &:focus {
    border-bottom: 1px solid #7e9cd7; /* Цвет нижней границы при фокусе */
    background: transparent !important;
    box-shadow: none !important;
  }

  &::placeholder {
    color: #bfc5e0;           /* Цвет плейсхолдера */
    opacity: 1;
  }

  /* Стили для автозаполнения браузером (чтобы не портился фон и цвет текста) */
  &:-webkit-autofill,
  &:-webkit-autofill:focus,
  &:-webkit-autofill:hover,
  &:-webkit-autofill:active {
    -webkit-box-shadow: 0 0 0 1000px #585e80 inset !important;
    box-shadow: 0 0 0 1000px #585e80 inset !important;
    -webkit-text-fill-color: #fff !important;
    caret-color: #fff;
    border-bottom: 2px solid #7e9cd7;
    background: transparent !important;
  }
`;

// Кнопка-глаз для показа/скрытия пароля, размещается внутри InputWrapper
export const EyeButton = styled.button`
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%); /* Центрирует по вертикали */
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  cursor: pointer;
  opacity: 0.5;
  transition: opacity 0.2s;
  color: #e8e8e8;

  &:hover {
    opacity: 0.8;
  }

  svg {
    width: 18px;
    height: 18px;
    display: block;
  }
`;

// Кнопка формы 
export const Button = styled.button`
  background: linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%);
  color: #5c5c5e;
  border: none;
  border-radius: 8px;
  padding: 12px;
  margin-top: 16px;
  font-family: 'Montserrat', Arial, sans-serif;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s, filter 0.2s;
  box-shadow: none;
  font-size: 15px;

  /* Адаптивный размер шрифта */
  @media (min-width: 425px)  { font-size: 15px; }
  @media (min-width: 768px)  { font-size: 15px; }
  @media (min-width: 1024px) { font-size: 14px; }
  @media (min-width: 1280px) { font-size: 14px; }
  @media (min-width: 1440px) { font-size: 16px; }

  &:hover {
    filter: brightness(0.92);
  }
  &:active {
    filter: brightness(0.85);
  }
`;

// Обычный текст под формой ("Нет аккаунта? Зарегистрируйтесь")
export const Text = styled.p`
  text-align: center;
  color: #e8e8e8;
  margin-top: 24px;
  font-size: 13px;

  /* Адаптивный размер шрифта */
  @media (min-width: 375px)  { font-size: 14px; }
  @media (min-width: 425px)  { font-size: 14px; }
  @media (min-width: 768px)  { font-size: 14px; }
  @media (min-width: 1024px) { font-size: 14px; }
  @media (min-width: 1280px) { font-size: 14px; }
  @media (min-width: 1440px) { font-size: 16px; }
`;

// Сообщение об ошибке под инпутом
export const Error = styled.div`
  color: #ffd6e0;              /* Цвет текста ошибки (розовый) */
  border-radius: 6px;
  padding: 7px 16px;
  margin-top: 4px;
  margin-bottom: 4px;
  min-height: 18px;
  word-break: break-word;
  transition: color 0.2s;
  width: 100%;
  box-sizing: border-box;
  font-family: 'Inter', Arial, sans-serif;
  letter-spacing: 0.01em;
  line-height: 1.3;
  /* Если нет children (текста ошибки), делаем невидимым, но место сохраняем */
  visibility: ${({ children }) => (children ? "visible" : "hidden")};
  font-size: 13px;

  /* Адаптивный размер шрифта */
  @media (min-width: 375px)  { font-size: 13px; }
  @media (min-width: 425px)  { font-size: 13px; }
  @media (min-width: 768px)  { font-size: 13px; }
  @media (min-width: 1024px) { font-size: 12px; }
  @media (min-width: 1280px) { font-size: 12px; }
  @media (min-width: 1440px) { font-size: 14px; }
`;
