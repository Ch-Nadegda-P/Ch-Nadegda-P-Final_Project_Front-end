
//Модальное окно для подтверждения действий.
//Заменяет стандартный confirm() на модальное окно.
 

import React from 'react';
import styled from 'styled-components';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
  padding: 20px;
  pointer-events: auto;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 8px 32px rgba(88, 94, 128, 0.3);
`;

const ModalTitle = styled.h3`
  margin: 0 0 16px 0;
  color: #393d54;
  font-size: 18px;
  font-weight: 600;
  text-align: center;
`;

const ModalMessage = styled.p`
  margin: 0 0 24px 0;
  color: #585e80;
  font-size: 14px;
  line-height: 1.5;
  text-align: center;
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
`;

const Button = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
  
  ${props => props.$primary ? `
    background: linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%);
    color: #393d54;
    box-shadow: 0 2px 8px rgba(255, 214, 224, 0.3);
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(255, 214, 224, 0.4);
    }
  ` : `
    background: #bfc5e0;
    color: #393d54;
    
    &:hover {
      background: #a8b4d6;
      transform: translateY(-1px);
    }
  `}
`;

export default function ConfirmModal({ 
  title = "Подтверждение", 
  message, 
  confirmText = "Да", 
  cancelText = "Нет",
  onConfirm, 
  onCancel 
}) {
  
  console.log('🔧 ConfirmModal рендерится:', { title, message, show: true });
  
  // Закрытие по Escape
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <ModalOverlay onClick={onCancel}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalTitle>{title}</ModalTitle>
        <ModalMessage>{message}</ModalMessage>
        
        <ButtonContainer>
          <Button onClick={onCancel}>
            {cancelText}
          </Button>
          <Button $primary onClick={onConfirm}>
            {confirmText}
          </Button>
        </ButtonContainer>
      </ModalContent>
    </ModalOverlay>
  );
}
