//Плеер анимации
import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useFrames } from '../../../contexts/FramesContext';
import { fabric } from 'fabric';
import { useTranslation } from 'react-i18next';

import { saveAs } from 'file-saver';
import { useAuthState } from 'react-firebase-hooks/auth';
import { getAuth } from 'firebase/auth';
import { saveAnimationImgbb, saveAnimationLocal } from '../../../utils/saveAnimationImgbb';
import { useNotification } from '../../../hooks/useNotification.jsx';

const PlayerContainer = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 32px rgba(88, 94, 128, 0.3);
  z-index: 9999;
  padding: 12px;
  width: 500px;
  max-width: 85vw;
  max-height: 85vh;
  overflow-y: auto;
  
  @media (max-width: 768px) {
    width: 95vw;
    max-width: 95vw;
    max-height: 90vh;
    padding: 8px;
  }
  
  @media (max-width: 480px) {
    width: 95vw;
    max-width: 95vw;
    max-height: 80vh;
    padding: 8px;
    border-radius: 8px;
    top: 48%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
`;

const PlayerHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #393d54;
`;

const PlayerCanvas = styled.canvas`
  border: 1px solid #bfc5e0;
  border-radius: 4px;
  display: block;
  margin: 0 auto 15px auto;
  max-width: 100%;
  height: auto;
  transition: opacity 0.5s ease-in-out;
`;

const ControlsContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
`;

const ControlButton = styled.button`
  background: none;
  border: none;
  color: #585e80;
  padding: 0;
  cursor: pointer;
  font-size: 20px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &:hover {
    color: #4a5070;
    transform: scale(1.05);
  }
  
  &:disabled {
    color: #bfc5e0;
    cursor: not-allowed;
    transform: none;
  }
  

`;

const SpeedControl = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  color: #393d54;
  font-weight: 600;
  font-size: 14px;
  
  @media (max-width: 480px) {
    gap: 4px;
    font-size: 12px;
  }
`;

const SpeedSlider = styled.input`
  width: 80px;
  
  @media (max-width: 480px) {
    width: 60px;
  }
`;

const ButtonsContainer = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 12px;
  
  @media (max-width: 480px) {
    gap: 6px;
    margin-top: 8px;
  }
`;

const ActionButton = styled.button`
  background: ${props => {
    if (props.$variant === 'primary') return 'linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%)';
    return '#393d54';
  }};
  color: ${props => props.$variant === 'primary' ? '#393d54' : 'white'};
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
  }
  
  &:disabled {
    background: #bfc5e0;
    color: #666;
    cursor: not-allowed;
    transform: none;
  }
  
  @media (max-width: 480px) {
    padding: 6px 12px;
    font-size: 12px;
  }
`;

export default function SimpleAnimationPlayer({ onClose }) {
  const { t, i18n } = useTranslation();
  const { frames } = useFrames();
  const [user] = useAuthState(getAuth());

  const { showSuccess, showError, showInfo, NotificationComponent } = useNotification();
  
  
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const animationRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [speed, setSpeed] = useState(500);
  const [isLooping, setIsLooping] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const audioRef = useRef(null);

  // Обработчик выбора аудио файла
  const handleAudioUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file);
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
    }
  };

  // Конвертируем аудио файл в base64 для сохранения
  const processAudioFile = async (audioFile) => {
    if (typeof audioFile === 'string') {
      // Если это уже URL, возвращаем как есть
      return {
        url: audioFile,
        name: audioFile.split('/').pop()
      };
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          url: reader.result, // base64 data URL
          name: audioFile.name,
          type: audioFile.type,
          size: audioFile.size
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(audioFile);
    });
  };

  // Инициализация канваса
  useEffect(() => {
    if (!canvasRef.current || frames.length === 0) return;

    const canvas = canvasRef.current;
    
    // Получаем размеры из первого кадра или используем стандартные
    const firstFrame = frames[0];
    let originalWidth = 600; // размер по умолчанию
    let originalHeight = 400;
    
    // Пытаемся получить реальные размеры из данных кадра
    if (firstFrame && firstFrame.canvasData) {
      if (firstFrame.canvasData.width && firstFrame.canvasData.height) {
        originalWidth = firstFrame.canvasData.width;
        originalHeight = firstFrame.canvasData.height;
      } else if (firstFrame.canvasData.objects && firstFrame.canvasData.objects.length > 0) {
        // Если нет размеров, берем из objects или используем стандартные размеры холста
        originalWidth = 600;
        originalHeight = 400;
      }
    }
    
    // Адаптивные размеры для плеера
    const isMobile = window.innerWidth <= 480;
    const maxWidth = isMobile ? 250 : 300;
    const maxHeight = isMobile ? 180 : 220;
    const aspectRatio = originalWidth / originalHeight;
    
    let canvasWidth, canvasHeight;
    if (aspectRatio > maxWidth / maxHeight) {
  
      canvasWidth = maxWidth;
      canvasHeight = maxWidth / aspectRatio;
    } else {
    
      canvasHeight = maxHeight;
      canvasWidth = maxHeight * aspectRatio;
    }
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    const fabricCanvas = new fabric.Canvas(canvas, {
      backgroundColor: '#fff',
      selection: false,
      interactive: false,
      allowTouchScrolling: false,
      moveCursor: 'default',
      hoverCursor: 'default',
      enableRetinaScaling: false
    });
    
    fabricCanvasRef.current = fabricCanvas;
    
    // Загружаем первый кадр
    if (frames.length > 0) {
      loadFrame(0);
    }

    return () => {
      if (fabricCanvas) {
        fabricCanvas.dispose();
      }
    };
  }, [frames]);

  // Загрузка кадра
  const loadFrame = (frameIndex) => {
    if (!fabricCanvasRef.current || !frames[frameIndex]) return;
    
    const frame = frames[frameIndex];
    const canvas = fabricCanvasRef.current;
    const htmlCanvas = canvasRef.current;
    
    // Плавное исчезновение
    if (htmlCanvas) {
      htmlCanvas.style.opacity = '0.1';
    }
    
    canvas.clear();
    
    if (frame.canvasData && (frame.canvasData.objects || frame.canvasData.backgroundImage)) {
      // Получаем оригинальные размеры
      const originalWidth = frame.canvasData.width || 600;
      const originalHeight = frame.canvasData.height || 400;
      
      // Получаем текущие размеры канваса
      const currentWidth = canvas.getWidth();
      const currentHeight = canvas.getHeight();
      
      // Вычисляем коэффициент масштабирования
      const scaleX = currentWidth / originalWidth;
      const scaleY = currentHeight / originalHeight;
      const scale = Math.min(scaleX, scaleY);
      
      canvas.loadFromJSON(frame.canvasData, () => {
        const allObjects = canvas.getObjects();
        if (allObjects.length === 0) return;
        
        // Простое пропорциональное масштабирование без смещения
        const scaleX = currentWidth / originalWidth;
        const scaleY = currentHeight / originalHeight;
        const scale = Math.min(scaleX, scaleY);
        
        // Масштабируем все объекты сохраняя их относительные позиции
        allObjects.forEach(obj => {
          obj.scaleX = (obj.scaleX || 1) * scale;
          obj.scaleY = (obj.scaleY || 1) * scale;
          obj.left = (obj.left || 0) * scale;
          obj.top = (obj.top || 0) * scale;
          obj.selectable = false;
          obj.evented = false;
          obj.moveCursor = 'default';
          obj.hoverCursor = 'default';
          obj.setCoords();
        });
        canvas.renderAll();
        
        // Плавное появление после рендера
        setTimeout(() => {
          if (htmlCanvas) {
            htmlCanvas.style.opacity = '1';
          }
        }, 100);
      });
    } else {
      // Если нет данных, просто возвращаем прозрачность
      setTimeout(() => {
        if (htmlCanvas) {
          htmlCanvas.style.opacity = '1';
        }
      }, 100);
    }
  };

  // Воспроизведение
  const handlePlay = () => {
    if (isPlaying) return;
    
    setIsPlaying(true);
    
    // Запускаем звук один раз для всей анимации
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
    
    const playNextFrame = () => {
      setCurrentFrame(prev => {
        const nextFrame = (prev + 1) % frames.length;
        if (nextFrame === 0 && !isLooping) {
          setIsPlaying(false);
          return prev;
        }
        loadFrame(nextFrame);
        return nextFrame;
      });
    };
    
    animationRef.current = setInterval(playNextFrame, speed);
  };

  // Пауза
  const handlePause = () => {
    setIsPlaying(false);
    if (animationRef.current) {
      clearInterval(animationRef.current);
    }
    // Ставим звук на паузу
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  // Стоп
  const handleStop = () => {
    setIsPlaying(false);
    if (animationRef.current) {
      clearInterval(animationRef.current);
    }
    // Останавливаем звук
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setCurrentFrame(0);
    loadFrame(0);
  };

  // Экспорт в видео
  const handleExportVideo = async () => {
    if (frames.length === 0) {
      alert('Нет кадров для экспорта');
      return;
    }

    setIsExporting(true);
    
    
    try {
      // Получаем размеры из первого кадра
      const firstFrame = frames[0];
      const originalWidth = firstFrame?.canvasData?.width || 600;
      const originalHeight = firstFrame?.canvasData?.height || 400;

      // Создаем canvas для записи
      const recordCanvas = document.createElement('canvas');
      recordCanvas.width = originalWidth;
      recordCanvas.height = originalHeight;

      // Временно добавляем canvas в DOM для корректной записи
      recordCanvas.style.position = 'absolute';
      recordCanvas.style.top = '-9999px';
      recordCanvas.style.left = '-9999px';
      document.body.appendChild(recordCanvas);

      const fabricCanvas = new fabric.StaticCanvas(recordCanvas, {
        backgroundColor: '#fff',
        renderOnAddRemove: false,
        skipTargetFind: true
      });

      // Настройка MediaRecorder
      const stream = recordCanvas.captureStream(30); // 30 FPS
      
      // Добавляем аудио если есть
      if (audioRef.current && audioRef.current.src) {
        try {
          const audio = audioRef.current;
          const audioStream = audio.captureStream();
          audioStream.getAudioTracks().forEach(track => {
            stream.addTrack(track);
          });
        } catch (error) {
          // Игнорируем ошибки добавления аудио
        }
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const now = new Date();
        const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const fileName = `canvas-animation-${timestamp}.webm`;
        
        saveAs(blob, fileName);
        
        // Убираем canvas из DOM
        if (recordCanvas.parentNode) {
          recordCanvas.parentNode.removeChild(recordCanvas);
        }
        fabricCanvas.dispose();
        
        setIsExporting(false);
  
      };

      mediaRecorder.onerror = (error) => {
        console.error('Ошибка записи видео:', error);
        setIsExporting(false);
        alert('Ошибка создания видео: ' + error.message);
      };

      // Запускаем запись
      mediaRecorder.start();

      // Запускаем аудио если есть
      if (audioRef.current && audioRef.current.src) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }

      // Проигрываем анимацию
      let currentFrameIndex = 0;
      
      const playFrame = () => {
        if (currentFrameIndex >= frames.length) {
          // Анимация закончена, останавливаем запись
          setTimeout(() => {
            if (audioRef.current) {
              audioRef.current.pause();
            }
            mediaRecorder.stop();
          }, 500); // Даем время на завершение
          return;
        }

        const frame = frames[currentFrameIndex];
        if (!frame.canvasData) {
          currentFrameIndex++;
          setTimeout(playFrame, speed);
          return;
        }

        fabricCanvas.clear();
        fabricCanvas.loadFromJSON(frame.canvasData, () => {
          // Ждем полной загрузки всех объектов
          setTimeout(() => {
            fabricCanvas.renderAll();
            currentFrameIndex++;
            // Даем время на рендер перед следующим кадром
            setTimeout(playFrame, Math.max(speed, 200));
          }, 100);
        });
      };

      // Начинаем воспроизведение
      setTimeout(playFrame, 100);
      
    } catch (error) {
      alert('Ошибка создания видео: ' + error.message);
      setIsExporting(false);
      // Очищаем ресурсы при ошибке
      if (fabricCanvas) {
        fabricCanvas.dispose();
      }
    }
  };

  // Сохранение анимации
  const handleSaveAnimation = async () => {
    if (!user) {
      showError(t('animationPage.loginRequired'), t('auth.authError'));
      return;
    }
    
    if (frames.length === 0) {
      showError(t('animationPage.noFramesError'), t('animationPage.saveError'));
      return;
    }

    // Проверяем качество кадров перед сохранением
    const validFrames = frames.filter(frame => {
      if (!frame.canvasData && !frame.imageData) {
        console.warn('Кадр без данных:', frame);
        return false;
      }
      return true;
    });

    if (validFrames.length === 0) {
      showError('Нет валидных кадров для сохранения. Убедитесь, что все кадры содержат данные.', 'Ошибка сохранения');
      return;
    }

    if (validFrames.length !== frames.length) {
      console.warn(`Найдено ${frames.length - validFrames.length} кадров без данных из ${frames.length} общих`);
    }

    setIsSaving(true);
    
    try {
      const title = `${Date.now()}`;
      console.log(`Начинаем сохранение анимации с ${validFrames.length} кадрами...`);

      let result;
      
      try {
        // Пробуем сохранить через imgbb
        result = await saveAnimationImgbb(validFrames, title, speed, audioFile, user.uid, isLooping);
      } catch (error) {
        // Если ошибка лимита, сохраняем локально
        if (error.message.includes('Rate limit')) {
          console.log('Лимит imgbb достигнут, переключаемся на локальное сохранение');
          result = await saveAnimationLocal(validFrames, title, speed, audioFile, user.uid, isLooping);
        } else {
          throw error; // Пробрасываем другие ошибки
        }
      }
      
      // Показываем сообщение об успешном сохранении
      if (audioFile) {
        showInfo(
          'Анимация сохранена, но аудио работает только в текущей сессии. Чтобы сохранить звук, скачайте видео.',
          'Важно'
        );
      } else {
        showSuccess(
          t('animationPage.saveSuccessMessage'), 
          t('animationPage.saveSuccess')
        );
      }
      
    } catch (error) {
      console.error('Ошибка сохранения анимации:', error);
      showError(error.message, t('animationPage.saveError'));
    } finally {
      setIsSaving(false);
    }
  };



  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, []);

  if (frames.length === 0) {
    return null;
  }

  return (
    <PlayerContainer>
      <PlayerHeader>
        <h3>Предпросмотр анимации</h3>
        <CloseButton onClick={onClose}>×</CloseButton>
      </PlayerHeader>
      
      <PlayerCanvas ref={canvasRef} />
      
      {/* Скрытый аудио элемент */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          loop={isLooping}
          style={{display: 'none'}}
        />
      )}
      
      <ControlsContainer>
        <ControlButton onClick={handlePlay} disabled={isPlaying}>
          ▶
        </ControlButton>
        <ControlButton onClick={handlePause} disabled={!isPlaying}>
          ⏸
        </ControlButton>
        <ControlButton onClick={handleStop}>
          ⏹
        </ControlButton>
        
        <SpeedControl>
          <span>{t('animationPage.speed')}:</span>
          <SpeedSlider
            type="range"
            min="100"
            max="2000"
            step="100"
            value={speed}
            onChange={(e) => setSpeed(parseInt(e.target.value))}
          />
          <span>{speed}{i18n.language === 'ru' ? 'мс' : 'ms'}</span>
        </SpeedControl>
        
        <label title={i18n.language === 'ru' ? "Повторять анимацию бесконечно" : "Repeat animation infinitely"}>
          <input
            type="checkbox"
            checked={isLooping}
            onChange={(e) => setIsLooping(e.target.checked)}
          />
          {i18n.language === 'ru' ? 'Зациклить (повторять)' : 'Loop (repeat)'}
        </label>
      </ControlsContainer>
      
      {/* Загрузка аудио */}
      <div style={{textAlign: 'center', marginBottom: '15px'}}>
        <label style={{
          display: 'inline-block',
          padding: '8px 16px',
          background: '#585e80',
          color: 'white',
          borderRadius: '6px',
          cursor: 'pointer',
          marginBottom: '10px'
        }}>
          {i18n.language === 'ru' ? '🎵 Добавить звук' : '🎵 Add sound'}
          <input
            type="file"
            accept="audio/*"
            onChange={handleAudioUpload}
            style={{display: 'none'}}
          />
        </label>
        {audioFile && (
          <div style={{fontSize: '12px', color: '#666'}}>
            Файл: {audioFile.name}
          </div>
        )}
      </div>
      
      <div style={{textAlign: 'center', marginBottom: '15px', color: '#393d54'}}>
        {t('animationPage.frame')}: {currentFrame + 1} {t('animationPage.of')} {frames.length}
      </div>
      
      <ButtonsContainer>
        <ActionButton 
          $variant="primary"
          onClick={handleSaveAnimation}
          disabled={isSaving}
        >
          {isSaving ? t('animationPage.saving') : t('animationPage.saveButton')}
        </ActionButton>
        <ActionButton 
          onClick={handleExportVideo}
          disabled={isExporting}
        >
          {isExporting 
            ? (i18n.language === 'ru' ? 'Создание видео...' : 'Creating video...') 
            : (i18n.language === 'ru' ? 'Скачать видео' : 'Download video')
          }
        </ActionButton>

      </ButtonsContainer>
      
      {/* Уведомления */}
      {NotificationComponent}
    </PlayerContainer>
  );
}

