// Шапка
import React, { useState } from "react";
import styled from "styled-components";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LogoHeader from "./LogoHeader";
import BurgerButton from "./BurgerButton";
import BurgerMenu from "./BurgerMenu";
import { Button as AuthButton } from "../../pages/auth/AuthSharedStyles";

// HeaderWrapper — основной контейнер шапки.
const HeaderWrapper = styled.header`
  background: #585e80;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  min-height: 40px;
  padding: 0 36px;
  width: 100%;
  @media (max-width: 500px) {
    height: 56px;
    min-height: 56px;
    padding: 0 16px;
  }
`;

//  Left — блок с логотипом и надписью.
  
const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  @media (max-width: 500px) {
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
`;

// LogoBox — контейнер для SVG-логотипа.

const LogoBox = styled.div`
  width: 130px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  /* На 800px и меньше — чуть меньше */
  @media (max-width: 800px) {
    width: 130px;
    height: 16px;
  }
  @media (max-width: 500px) {
    width: 150px;
    height: 16px;
  }
`;

//  LogoText — надпись "рисуй с удовольствием".

const LogoText = styled.span`
  font-family: 'Dancing Script', cursive;
  font-size: 1.05rem;
  font-weight: 200;
  // letter-spacing: 0.04em;
  color: #ffd6e0;
  white-space: nowrap;
  margin-left: 10px;
  @media (max-width: 800px) {
    font-size: 0.9rem;
    margin-left: 6px;
  }
  @media (max-width: 500px) {
    margin-left: 0;
    white-space: normal;
    text-align: center;
    font-size: 0.9rem;
  }
`;

// Right — всё, что справа: навигация, выход, бургер.
const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 40px;
  margin-left: auto;
`;

//  Nav — навигация по разделам.

const Nav = styled.nav`
  display: flex;
  gap: 14px;
  align-items: center;
  /* Только на 800px и меньше скрываем */
  @media (max-width: 800px) {
    display: none;
  }
`;

/*   NavLink — стилизованная ссылка навигации.
     Подчеркивается, если активна.
*/
const NavLink = styled(Link)`
  color: #fff;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 400;
  border-bottom: ${({ active }) => (active ? "2px solid #ffd6e0" : "none")};
  transition: border-bottom 0.2s;
  &:hover {
    border-bottom: 2px solid #ffd6e0;
  }
  @media (max-width: 1024px) {
    font-size: 0.9rem;
  }
`;

//LogoutButton — кнопка выхода, адаптивная.

const LogoutButton = styled(AuthButton)`
  margin-top: 0;
  padding: 6px 10px;
  font-size: 0.95rem;
  border-radius: 6px;
  min-width: 60px;
  @media (max-width: 1024px) {
    font-size: 0.8rem;
    padding: 5px 8px;
    min-width: 50px;
  }
  @media (max-width: 800px) {
    font-size: 0.7rem;
    padding: 5px 10px;
    min-width: 45px;
    margin-right: -15px;
  }
`;

// Header — основной компонент шапки.
export default function Header({ onLogout }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <HeaderWrapper>
      <Left>
        <LogoBox>
          <LogoHeader />
        </LogoBox>
        <LogoText>{t("drawWithJoy")}</LogoText>
      </Left>
      <Right>
        <Nav>
          <NavLink to="/draw" active={location.pathname === "/draw" ? 1 : 0}>{t("draw")}</NavLink>
          <NavLink to="/animation" active={location.pathname === "/animation" ? 1 : 0}>{t("animation")}</NavLink>
          <NavLink to="/gallery" active={location.pathname === "/gallery" ? 1 : 0}>{t("gallery")}</NavLink>
        </Nav>
        <LogoutButton onClick={onLogout}>
          {t("logout")}
        </LogoutButton>
        {/* Бургер-кнопка — только на мобильных, анимируется в крестик */}
        <BurgerButton open={menuOpen} onClick={() => setMenuOpen(o => !o)} />
        {/* Меню — выезжает сверху вниз, закрывается по overlay или по бургеру */}
        <BurgerMenu open={menuOpen} setOpen={setMenuOpen} />
      </Right>
    </HeaderWrapper>
  );
}


