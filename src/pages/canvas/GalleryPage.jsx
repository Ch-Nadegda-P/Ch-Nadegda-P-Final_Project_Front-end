//Галерея изображений
import React, { useState, useEffect, useRef, useCallback } from "react";
import styled from "styled-components";
import { CanvasContainer } from "./CanvasSharedStyles";
import { useAuthState } from "react-firebase-hooks/auth";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, query, where, orderBy, getDocs, doc, deleteDoc } from "firebase/firestore";
import { useNotification } from "../../hooks/useNotification.jsx";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../../components/common/ConfirmModal.jsx";
import { useTranslation } from "react-i18next";

const GalleryContainer = styled.div`
  padding: 10px;
  max-width: 100%;
  margin: 0;
  height: auto;
  display: flex;
  flex-direction: column;
`;

const GalleryGrid = styled.div`
  display: flex;
  overflow-x: auto;
  gap: 20px;
  padding: 10px;
  scroll-behavior: smooth;
  
  /* Скрываем полосу прокрутки */
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
  
  @media (max-width: 800px) {
    flex-direction: column;
    overflow-x: visible;
    gap: 15px;
    padding: 5px;
  }
`;

const ImageCard = styled.div`
  background: white;
  border-radius: 8px;
  border: 1px solid #bfc5e0;
  box-shadow: 0 2px 8px rgba(191, 197, 224, 0.3);
  overflow: hidden;
  transition: all 0.3s;
  position: relative;
  flex-shrink: 0;
  width: 280px;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(255, 214, 224, 0.4);
    border-color: #ffd6e0;
  }
  
  @media (max-width: 800px) {
    width: 100%;
    max-width: 400px;
    margin: 0 auto;
  }
`;



const ImagePreview = styled.img`
  width: calc(100% - 16px);
  height: calc(180px - 16px);
  object-fit: contain;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
  display: block;
  margin: 8px;
  border-radius: 4px;
  
  &:hover {
    opacity: 0.9;
  }
  
  &[src=""], &:not([src]) {
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #999;
    font-size: 14px;
  }
  
  @media (max-width: 800px) {
    height: calc(160px - 16px);
  }
`;

const ImageInfo = styled.div`
  padding: 12px;
`;

const ImageDate = styled.div`
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
`;

const ImageActions = styled.div`
  display: flex;
  gap: 6px;
  margin-top: 8px;
  justify-content: flex-start;
`;

const ActionButton = styled.button`
  padding: 3px 6px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 10px;
  font-weight: 600;
  transition: all 0.2s;
  
  ${props => props.$primary ? `
    background: linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%);
    color: #393d54;
    box-shadow: 0 1px 4px rgba(255, 214, 224, 0.3);
    &:hover { 
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(255, 214, 224, 0.4);
    }
  ` : `
    background: #bfc5e0;
    color: #393d54;
    &:hover { 
      background: #a8b4d6;
      transform: translateY(-1px);
    }
  `}
  
  @media (max-width: 500px) {
    padding: 3px 5px;
    font-size: 9px;
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  color: #666;
  font-size: 16px;
  padding: 40px 20px;
`;

const EmptyMessage = styled.div`
  text-align: center;
  color: #999;
  font-size: 16px;
  padding: 40px 20px;
`;

const Title = styled.h1`
  margin: 10px 0 15px 0;
  color: #393d54;
  font-size: 24px;
  font-family: 'Montserrat', 'Inter', Arial, sans-serif;
  font-weight: 700;
  text-align: center;
  
  @media (max-width: 800px) {
    font-size: 20px;
  }
  
  @media (max-width: 500px) {
    font-size: 18px;
  }
`;

// Модальное окно для просмотра изображения
const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 8px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
  position: relative;
`;

const ModalImage = styled.img`
  max-width: calc(90vw - 40px);
  max-height: calc(90vh - 40px);
  width: auto;
  height: auto;
  display: block;
  object-fit: contain;
  transition: all 0.3s ease;
  opacity: ${props => props.$loading ? '0.5' : '1'};
  transform: ${props => props.$loading ? 'scale(0.95)' : 'scale(1)'};
`;

const CloseButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: transparent;
  color: #393d54;
  border: none;
  cursor: pointer;
  font-size: 28px;
  font-weight: 300;
  z-index: 1001;
  transition: all 0.2s;
  padding: 0;
  width: auto;
  height: auto;
  
  &:hover {
    color: #9cb0d6;
    transform: scale(1.1);
  }
`;

const NavButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  color: #393d54;
  border: none;
  cursor: pointer;
  font-size: 36px;
  font-weight: 300;
  z-index: 1001;
  transition: all 0.2s;
  padding: 0;
  width: auto;
  height: auto;
  
  &:hover {
    color: #9cb0d6;
    transform: translateY(-50%) scale(1.1);
  }
  
  ${props => props.$direction === 'left' ? 'left: 30px;' : 'right: 30px;'}
`;



const ModalActions = styled.div`
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 15px;
  justify-content: center;
`;

const ModalActionButton = styled.button`
  padding: 12px 24px;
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

export default function GalleryPage() {
  const { t } = useTranslation();
  const [user] = useAuthState(getAuth());
  const db = getFirestore();
  const navigate = useNavigate();
  const { showSuccess, showError, showInfo, NotificationComponent } = useNotification();
  const [images, setImages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageLoading, setImageLoading] = useState(false);
  const [confirmState, setConfirmState] = useState({ show: false });
  const galleryRef = useRef(null);

  // Загрузка изображений пользователя
  useEffect(() => {
    const loadImages = async () => {
      if (!user) return;

      try {
        setLoading(true);
        // Загружаем только изображения из коллекции gallery
        const q = query(
          collection(db, 'gallery'),
          where('userId', '==', user.uid),
          where('type', '==', 'image')
        );

        const querySnapshot = await getDocs(q);
        const imagesList = [];
        
        querySnapshot.forEach((doc) => {
          imagesList.push({ id: doc.id, ...doc.data() });
        });

        // Сортируем по дате в коде (вместо orderBy в запросе)
        imagesList.sort((a, b) => b.timestamp - a.timestamp);


        setImages(imagesList);
      } catch (error) {

      } finally {
        setLoading(false);
      }
    };

    loadImages();
  }, [user, db]);

  const handleImageClick = (image) => {
    const index = images.findIndex(img => img.id === image.id);
    setCurrentImageIndex(index);
    setSelectedImage(image);
  };

  const handleCloseModal = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const handlePrevImage = useCallback(() => {
    setImageLoading(true);
    const newIndex = currentImageIndex > 0 ? currentImageIndex - 1 : images.length - 1;
    setCurrentImageIndex(newIndex);
    setSelectedImage(images[newIndex]);
    // Сбрасываем состояние загрузки через небольшую задержку для плавной анимации
    setTimeout(() => setImageLoading(false), 100);
  }, [currentImageIndex, images]);

  const handleNextImage = useCallback(() => {
    setImageLoading(true);
    const newIndex = currentImageIndex < images.length - 1 ? currentImageIndex + 1 : 0;
    setCurrentImageIndex(newIndex);
    setSelectedImage(images[newIndex]);
    // Сбрасываем состояние загрузки через небольшую задержку для плавной анимации
    setTimeout(() => setImageLoading(false), 100);
  }, [currentImageIndex, images]);

  // Обработка горизонтальной прокрутки галереи колесом мыши
  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const handleWheel = (e) => {
      e.preventDefault();
      const scrollAmount = e.deltaY > 0 ? 300 : -300;
      gallery.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    };

    gallery.addEventListener('wheel', handleWheel);
    return () => gallery.removeEventListener('wheel', handleWheel);
  }, [images.length]);

  // Обработка клавиш для навигации в модальном окне
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowLeft':
          handlePrevImage();
          break;
        case 'ArrowRight':
          handleNextImage();
          break;
        case 'Escape':
          handleCloseModal();
          break;
      }
    };

    const handleModalWheel = (e) => {
      e.preventDefault();
      if (e.deltaY > 0) {
        handleNextImage();
      } else {
        handlePrevImage();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('wheel', handleModalWheel, { passive: false });
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('wheel', handleModalWheel);
    };
  }, [selectedImage, currentImageIndex, images.length, handlePrevImage, handleNextImage, handleCloseModal]);

  /**
   * Редактировать изображение
   * Переходит на страницу рисования для редактирования изображения
   */
  const handleEdit = (image) => {
    
    // Переходим на страницу рисования с данными изображения для редактирования
    navigate('/draw', { 
      state: { 
        editImage: {
          id: image.id,
          url: image.url || image.display_url,
          timestamp: image.timestamp,
          isEditing: true
        }
      } 
    });
  };

  /**
   * Удалить изображение из галереи
   */
  const handleDelete = (image) => {
    setConfirmState({
      show: true,
      title: t('galleryPage.deleteModal.title'),
      message: t('galleryPage.deleteModal.message'),
      confirmText: t('galleryPage.deleteModal.confirmButton'),
      cancelText: t('galleryPage.deleteModal.cancelButton'),
      onConfirm: async () => {
        try {

          
          // Удаляем документ из Firestore
          await deleteDoc(doc(db, 'gallery', image.id));
          
          // Удаляем из локального состояния
          setImages(prevImages => prevImages.filter(img => img.id !== image.id));
          
          // Если это изображение было открыто в модальном окне, закрываем его
          if (selectedImage && selectedImage.id === image.id) {
            setSelectedImage(null);
          }
          
          showSuccess(t('galleryPage.deleteSuccessMessage'), t('galleryPage.deleteSuccess'));
        } catch (error) {
          showError(`${t('galleryPage.deleteError')}: ${error.message}`, t('galleryPage.deleteError'));
        }
        setConfirmState({ show: false });
      },
      onCancel: () => setConfirmState({ show: false })
    });
  };



  /**
   * Скачать изображение на компьютер
   * Открывает диалог сохранения файла
   */
  const handleDownload = async (image) => {
    
    try {
      // Получаем изображение как blob
      const response = await fetch(image.url || image.display_url);
      if (!response.ok) {
        throw new Error('Не удалось загрузить изображение');
      }
      
      const blob = await response.blob();
      
      // Создаем новую ссылку каждый раз
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `CanvasJoy-${new Date(image.timestamp).toISOString().split('T')[0]}-${image.id}.png`;
      
      // Программно кликаем
      link.click();
      
      // Освобождаем память
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      showError(`${t('galleryPage.downloadError')}: ${error.message}`, t('galleryPage.downloadError'));
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <CanvasContainer>
        <GalleryContainer>
          <Title>{t('titles.gallery')}</Title>
          <LoadingMessage>{t('galleryPage.loading')}</LoadingMessage>
        </GalleryContainer>
      </CanvasContainer>
    );
  }

  return (
    <CanvasContainer>
      <GalleryContainer>
        <Title>{t('titles.gallery')}</Title>
        
        {images.length === 0 ? (
          <EmptyMessage>
            {t('emptyStates.noImages')}<br />
            {t('emptyStates.noImagesSubtext')}
          </EmptyMessage>
        ) : (
          <GalleryGrid ref={galleryRef}>
            {images.map((image) => (
              <ImageCard key={image.id}>
                <ImagePreview 
                  src={image.thumb?.url || image.display_url || image.url}
                  alt={`Рисунок от ${formatDate(image.timestamp)}`}
                  onClick={() => handleImageClick(image)}
                  onError={(e) => {
                    e.target.alt = t('galleryPage.imageLoadError');
                  }}
                  onLoad={() => {}}
                />
                
                <ImageInfo>
                  <ImageDate>
                    {formatDate(image.timestamp)}
                  </ImageDate>
                  <ImageActions>
                    <ActionButton $primary onClick={() => handleEdit(image)}>
                      {t('galleryPage.editButton')}
                    </ActionButton>
                    <ActionButton onClick={() => handleDownload(image)}>
                      {t('galleryPage.downloadButton')}
                    </ActionButton>
                    <ActionButton onClick={() => handleDelete(image)} style={{background: '#ffd6e0', color: '#393d54', border: '1px solid #ffb6c1'}}>
                      {t('galleryPage.deleteButton')}
                    </ActionButton>
                  </ImageActions>
                </ImageInfo>
              </ImageCard>
            ))}
          </GalleryGrid>
        )}
      </GalleryContainer>

      {/* Модальное окно для просмотра изображения с навигацией */}
      {selectedImage && (
        <Modal onClick={handleCloseModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <CloseButton onClick={handleCloseModal}>×</CloseButton>
            
            {/* Навигационные стрелки */}
            {images.length > 1 && (
              <>
                <NavButton $direction="left" onClick={handlePrevImage}>
                  ←
                </NavButton>
                <NavButton $direction="right" onClick={handleNextImage}>
                  →
                </NavButton>
              </>
            )}
            

            
            <ModalImage 
              src={selectedImage.url || selectedImage.display_url}
              alt="Полноразмерное изображение"
              $loading={imageLoading}
            />
          </ModalContent>
        </Modal>
      )}
      
      {/* Компонент уведомлений */}
      {NotificationComponent}
      
      {/* Модальное окно подтверждения удаления */}
      {confirmState.show && (
        <ConfirmModal
          title={confirmState.title}
          message={confirmState.message}
          confirmText={confirmState.confirmText}
          cancelText={confirmState.cancelText}
          onConfirm={confirmState.onConfirm}
          onCancel={confirmState.onCancel}
        />
      )}
    </CanvasContainer>
  );
}
