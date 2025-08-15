//Общие стили канваса
import styled from "styled-components";

// Контейнер для канваса с адаптивными паддингами и шрифтами
export const CanvasContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 16px 0 16px;
  font-size: 15px;
  

  

  /* --- Адаптивные стили --- */

   @media (min-width: 1024px) {
    font-size: 14px;
    padding: 32px 32px 0 32px;
  }

  @media (min-width: 1280px) {
    font-size: 14px;
    padding: 36px 48px 0 48px;
  }

  @media (min-width: 1440px) {
    font-size: 16px;
    padding: 40px 64px 0 64px;
  }

  /* --- Мобильные стили --- */
  @media (max-width: 800px) {
    padding: 16px 4px 0 4px;
    font-size: 13px;
  }

  @media (max-width: 425px) {
    padding: 8px 2px 0 2px;
    font-size: 12px;
  }

  /* --- Специально для 375px --- */
  @media (max-width: 375px) {
    padding: 6px 1px 0 1px; 
    font-size: 11px;
  }
`;

