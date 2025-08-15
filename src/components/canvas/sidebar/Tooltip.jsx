//Подсказки
import React from "react";
import ReactDOM from "react-dom";
import styled from "styled-components";

const TooltipWrapper = styled.div`
  position: fixed;
  background: linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%);
  color: #000;
  padding: 6px 14px;
  border-radius: 4px;
  font-size: 1rem;
  pointer-events: none;
  z-index: 99999;
  white-space: nowrap;
  transition: opacity 0.15s;
  box-shadow: 0 10px 4px rgba(0,0,0,0.1);
  user-select: none;
`;

export default function Tooltip({ visible, mousePos, children }) {
  if (!mousePos || !visible) return null;
  return ReactDOM.createPortal(
    <TooltipWrapper
      style={{
        left: mousePos.x,
        top: mousePos.y,
        opacity: visible ? 1 : 0,
        display: visible ? "block" : "none",
      }}
    >
      {children}
    </TooltipWrapper>,
    document.body
  );
}

