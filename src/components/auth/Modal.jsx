// Универсальный компонент модального окна.
// Используется для вывода ошибок, уведомлений об успехе и других сообщений.

import styled, { keyframes } from "styled-components";
import { useTranslation } from "react-i18next";

// Анимация появления модалки
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(32px) scale(0.98);}
  to { opacity: 1; transform: none;}
`;

// Затемнённый фон (оверлей)
const Overlay = styled.div`
  position: fixed;
  z-index: 1000;
  inset: 0;
  background: rgba(34, 34, 59, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
`;

// Модальное окно — фон, скругления
const ModalBox = styled.div`
  background: #585e80;
  border-radius: 18px;
  box-shadow: none;
  padding: 32px 26px 24px 26px;
  min-width: 280px;
  width: 100%;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  position: relative;
  animation: ${fadeIn} 0.25s cubic-bezier(.22,1,.36,1);
  @media (max-width: 480px) {
    padding: 20px 6px 16px 6px;
    max-width: 96vw;
    min-width: 0;
  }
`;

// Кнопка закрытия (крестик)
const CloseButton = styled.button`
  position: absolute;
  top: 14px;
  right: 14px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  opacity: 0.5;
  transition: opacity 0.2s;
  z-index: 2;
  &:hover {
    opacity: 0.9;
  }
  svg {
    width: 22px;
    height: 22px;
    display: block;
  }
`;

// Заголовок
const Title = styled.h3`
  font-family: 'Montserrat', Arial, sans-serif;
  font-size: 1.25rem;
  color: #fff;
  margin: 0 0 8px 0;
  text-align: center;
`;

// Текст
const Text = styled.div`
  font-size: 1.05rem;
  color: #e0e6f7;
  text-align: center;
  word-break: break-word;
`;

// Кнопка
const Button = styled.button`
  background: linear-gradient(90deg, #9cb0d6 0%, #e8e8e8 100%);
  color: #5c5c5e;
  border: none;
  border-radius: 8px;
  padding: 12px 22px;
  font-size: 1rem;
  font-family: 'Montserrat', Arial, sans-serif;
  font-weight: 600;
  cursor: pointer;
  margin-top: 6px;
  transition: background 0.2s, color 0.2s, filter 0.2s;
  box-shadow: none;
  &:hover {
    filter: brightness(0.92);
    color: #7e9cd7;
  }
  &:active {
    filter: brightness(0.85);
    color: #666;
  }
`;

export default function Modal({ isOpen, title, children, onClose, buttonText }) {
  const { t } = useTranslation();
  if (!isOpen) return null;
  return (
    <Overlay>
      <ModalBox>
        <CloseButton aria-label={t('auth.closeModal')} onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#7e9cd7" strokeWidth="2">
            <line x1="6" y1="6" x2="18" y2="18" strokeOpacity="0.7" />
            <line x1="18" y1="6" x2="6" y2="18" strokeOpacity="0.7" />
          </svg>
        </CloseButton>
        {title && <Title>{title}</Title>}
        <Text>{children}</Text>
        <Button onClick={onClose}>{buttonText || "OK"}</Button>
      </ModalBox>
    </Overlay>
  );
}





