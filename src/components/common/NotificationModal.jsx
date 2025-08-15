
 //Модальное окно для уведомлений пользователя.
 //Используется вместо alert() для сообщений.

 //Типы уведомлений:
 //- success - успешные операции (зеленый)
 //- error - ошибки (красный)  
 //- info - информация (синий)
 //- warning - предупреждения (желтый)
 

import React from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';

// Контейнер модального окна
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
`;

// Содержимое модального окна
const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 8px 32px rgba(88, 94, 128, 0.3);

`;

// Иконка уведомления
const NotificationIcon = styled.div`
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  font-size: 24px;
  color: #585e80;
`;

// Заголовок уведомления
const NotificationTitle = styled.h3`
  margin: 0 0 12px 0;
  color: #393d54;
  font-size: 18px;
  font-weight: 600;
  text-align: center;
`;

// Текст уведомления
const NotificationMessage = styled.p`
  margin: 0 0 20px 0;
  color: #585e80;
  font-size: 14px;
  line-height: 1.5;
  text-align: center;
`;

// Кнопка закрытия
const CloseButton = styled.button`
  background: linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%);
  border: none;
  color: #393d54;
  padding: 10px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  width: 100%;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(255, 214, 224, 0.3);
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(255, 214, 224, 0.4);
  }
`;

/**
 * Компонент модального уведомления
 * @param {string} type - тип уведомления: success, error, warning, info
 * @param {string} title - заголовок уведомления
 * @param {string} message - текст сообщения
 * @param {function} onClose - функция закрытия модального окна
 */
export default function NotificationModal({ type = 'info', title, message, onClose }) {
  const { t } = useTranslation();
  // Определяем иконку по типу уведомления
  const getIcon = () => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '×';
      case 'warning': return '!';
      case 'info':
      default: return 'i';
    }
  };

  // Определяем заголовок по умолчанию
  const getDefaultTitle = () => {
    switch (type) {
      case 'success': return t('notifications.success');
      case 'error': return t('notifications.error');
      case 'warning': return t('notifications.warning');
      case 'info':
      default: return t('notifications.info');
    }
  };

  // Закрытие по клику на фон
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Закрытие по Escape
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <ModalOverlay onClick={handleOverlayClick}>
      <ModalContent $type={type} onClick={(e) => e.stopPropagation()}>
        <NotificationIcon $type={type}>
          {getIcon()}
        </NotificationIcon>
        
        <NotificationTitle>
          {title || getDefaultTitle()}
        </NotificationTitle>
        
        <NotificationMessage>
          {message}
        </NotificationMessage>
        
        <CloseButton onClick={onClose}>
          {t('notifications.understood')}
        </CloseButton>
      </ModalContent>
    </ModalOverlay>
  );
}
