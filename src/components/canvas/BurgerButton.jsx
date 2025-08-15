//Кнопка мобильного меню
import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

/*   Button — сама кнопка-бургер.
     Показывается только на экранах <= 800px.
*/
const Button = styled.button`
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  width: 40px;
  height: 40px;
  position: relative;
  z-index: 1102;
  @media (max-width: 800px) {
    display: block;
  }
`;

/*   Line — полоски бургера.
     При open превращаются в крестик.
*/
const Line = styled.span`
  position: absolute;
  left: 8px;
  width: 24px;
  height: 3px;
  background: #fff;
  border-radius: 2px;
  transition: 0.3s;
  &:nth-child(1) {
    top: 12px;
    transform: ${({ open }) => open ? "rotate(45deg) translate(5px, 5px)" : "none"};
  }
  &:nth-child(2) {
    top: 18px;
    opacity: ${({ open }) => open ? 0 : 1};
  }
  &:nth-child(3) {
    top: 24px;
    transform: ${({ open }) => open ? "rotate(-45deg) translate(5px, -5px)" : "none"};
  }
`;

// BurgerButton — кнопка для открытия/закрытия меню.
export default function BurgerButton({ open, onClick }) {
  const { t } = useTranslation();
  return (
    <Button onClick={onClick} aria-label={open ? t('auth.closeMenu') : t('auth.openMenu')}>
      <Line open={open} />
      <Line open={open} />
      <Line open={open} />
    </Button>
  );
}
