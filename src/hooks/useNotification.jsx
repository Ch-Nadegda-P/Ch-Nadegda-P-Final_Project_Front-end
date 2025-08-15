
 //Хук для управления уведомлениями в приложении.
 //Заменяет стандартные alert() на модальные окна.
 //
 //Использование:
 //const { showNotification, NotificationComponent } = useNotification();
 //
 //showNotification({
 //  type: 'success',
 //  title: 'Готово!',
 //  message: 'Изображение сохранено'
 //});


import React, { useState, useCallback } from 'react';
import NotificationModal from '../components/common/NotificationModal';

export const useNotification = () => {
  // Состояние уведомления
  const [notification, setNotification] = useState(null);

  /**
   * Показать уведомление
   * @param {Object} options - параметры уведомления
   * @param {string} options.type - тип: success, error, warning, info
   * @param {string} options.title - заголовок (опционально)
   * @param {string} options.message - текст сообщения
   */
  const showNotification = useCallback((options) => {

    setNotification(options);
  }, []);

  /**
   * Скрыть уведомление
   */
  const hideNotification = useCallback(() => {

    setNotification(null);
  }, []);

  /**
   * Показать уведомление об успехе
   * @param {string} message - текст сообщения
   * @param {string} title - заголовок (опционально)
   */
  const showSuccess = useCallback((message, title) => {
    showNotification({
      type: 'success',
      title,
      message
    });
  }, [showNotification]);

  /**
   * Показать уведомление об ошибке
   * @param {string} message - текст сообщения
   * @param {string} title - заголовок (опционально)
   */
  const showError = useCallback((message, title) => {
    showNotification({
      type: 'error',
      title,
      message
    });
  }, [showNotification]);

  /**
   * Показать информационное уведомление
   * @param {string} message - текст сообщения
   * @param {string} title - заголовок (опционально)
   */
  const showInfo = useCallback((message, title) => {
    showNotification({
      type: 'info',
      title,
      message
    });
  }, [showNotification]);

  /**
   * Показать предупреждение
   * @param {string} message - текст сообщения
   * @param {string} title - заголовок (опционально)
   */
  const showWarning = useCallback((message, title) => {
    showNotification({
      type: 'warning',
      title,
      message
    });
  }, [showNotification]);

  // Компонент для рендера уведомления
  const NotificationComponent = notification ? (
    <NotificationModal
      type={notification.type}
      title={notification.title}
      message={notification.message}
      onClose={hideNotification}
    />
  ) : null;

  return {
    showNotification,
    hideNotification,
    showSuccess,
    showError,
    showInfo,
    showWarning,
    NotificationComponent
  };
};
