//Панель кадров
import React, { useState } from "react";
import styled from "styled-components";
import { useFrames } from "../../../contexts/FramesContext";
import { useTranslation } from "react-i18next";
import SimpleAnimationPlayer from "./SimpleAnimationPlayer";

const BarWrapper = styled.div`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 40px;
  height: 70px;
  background: #ffffff;
  border-top: 2px solid #e0e0e0;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  padding: 8px 80px 8px 80px; /* Отступы слева и справа для панелей */
  gap: 8px;
  z-index: 100;
  overflow-x: auto;
  overflow-y: hidden;
  
  /* Адаптивность для мобильных устройств */
  @media (max-width: 768px) {
    height: 60px;
    padding: 6px 12px 6px 72px;
    gap: 6px;
    bottom: 60px; /* Над футером */
  }
  
  @media (max-width: 480px) {
    height: 50px;
    padding: 4px 8px;
    gap: 4px;
    bottom: 40px; /* Над футером высотой 40px */
  }
`;

const Frame = styled.div`
  min-width: 50px;
  width: 50px;
  height: 45px;
  background: #ffffff;
  border-radius: 6px;
  border: ${props => props.$isActive ? '2px solid #585e80' : '1px solid #585e80'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$isActive ? '#585e80' : '#333333'};
  font-weight: bold;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
  
  &:hover {
    border-color: #585e80;
    color: #585e80;
  }
  
  /* Адаптивность */
  @media (max-width: 768px) {
    width: 45px;
    height: 40px;
    min-width: 45px;
    font-size: 11px;
  }
  
  @media (max-width: 480px) {
    width: 40px;
    height: 35px;
    min-width: 40px;
    border-radius: 4px;
    font-size: 10px;
  }
`;

const FrameThumbnail = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 2px;
`;

const FrameNumber = styled.div`
  position: absolute;
  bottom: 2px;
  right: 2px;
  color: #585e80;
  font-size: 10px;
  font-weight: 700;
  text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.8);
  
  @media (max-width: 480px) {
    font-size: 9px;
  }
`;

const PlayButton = styled.button`
  min-width: 45px;
  width: 45px;
  height: 45px;
  background: #585e80;
  color: #ffffff;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  margin-left: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
  
  &:hover {
    background: #4a5070;
    transform: scale(1.05);
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  /* Адаптивность */
  @media (max-width: 768px) {
    width: 40px;
    height: 40px;
    min-width: 40px;
    font-size: 14px;
    margin-left: 6px;
  }
  
  @media (max-width: 480px) {
    width: 35px;
    height: 35px;
    min-width: 35px;
    font-size: 12px;
    margin-left: 4px;
  }
`;

export default function MinimalFramesBar() {
  const { t } = useTranslation();
  const { frames, currentFrameIndex, switchToFrame } = useFrames();
  const [showPlayer, setShowPlayer] = useState(false);

  if (!frames || frames.length === 0) {
    return null;
  }

  return (
    <BarWrapper>
      {frames.map((frame, index) => (
        <Frame 
          key={frame.id || `frame-${index}`}
          $isActive={index === currentFrameIndex}
          onClick={() => switchToFrame(index)}
        >
          {frame.thumbnail ? (
            <>
              <FrameThumbnail src={frame.thumbnail} alt={`${t('canvas.frame')} ${index + 1}`} />
              <FrameNumber>{index + 1}</FrameNumber>
            </>
          ) : (
            <div>{index + 1}</div>
          )}
        </Frame>
      ))}
      
      <PlayButton 
        onClick={() => setShowPlayer(true)}
        title={t('canvas.playAnimation')}
      >
        ▶
      </PlayButton>
      
      {showPlayer && (
        <SimpleAnimationPlayer onClose={() => setShowPlayer(false)} />
      )}
    </BarWrapper>
  );
}
