// AppLayout — основной макет для Canvas-страниц.

import React from "react";
import Header from "../../components/canvas/Header";
import Footer from "../../components/canvas/Footer";
import styled from "styled-components";

// Высота хедера и футера 
const HEADER_HEIGHT = 40;
const FOOTER_HEIGHT = 40;

/*   FixedHeader — обёртка для хедера.
     Фиксируется сверху, всегда видна.
*/
const FixedHeader = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 100;
  height: ${HEADER_HEIGHT}px;
  @media (max-width: 500px) {
    height: 56px;
  }
`;

/*   FixedFooter — обёртка для футера.
     Фиксируется снизу, всегда видна.
*/
const FixedFooter = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 100;
  height: ${FOOTER_HEIGHT}px;
  @media (max-width: 500px) {
    height: 40px;
  }
`;

//  Main — основной контейнер для контента страницы.

const Main = styled.main`
  min-height: 0;
  height: calc(100vh - ${HEADER_HEIGHT + FOOTER_HEIGHT}px);
  background: #edf0fc;
  margin-top: ${HEADER_HEIGHT}px;
  margin-bottom: ${FOOTER_HEIGHT}px;
  overflow-y: auto;
  @media (max-width: 500px) {
    height: calc(100vh - 96px);
    margin-top: 56px;
    margin-bottom: 40px;
    overflow-y: auto;
  }
`;

// AppLayout — основной компонент макета.
// Хедер и футер всегда фиксированы, контент между ними.
export default function AppLayout({ children, onLogout }) {
  return (
    <>
      <FixedHeader>
        <Header onLogout={onLogout} />
      </FixedHeader>
      <Main>
        {children}
      </Main>
      <FixedFooter>
        <Footer />
      </FixedFooter>
    </>
  );
}



