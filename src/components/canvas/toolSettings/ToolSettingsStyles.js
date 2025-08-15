// общие стили 
import styled from "styled-components";

/* SideModalWrapper — обёртка для позиционирования модалки сбоку */
export const SideModalWrapper = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 1000;
  @media (max-width: 800px) {
    left: 110px;
  }
`;

/* ModalBox — сам контейнер модального окна. */
export const ModalBox = styled.div`
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(88,94,128,0.10);
  padding: 24px 40px 32px 32px;
  min-width: 260px;
`;

/* PanelWrapper — универсальная обёртка для панелей */
export const PanelWrapper = styled.div`
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(88,94,128,0.10);
  padding: 24px 40px 32px 32px;
  min-width: 260px;
`;

/* Form — форма для ввода данных. */
export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

/* InputLabel — метка для инпута */
export const InputLabel = styled.label`
  display: flex;
  flex-direction: column;
  font-size: 1rem;
  font-weight: 400;
  color: #000;
`;

/* Input — поле ввода. */
export const Input = styled.input`
  padding: 8px;
  margin-left: 0;
  border-radius: 6px;
  border: 1px solid #babed4;
  font-size: 1rem;
  width: 100%;
  margin-top: 8px;
  box-sizing: border-box;
`;

/* ButtonRow — контейнер для кнопок. */
export const ButtonRow = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

/* Button — стилизованная кнопка. */
export const Button = styled.button`
  padding: 8px 20px;
  border-radius: 8px;
  border: none;
  background: #393d54;
  color: #fff;
  font-size: 1rem;
  cursor: pointer;
  &:hover {
    background: #2a2d3f;
  }
`;

/* PanelTitle — заголовок панели. */
export const PanelTitle = styled.div`
  font-weight: 600;
  font-size: 1.2rem;
  margin-bottom: 16px;
  color: #000;
`;

/* Value — для отображения значения рядом со слайдером */
export const Value = styled.span`
  margin-left: 12px;
  font-size: 1rem;
  color: #393d54;
  font-weight: 500;
`;

/* Slider — стилизованный input[type=range] */
export const Slider = styled.input.attrs({ type: "range" })`
  width: 100%;
  margin: 8px 0 16px 0;
  accent-color: #393d54;
`;
