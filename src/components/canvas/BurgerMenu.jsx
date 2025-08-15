//Мобильное меню
import React from "react";
import styled, { keyframes } from "styled-components";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

/*   slideDown — анимация появления меню сверху вниз */
const slideDown = keyframes`
  from { opacity: 0; transform: translateY(-40px);}
  to { opacity: 1; transform: translateY(0);}
`;

/*   Overlay — затемнение фона при открытом меню */
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.3);
  z-index: 1001;
  display: ${({ open }) => (open ? "block" : "none")};
`;

/*   Menu — само меню, выезжающее сверху */
const Menu = styled.div`
  position: fixed;
  top: 40px;  // высота хедера
  right: 0;
  width: 120px;
  height: 200px;
  background: #3e425a ;
  border-radius: 0 0 0 10px;
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 48px 24px 24px 24px;
  animation: ${slideDown} 0.3s;
  z-index: 1002;
  font-size: 0.9rem;
  @media (max-width: 500px) {
    top: 55px;  // высота хедера
  }
`;

/*   MenuLink — ссылка внутри меню */
const MenuLink = styled(Link)`
  color: #fff;
  text-decoration: none;
  font-size: inherit;
  margin-bottom: 16px;
  border-bottom: ${({ $active }) => ($active ? "1px solid #ffd6e0" : "none")};
  &:hover {
    border-bottom: 1px solid #ffd6e0;
  }
`;

// BurgerMenu — само меню, открывается по бургеру, закрывается по overlay или ссылке.
export default function BurgerMenu({ open, setOpen }) {
  const { t } = useTranslation();
  const location = useLocation();
  if (!open) return null;
  return (
    <Overlay open={open} onClick={() => setOpen(false)}>
      <Menu onClick={e => e.stopPropagation()}>
        <MenuLink to="/draw" $active={location.pathname === "/draw"} onClick={() => setOpen(false)}>
          {t("draw")}
        </MenuLink>
        <MenuLink to="/animation" $active={location.pathname === "/animation"} onClick={() => setOpen(false)}>
          {t("animation")}
        </MenuLink>
        <MenuLink to="/gallery" $active={location.pathname === "/gallery"} onClick={() => setOpen(false)}>
          {t("gallery")}
        </MenuLink>
      </Menu>
    </Overlay>
  );
}


