//Просмотр анимации
import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

const PlayerContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  max-width: 90vw;
  max-height: 80vh;
`;

const CanvasContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
  background: white;
  border-radius: 8px;
  border: 2px solid #bfc5e0;
  padding: 10px;
`;

const PreviewCanvas = styled.canvas`
  display: block;
  background: white;
  transition: opacity 0.3s ease;
  width: 300px;
  height: 250px;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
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

const InfoText = styled.div`
  color: #666;
  font-size: 12px;
  text-align: center;
`;

export default function AnimationPreviewPlayer({ animation }) {
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const animationRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const frames = animation?.frames || [];

  // Инициализация canvas
  useEffect(() => {
    if (!canvasRef.current || !frames.length) return;

    const canvas = canvasRef.current;
    
    // Устанавливаем фиксированные размеры canvas
    const canvasWidth = 300;
    const canvasHeight = 250;
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    // Определяем оригинальные размеры из первого кадра для правильного масштабирования
    let originalWidth = 600;
    let originalHeight = 400;
    
    if (frames[0].canvasData) {
      const firstFrameData = typeof frames[0].canvasData === 'string'
        ? JSON.parse(frames[0].canvasData)
        : frames[0].canvasData;
      originalWidth = firstFrameData?.width || 600;
      originalHeight = firstFrameData?.height || 400;
    }
    // Для нового формата используем стандартные размеры
    
    // Очищаем предыдущий canvas если есть
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.dispose();
      fabricCanvasRef.current = null;
    }
    
    // Создаем Fabric canvas
    fabricCanvasRef.current = new window.fabric.StaticCanvas(canvas, {
      backgroundColor: '#fff',
      renderOnAddRemove: false,
      skipTargetFind: true
    });

    // Загружаем первый кадр
    setTimeout(() => loadFrame(0), 100); // небольшая задержка для предотвращения мигания

    return () => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, [animation]);

  // Создаем аудио элемент если есть звук
  useEffect(() => {
    if (animation?.audio?.url) {
      try {
        // Проверяем, что URL не является устаревшей blob-ссылкой
        if (animation.audio.url.startsWith('blob:') && !animation.audio.url.includes('://localhost')) {
          return;
        }
        
        audioRef.current = new Audio(animation.audio.url);
        audioRef.current.loop = false; // Не зацикливаем, проиграем один раз
        
        // Обработка ошибок загрузки аудио
        audioRef.current.addEventListener('error', (e) => {
          audioRef.current = null; // Отключаем аудио при ошибке
        });
        
        // Проверяем доступность аудио
        audioRef.current.addEventListener('loadeddata', () => {
  
        });
        
        // Предзагружаем аудио
        audioRef.current.preload = 'auto';
        
      } catch (error) {
        audioRef.current = null;
      }
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [animation?.audio]);

  const loadFrame = (frameIndex) => {
    if (!fabricCanvasRef.current || !frames[frameIndex]) return;

    const frame = frames[frameIndex];
    const canvas = fabricCanvasRef.current;
    const htmlCanvas = canvasRef.current;
    
    // Плавное исчезновение
    if (htmlCanvas) {
      htmlCanvas.style.opacity = '0.5';
    }
    
    canvas.clear();
    
    // Проверяем новый формат (с URL изображений) или старый (с canvasData)
    if (frame.display_url || frame.url) {
      // Новый формат - загружаем изображение по URL
      const imageUrl = frame.display_url || frame.url;
      
      fabric.Image.fromURL(imageUrl, (img) => {
        if (!img) {
          if (htmlCanvas) {
            htmlCanvas.style.opacity = '1';
          }
          return;
        }
        
        // Получаем размеры канваса
        const canvasWidth = canvas.getWidth();
        const canvasHeight = canvas.getHeight();
        
        // Растягиваем изображение на весь canvas без сохранения пропорций
        const scaleX = canvasWidth / img.width;
        const scaleY = canvasHeight / img.height;
        
        img.set({
          left: 0,
          top: 0,
          originX: 'left',
          originY: 'top',
          scaleX: scaleX,
          scaleY: scaleY,
          selectable: false,
          evented: false
        });
        img.setCoords();
        
        canvas.add(img);
        canvas.renderAll();
        
        // Плавное появление
        if (htmlCanvas) {
          setTimeout(() => {
            htmlCanvas.style.opacity = '1';
          }, 50);
        }
      });
      return;
    }
    
    let canvasData = frame.canvasData;
    if (typeof canvasData === 'string') {
      canvasData = JSON.parse(canvasData);
    }

    if (canvasData && (canvasData.objects || canvasData.backgroundImage)) {
      // Получаем оригинальные размеры
      const originalWidth = canvasData.width || 600;
      const originalHeight = canvasData.height || 400;
      
      // Получаем текущие размеры канваса
      const currentWidth = canvas.getWidth();
      const currentHeight = canvas.getHeight();
      
      canvas.loadFromJSON(canvasData, () => {
        const allObjects = canvas.getObjects();
        if (allObjects.length === 0) {
          if (htmlCanvas) {
            htmlCanvas.style.opacity = '1';
          }
          return;
        }
        
        //Растягиваем все объекты на весь canvas без сохранения пропорций
        const scaleX = currentWidth / originalWidth;
        const scaleY = currentHeight / originalHeight;
        
        allObjects.forEach(obj => {
          obj.set({
            left: 0,
            top: 0,
            originX: 'left',
            originY: 'top',
            scaleX: (obj.scaleX || 1) * scaleX,
            scaleY: (obj.scaleY || 1) * scaleY,
            selectable: false,
            evented: false
          });
          obj.setCoords();
        });
        
        canvas.renderAll();
        
        // Плавное появление
        setTimeout(() => {
          if (htmlCanvas) {
            htmlCanvas.style.opacity = '1';
          }
        }, 50);
      });
    } else {
      // Плавное появление для пустого кадра
      setTimeout(() => {
        if (htmlCanvas) {
          htmlCanvas.style.opacity = '1';
        }
      }, 50);
    }
  };

  // Воспроизведение
  const handlePlay = () => {
    if (isPlaying) return;
    
    setIsPlaying(true);
    
    // Запускаем звук (только если аудио элемент готов)
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      
      // Проверяем готовность аудио к воспроизведению
      if (audioRef.current.readyState >= 2) {
        audioRef.current.play().catch(error => {
        // Игнорируем ошибки воспроизведения аудио
        });
      } else {
        // Если аудио еще не готово, попробуем когда оно загрузится
        audioRef.current.addEventListener('canplay', () => {
          if (isPlaying && audioRef.current) {
            audioRef.current.play().catch(error => {
              // Игнорируем ошибки воспроизведения аудио
            });
          }
        }, { once: true });
      }
    }
    
    const playNextFrame = () => {
      setCurrentFrame(prev => {
        const nextFrame = (prev + 1) % frames.length;
        loadFrame(nextFrame);
        return nextFrame;
      });
    };
    
    // Используем скорость анимации (задержка в миллисекундах)
    // animation.speed - это уже задержка между кадрами в миллисекундах
    const frameDelay = animation?.speed || 500;

    animationRef.current = setInterval(playNextFrame, frameDelay);
  };

  // Пауза
  const handlePause = () => {
    setIsPlaying(false);
    if (animationRef.current) {
      clearInterval(animationRef.current);
    }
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
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setCurrentFrame(0);
    loadFrame(0);
  };

  if (!frames.length) {
    return (
      <PlayerContainer>
        <div>Анимация не содержит кадров</div>
      </PlayerContainer>
    );
  }

  return (
    <PlayerContainer>
      <CanvasContainer>
        <PreviewCanvas ref={canvasRef} />
      </CanvasContainer>
      
      <Controls>
        <ControlButton onClick={handlePlay} disabled={isPlaying}>
          ▶
        </ControlButton>
        <ControlButton onClick={handlePause} disabled={!isPlaying}>
          ⏸
        </ControlButton>
        <ControlButton onClick={handleStop}>
          ⏹
        </ControlButton>
      </Controls>
      
      <InfoText>
        Кадр {currentFrame + 1} из {frames.length}
        {animation?.audio && ' • Со звуком'}
      </InfoText>
    </PlayerContainer>
  );
}
