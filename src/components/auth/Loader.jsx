// Компонент для отображения индикатора загрузки (крутилки).
// Используется на страницах авторизации и в других местах, где требуется показать процесс загрузки.

import styled, { keyframes } from "styled-components"; // Импортируем стилизацию и анимации

// Описание анимации вращения для крутилки
const spin = keyframes`
  100% { transform: rotate(360deg); }
`;

// Обёртка для центрирования крутилки на экране
const LoaderWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px; /* Минимальная высота, чтобы крутилка не сжималась */
`;

// Стилизованный элемент крутилки
const Spinner = styled.div`
  width: 48px;
  height: 48px;
  border: 6px solid #e0e7ef;      /* Светлая часть круга */
  border-top: 6px solid #7e9cd7;  /* Цветная часть, создаёт эффект вращения */
  border-radius: 50%;             /* Круглая форма */
  animation: ${spin} 0.8s linear infinite; /* Вращение бесконечно */
`;

// Основной компонент Loader
export default function Loader() {
  return (
    <LoaderWrapper>
      <Spinner />
    </LoaderWrapper>
  );
}






