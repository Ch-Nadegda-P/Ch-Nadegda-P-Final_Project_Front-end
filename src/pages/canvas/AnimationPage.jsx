//Галерея анимаций
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { CanvasContainer } from "./CanvasSharedStyles";
import { useAuthState } from "react-firebase-hooks/auth";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, query, where, orderBy, getDocs, doc, deleteDoc } from "firebase/firestore";
import { useTranslation } from "react-i18next";
import { useNotification } from "../../hooks/useNotification.jsx";
import ConfirmModal from "../../components/common/ConfirmModal";
import { useNavigate } from "react-router-dom";

import { saveAs } from 'file-saver';
import AnimationPreviewPlayer from '../../components/canvas/frames/AnimationPreviewPlayer.jsx';


const AnimationContainer = styled.div`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
`;

const AnimationGrid = styled.div`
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

const AnimationCard = styled.div`
  background: white;
  border-radius: 8px;
  border: 1px solid #bfc5e0;
  box-shadow: 0 2px 8px rgba(191, 197, 224, 0.3);
  overflow: hidden;
  transition: all 0.3s;
  position: relative;
  min-width: 300px;
  flex-shrink: 0;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(191, 197, 224, 0.5);
  }
  
  @media (max-width: 800px) {
    min-width: auto;
    flex-shrink: initial;
  }
`;

const AnimationPreview = styled.div`
  width: 100%;
  height: 200px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  
  &:hover .play-button {
    transform: scale(1.1);
  }
`;

const PlayButton = styled.div`
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #9cb0d6 0%, #ffd6e0 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #393d54;
  font-size: 24px;
  transition: all 0.2s;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 214, 224, 0.4);
  
  @media (max-width: 500px) {
    width: 50px;
    height: 50px;
    font-size: 20px;
  }
`;

const AnimationInfo = styled.div`
  padding: 16px;
`;


const AnimationStats = styled.div`
  font-size: 12px;
  color: #888;
  margin-bottom: 12px;
`;

const AnimationActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s;
  
  ${props => props.$primary ? `
    background: linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%);
    color: #393d54;
    box-shadow: 0 2px 6px rgba(255, 214, 224, 0.3);
    &:hover { 
      transform: translateY(-1px);
      box-shadow: 0 4px 10px rgba(255, 214, 224, 0.4);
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
    padding: 8px 10px;
    font-size: 11px;
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 16px;
`;

const EmptyMessage = styled.div`
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 16px;
`;

const Title = styled.h1`
  margin: 0 0 20px 0;
  color: #333;
  font-size: 28px;
  text-align: center;
`;

// Модальное окно для просмотра анимации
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

const CloseButton = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  cursor: pointer;
  font-size: 18px;
  z-index: 1001;
  
  &:hover {
    background: rgba(0, 0, 0, 0.7);
  }
`;

const ModalActions = styled.div`
  padding: 16px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`;

export default function AnimationPage() {
  const { t } = useTranslation();
  const [user] = useAuthState(getAuth());
  const db = getFirestore();
  const navigate = useNavigate();
  const { showSuccess, showError, showInfo, NotificationComponent } = useNotification();
  const [animations, setAnimations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnimation, setSelectedAnimation] = useState(null);
  const [confirmState, setConfirmState] = useState({ show: false });

  // Загрузка анимаций пользователя
  useEffect(() => {
    const loadAnimations = () => {
      if (!user) {
        setAnimations([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Загружаем анимации только для текущего пользователя
        const userAnimationsKey = `myAnimations_${user.uid}`;
        const savedAnimations = JSON.parse(localStorage.getItem(userAnimationsKey) || "[]");
        // Сортируем по дате создания (новые сначала)
        savedAnimations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setAnimations(savedAnimations);
      } catch (error) {
        setAnimations([]);
      } finally {
        setLoading(false);
      }
    };

    loadAnimations();
  }, [user]);

  const handleAnimationClick = (animation) => {
    setSelectedAnimation(animation);
  };

  const handleCloseModal = () => {
    setSelectedAnimation(null);
  };

  const handleEdit = (animation) => {

    
    // Переходим на страницу рисования с данными анимации для редактирования
    navigate('/draw', { 
      state: { 
        editAnimation: {
          id: animation.id,
          frames: animation.frames,
          preview: animation.preview,
          timestamp: animation.timestamp,
          speed: animation.speed,
          audio: animation.audio,
          isEditing: true
        }
      } 
    });
  };

  // Загрузка кадров анимации
  const loadAnimationFrames = async (animation) => {
    // Если кадры уже есть (старый формат)
    if (animation.frames && animation.frames.length > 0) {
      return animation.frames;
    }
    
    // Новый формат - загружаем кадры отдельно
    
    
    const framesQuery = query(
      collection(db, 'animationFrames'),
      where('animationId', '==', animation.id),
      orderBy('frameIndex', 'asc')
    );
    
    const framesSnapshot = await getDocs(framesQuery);
    
    const frames = framesSnapshot.docs.map(doc => {
      const frameData = doc.data();
      return {
        id: frameData.id,
        canvasData: frameData.canvasData,
        timestamp: frameData.timestamp
      };
    });
    

    return frames;
  };

  const handleDownload = async (animation) => {

    
    try {
      // Загружаем кадры
      const frames = await loadAnimationFrames(animation);
      
      if (!frames || frames.length === 0) {
        showError('Анимация не содержит кадров', 'Ошибка скачивания');
        return;
      }
      
      // Создаем временный объект анимации с загруженными кадрами
      const animationWithFrames = { ...animation, frames: frames };

      showInfo('Создание видео...', 'Скачивание');
      
      // Создаем видео правильно с MediaRecorder
      await createVideoWithMediaRecorder(animationWithFrames);
      
      showSuccess('Видео скачано!', 'Готово');
      
    } catch (error) {
      console.error('Ошибка скачивания:', error);
      showError(`Ошибка скачивания: ${error.message}`, 'Ошибка');
    }
  };

  // Создание и скачивание видео из анимации
  const createVideoFromAnimation = async (animation) => {
    return new Promise((resolve, reject) => {
      try {
        // Получаем размеры из первого кадра
        const firstFrameData = typeof animation.frames[0].canvasData === 'string' 
          ? JSON.parse(animation.frames[0].canvasData)
          : animation.frames[0].canvasData;
        
        const originalWidth = firstFrameData?.width || 600;
        const originalHeight = firstFrameData?.height || 400;

        // Создаем canvas для записи
        const recordCanvas = document.createElement('canvas');
        recordCanvas.width = originalWidth;
        recordCanvas.height = originalHeight;
        
        // Временно добавляем canvas в DOM для корректной записи
        recordCanvas.style.position = 'absolute';
        recordCanvas.style.top = '-9999px';
        recordCanvas.style.left = '-9999px';
        document.body.appendChild(recordCanvas);
        
        const fabricCanvas = new window.fabric.StaticCanvas(recordCanvas, {
          backgroundColor: '#fff',
          renderOnAddRemove: false,
          skipTargetFind: true
        });

        // Настройка MediaRecorder
        const stream = recordCanvas.captureStream(30); // 30 FPS
        
        // Добавляем аудио если есть
        if (animation.audio && animation.audio.url) {
          try {
            const audio = new Audio(animation.audio.url);
            const audioStream = audio.captureStream();
            audioStream.getAudioTracks().forEach(track => {
              stream.addTrack(track);
            });
          } catch (error) {
            // Игнорируем ошибки добавления аудио
          }
        }

        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'video/webm;codecs=vp9' // или 'video/mp4' 
        });

        const chunks = [];
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const fileName = `animation-${animation.id}-${Date.now()}.webm`;
          await saveFileWithDialog(blob, fileName, 'Видео файл');
          
          // Убираем canvas из DOM
          if (recordCanvas.parentNode) {
            recordCanvas.parentNode.removeChild(recordCanvas);
          }
          fabricCanvas.dispose();
          
          resolve();
        };

        mediaRecorder.onerror = (error) => {
          reject(error);
        };

        // Запускаем запись
        mediaRecorder.start();

        // Проигрываем анимацию
        let currentFrameIndex = 0;
        const frameDelay = animation.speed || 500;
        
        const playFrame = () => {
          if (currentFrameIndex >= animation.frames.length) {
            // Анимация закончена, останавливаем запись
            setTimeout(() => {
              mediaRecorder.stop();
            }, 100);
            return;
          }

          const frame = animation.frames[currentFrameIndex];
          let canvasData = frame.canvasData;
          
          if (typeof canvasData === 'string') {
            canvasData = JSON.parse(canvasData);
          }

          fabricCanvas.clear();
          fabricCanvas.loadFromJSON(canvasData, () => {
            // Ждем полной загрузки всех объектов
            setTimeout(() => {
              fabricCanvas.renderAll();
              currentFrameIndex++;
              // Даем время на рендер перед следующим кадром
              setTimeout(playFrame, Math.max(frameDelay, 200));
            }, 100);
          });
        };

        // Начинаем воспроизведение
        setTimeout(playFrame, 100);

      } catch (error) {
        reject(error);
      }
    });
  };

  // Скачивание аудио файла
  const downloadAudioFile = async (audioUrl, animationId) => {
    try {
      const response = await fetch(audioUrl);
      if (!response.ok) {
        throw new Error('Не удалось загрузить аудио файл');
      }
      
      const blob = await response.blob();
      const fileName = `animation-${animationId}-audio.mp3`;
      await saveFileWithDialog(blob, fileName, 'Аудио файл');
      
      
      
    } catch (error) {
      showError(`Ошибка скачивания аудио: ${error.message}`, 'Ошибка');
    }
  };

  const handleDelete = (animation) => {
    setConfirmState({
      show: true,
      title: t('animationPage.deleteModal.title'),
      message: t('animationPage.deleteModal.message'),
      confirmText: t('animationPage.deleteModal.confirmButton'),
      cancelText: t('animationPage.deleteModal.cancelButton'),
      onConfirm: async () => {
        try {
          // Удаляем из localStorage для текущего пользователя
          const userAnimationsKey = `myAnimations_${user.uid}`;
          const savedAnimations = JSON.parse(localStorage.getItem(userAnimationsKey) || "[]");
          const updatedAnimations = savedAnimations.filter(anim => anim.id !== animation.id);
          localStorage.setItem(userAnimationsKey, JSON.stringify(updatedAnimations));
          
          // Удаляем из локального состояния
          setAnimations(updatedAnimations);
          
          // Если это анимация была открыта в модальном окне, закрываем его
          if (selectedAnimation && selectedAnimation.id === animation.id) {
            setSelectedAnimation(null);
          }
          
          showSuccess(t('animationPage.deleteSuccessMessage'), t('animationPage.deleteSuccess'));
        } catch (error) {
          showError(`${t('animationPage.deleteError')}: ${error.message}`, t('animationPage.deleteError'));
        }
        setConfirmState({ show: false });
      },
      onCancel: () => setConfirmState({ show: false })
    });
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

  const getAnimationStats = (animation) => {
    const frameCount = animation.frames ? animation.frames.length : 0;
    const hasAudio = animation.audio ? 'со звуком' : 'без звука';
    return `${frameCount} кадров, ${hasAudio}`;
  };

  // Функция для сохранения файла с диалогом выбора пути
  const saveFileWithDialog = async (blob, fileName, description) => {
    try {
      // Проверяем поддержку File System Access API
      if ('showSaveFilePicker' in window) {
        const fileExtension = fileName.split('.').pop();
        const mimeType = 'audio/mpeg';
        
        const fileHandle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [{
            description: description,
            accept: {
              [mimeType]: [`.${fileExtension}`]
            }
          }]
        });
        
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        

      } else {
        // Fallback для браузеров без поддержки File System Access API
        saveAs(blob, fileName);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        // Fallback на обычное скачивание
        saveAs(blob, fileName);
      }
    }
  };

  if (loading) {
    return (
      <CanvasContainer>
        <AnimationContainer>
          <Title>{t('titles.animations')}</Title>
          <LoadingMessage>{t('animationPage.loading')}</LoadingMessage>
        </AnimationContainer>
      </CanvasContainer>
    );
  }

  // Создание видео с MediaRecorder (правильный способ)
  const createVideoWithMediaRecorder = async (animation) => {
    return new Promise(async (resolve, reject) => {
      try {
    
        
        if (!animation.frames || animation.frames.length === 0) {
          throw new Error('Нет кадров для создания видео');
        }

        // Размеры из первого кадра
        const firstFrameData = typeof animation.frames[0].canvasData === 'string' 
          ? JSON.parse(animation.frames[0].canvasData)
          : animation.frames[0].canvasData;
        
        const width = firstFrameData?.width || 600;
        const height = firstFrameData?.height || 400;

        // Создаем видимый canvas для записи
        const recordCanvas = document.createElement('canvas');
        recordCanvas.width = width;
        recordCanvas.height = height;
        recordCanvas.style.position = 'fixed';
        recordCanvas.style.top = '0px';
        recordCanvas.style.left = '0px';
        recordCanvas.style.zIndex = '9999';
        recordCanvas.style.border = '2px solid red';
        document.body.appendChild(recordCanvas);

        const fabricCanvas = new window.fabric.StaticCanvas(recordCanvas, {
          backgroundColor: '#ffffff'
        });

        // Настройка MediaRecorder
        const stream = recordCanvas.captureStream(30);
        let mediaRecorder;
        
        try {
          mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9,opus'
          });
        } catch(e) {
          mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm'
          });
        }

        const chunks = [];
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const fileName = `animation-${animation.id}-${Date.now()}.webm`;
          
          // Используем простой saveAs вместо saveFileWithDialog
          saveAs(blob, fileName);
          
          // Убираем canvas
          document.body.removeChild(recordCanvas);
          fabricCanvas.dispose();
          

          resolve();
        };

        mediaRecorder.onerror = (error) => {
          // Убираем canvas при ошибке
          if (document.body.contains(recordCanvas)) {
            document.body.removeChild(recordCanvas);
          }
          fabricCanvas.dispose();
          
          reject(error);
        };

        // Начинаем запись
        mediaRecorder.start();

        // Определяем длительность видео
        let videoDuration;
        if (animation.audio && animation.audio.url) {
          // Если есть аудио, используем его длительность
          try {
            const audio = new Audio(animation.audio.url);
            await new Promise((resolve, reject) => {
              audio.addEventListener('loadedmetadata', () => {
                videoDuration = audio.duration * 1000; // в миллисекундах
                resolve();
              });
              audio.addEventListener('error', reject);
              audio.load();
            });
          } catch (error) {
            console.warn('Не удалось загрузить аудио, используем длительность по кадрам');
            videoDuration = (animation.frames.length * (animation.speed || 500));
          }
        } else {
          // Если нет аудио, используем длительность по кадрам
          videoDuration = (animation.frames.length * (animation.speed || 500));
        }

        // Вычисляем время показа каждого кадра
        const frameDuration = videoDuration / animation.frames.length;
        
        // Запускаем аудио если есть
        let audioElement = null;
        if (animation.audio && animation.audio.url) {
          try {
            audioElement = new Audio(animation.audio.url);
            audioElement.currentTime = 0;
            audioElement.play().catch(() => {});
          } catch (error) {
            console.warn('Не удалось воспроизвести аудио');
          }
        }

        // Проигрываем кадры с синхронизацией по времени
        const startTime = Date.now();
        let currentFrameIndex = 0;

        const playNextFrame = async () => {
          const elapsedTime = Date.now() - startTime;
          
          if (elapsedTime >= videoDuration || currentFrameIndex >= animation.frames.length) {
            // Видео закончилось
            if (audioElement) {
              audioElement.pause();
            }
            setTimeout(() => {
              mediaRecorder.stop();
            }, 100);
            return;
          }

          const frame = animation.frames[currentFrameIndex];
          let canvasData = frame.canvasData;
          
          if (typeof canvasData === 'string') {
            canvasData = JSON.parse(canvasData);
          }

          // Очищаем и загружаем кадр
          fabricCanvas.clear();
          
          await new Promise((frameResolve) => {
            fabricCanvas.loadFromJSON(canvasData, () => {
              fabricCanvas.renderAll();
              setTimeout(frameResolve, 50);
            });
          });

          currentFrameIndex++;
          
          // Вычисляем время до следующего кадра
          const nextFrameTime = (currentFrameIndex * frameDuration) - elapsedTime;
          setTimeout(playNextFrame, Math.max(nextFrameTime, 50));
        };

        // Начинаем воспроизведение
        setTimeout(playNextFrame, 100);

      } catch (error) {
        reject(error);
      }
    });
  };

  // Старый метод PNG кадров
  const createImagesFromFrames = async (animation) => {
    try {
  
      
      if (!animation.frames || animation.frames.length === 0) {
        throw new Error('Нет кадров для создания изображений');
      }
      
      for (let i = 0; i < animation.frames.length; i++) {
        const frame = animation.frames[i];

        
        let canvasData = frame.canvasData;
        if (typeof canvasData === 'string') {
          canvasData = JSON.parse(canvasData);
        }
        
        // Создаем canvas
        const canvas = document.createElement('canvas');
        canvas.width = canvasData.width || 600;
        canvas.height = canvasData.height || 400;
        
        // Создаем fabric canvas
        const fabricCanvas = new window.fabric.StaticCanvas(canvas);
        
        await new Promise((resolve) => {
          fabricCanvas.loadFromJSON(canvasData, () => {
            fabricCanvas.renderAll();
            
            // Скачиваем как PNG
            canvas.toBlob((blob) => {
              const fileName = `animation-${animation.id}-frame-${i + 1}.png`;
              saveAs(blob, fileName);
              fabricCanvas.dispose();
              resolve();
            });
          });
        });
        
        // Небольшая задержка между скачиваниями
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      

      
    } catch (error) {
      throw error;
    }
  };



  return (
    <CanvasContainer>
      <AnimationContainer>
        <Title>{t('titles.animations')}</Title>
        
        {animations.length === 0 ? (
          <EmptyMessage>
            {t('emptyStates.noAnimations')}<br />
            {t('emptyStates.noAnimationsSubtext')}
          </EmptyMessage>
        ) : (
          <AnimationGrid>
            {animations.map((animation) => (
              <AnimationCard key={animation.id}>
                <AnimationPreview onClick={() => handleAnimationClick(animation)}>
                <PlayButton className="play-button">
                ▶
                </PlayButton>
                </AnimationPreview>
                <AnimationInfo>
                <AnimationStats>
                  {animation.frameCount} кадров • {formatDate(animation.createdAt)}
                </AnimationStats>
                  <AnimationActions>
                    <ActionButton $primary onClick={() => handleEdit(animation)}>
                      {t('animationPage.editButton')}
                    </ActionButton>

                    <ActionButton onClick={() => handleDelete(animation)}>
                      {t('animationPage.deleteButton')}
                    </ActionButton>
                  </AnimationActions>
                </AnimationInfo>
              </AnimationCard>
            ))}
          </AnimationGrid>
        )}
      </AnimationContainer>

      {/* Модальное окно для просмотра анимации */}
      {selectedAnimation && (
        <Modal onClick={handleCloseModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <CloseButton onClick={handleCloseModal}>×</CloseButton>
            <AnimationPreviewPlayer animation={selectedAnimation} />
            <ModalActions>
              <ActionButton $primary onClick={() => handleEdit(selectedAnimation)}>
                Редактировать
              </ActionButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}

      {/* Уведомления */}
      {NotificationComponent}
      
      {/* Модальное окно подтверждения */}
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
