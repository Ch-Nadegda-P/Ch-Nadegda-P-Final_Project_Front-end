//Боковая панель
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import {
  FiTool,
  FiChevronLeft,
  FiFilePlus,
  FiEdit3,
  FiSquare,
  FiTrash2,
} from "react-icons/fi";
import { TbEraser, TbGridDots } from "react-icons/tb";
import { FaSprayCan } from "react-icons/fa";
import Tooltip from "./Tooltip.jsx";
import { useTranslation } from "react-i18next";

// AppLayout.jsx
const HEADER_HEIGHT_DESKTOP = 40;
const FOOTER_HEIGHT_DESKTOP = 40;


const SidebarWrapper = styled.div`
  position: fixed !important;
  top: ${HEADER_HEIGHT_DESKTOP}px;
  bottom: ${FOOTER_HEIGHT_DESKTOP}px;
  left: 0;
  width: 72px;
  background: #393d54;
  box-shadow: 2px 0 8px rgba(88,94,128,0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.3s, top 0.3s, bottom 0.3s;
  z-index: 200;
  overflow-y: auto;
  
  /* Для средних экранов (501-800px) - только трансформация */
  @media (max-width: 800px) and (min-width: 501px) {
    transform: ${({ open }) => (open ? "translateX(0)" : "translateX(-100%)")};
    box-shadow: ${({ open }) => (open ? "2px 0 8px rgba(88,94,128,0.08)" : "none")};
  }
  
  /* Для мобильных экранов (≤500px) - фиксированная высота */
  @media (max-width: 500px) {
    top: 56px !important;
    height: calc(100vh - 96px) !important; /* 56px хедер + 40px футер */
    max-height: calc(100vh - 96px) !important;
    bottom: auto !important;
    transform: ${({ open }) => (open ? "translateX(0)" : "translateX(-100%)")};
    box-shadow: ${({ open }) => (open ? "2px 0 8px rgba(88,94,128,0.08)" : "none")};
    overflow-y: auto;
  }
`;

const ToggleButton = styled.button`
  position: fixed;
  top: 110px;
  left: ${({ open }) => (open ? "72px" : "0")};
  transform: translateY(-50%);
  background: #393d54;
  border: none;
  border-radius: 0 8px 8px 0;
  width: 36px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 300;
  cursor: pointer;
  box-shadow: 2px 2px 8px rgba(88,94,128,0.08);
  @media (min-width: 801px) {
    display: none;
  }
`;

const Content = styled.div`
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
  padding-top: 16px;
`;

const ToolButton = styled.button`
  background: ${({ $active }) => ($active ? "#ffd6e0" : "transparent")};
  color: ${({ $active }) => ($active ? "#393d54" : "#ffd6e0")};
  border: none;
  border-radius: 8px;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  cursor: pointer;
  margin: 0;
  transition: background 0.15s, color 0.15s;
  &:hover {
    background: #ffd6e0;
    color: #393d54;
  }
`;

const tools = [
  { key: "new", icon: <FiFilePlus /> },
  { key: "clear", icon: <FiTrash2 /> },
  { key: "filter", icon: <TbGridDots /> },
  { key: "brush", icon: <FiEdit3 /> },
  { key: "spray", icon: <FaSprayCan /> },
  { key: "shape", icon: <FiSquare /> },
  { key: "eraser", icon: <TbEraser /> },
];

export default function ToolSidebar({
  activeTool,
  onSelectTool,
  disabled,
  isPanelOpen,
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(window.innerWidth > 800);
  const [hovered, setHovered] = useState(null);
  const [mousePos, setMousePos] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 800) setOpen(true);
      else setOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (disabled || isPanelOpen) setHovered(null);
  }, [disabled, isPanelOpen]);

  useEffect(() => {
    if (!hovered) setMousePos(null);
  }, [hovered]);

  const handleShowTooltip = (e, toolKey) => {
    setHovered(toolKey);
    const rect = e.target.getBoundingClientRect();
    setMousePos({
      x: rect.right + 16,
      y: rect.top + rect.height / 2 - 24,
    });
  };

  return (
    <>
      <SidebarWrapper open={open}>
        <Content>
          {tools.map((tool) => (
            <div key={tool.key} style={{ position: "relative" }}>
              <ToolButton
                $active={activeTool === tool.key}
                onClick={() => !disabled && onSelectTool && onSelectTool(tool.key)}
                disabled={disabled}
                onMouseEnter={e => handleShowTooltip(e, tool.key)}
                onMouseMove={e => {
                  if (hovered === tool.key) handleShowTooltip(e, tool.key);
                }}
                onMouseLeave={() => setHovered(null)}
                tabIndex={0}
                onFocus={e => handleShowTooltip(e, tool.key)}
                onBlur={() => setHovered(null)}
              >
                {tool.icon}
              </ToolButton>
              <Tooltip
                visible={hovered === tool.key && !isPanelOpen && !disabled}
                mousePos={mousePos}
              >
                {t(`tooltips.${tool.key}`)}
              </Tooltip>
            </div>
          ))}
        </Content>
      </SidebarWrapper>
      <ToggleButton
        open={open}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? t("hideSidebar", "Скрыть панель") : t("showSidebar", "Показать панель")}
      >
        {open ? <FiChevronLeft size={24} color="#babed4" /> : <FiTool size={24} color="#babed4" />}
      </ToggleButton>
    </>
  );
}







