// Подвал

import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

// FooterWrapper — контейнер футера.

const FooterWrapper = styled.footer`
  background: #585e80;
  color: #ffd6e0;
  text-align: center;
  height: 40px;
  min-height: 40px;
  padding: 10px 0px;
  font-size: 1rem;
  letter-spacing: 0.03em;
  display: flex;
  align-items: center;
  justify-content: center;
  @media (max-width: 1024px) {
    font-size: 0.9rem;
  }
  @media (max-width: 800px) {
    font-size: 0.7rem;
  }
  @media (max-width: 500px) {
    height: 40px;
    min-height: 40px;
    padding: 10px 16px;
  }
`;

// Footer — основной компонент футера.
// Текст берётся из переводов по ключу "footerText".
export default function Footer() {
  const { t } = useTranslation();
  return <FooterWrapper>{t("footerText")}</FooterWrapper>;
}

