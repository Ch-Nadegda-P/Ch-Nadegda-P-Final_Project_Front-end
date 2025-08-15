
 //Контекст для управления кадрами анимации в CanvasJoy.
 //Этот файл отвечает за:
 //- Хранение массива кадров анимации
 //- Переключение между кадрами
 //- Добавление/удаление кадров
 //- Управление режимом анимации
 //
 //Используется в:
 //- DrawPage.jsx (основная страница рисования)
 //- CanvasArea.jsx (область канваса)
 //- FramesBar.jsx (панель кадров внизу)
 //- AnimationPlayer.jsx (плеер воспроизведения)
 

import React, { createContext, useContext, useState, useCallback } from 'react';

// Создаем контекст для кадров
const FramesContext = createContext();

/**
 * Хук для использования контекста кадров
 * Проверяет что хук используется внутри FramesProvider
 */
export const useFrames = () => {
  const context = useContext(FramesContext);
  if (!context) {
    return {
      frames: [],
      currentFrameIndex: -1,
      isAnimationMode: false,
      animationSettings: {
        speed: 500,
        isLooping: true,
        audioFile: null,
        audioUrl: null,
        audioData: null
      },
      addFrame: () => {},
      updateFrame: () => {},
      removeFrame: () => {},
      switchToFrame: () => {},
      clearFrames: () => {},
      hasDrawing: () => false,
      loadAnimation: () => {},
      updateFrameThumbnail: () => {},
      generateAllThumbnails: () => {},
      updateAnimationSettings: () => {}
    };
  }
  return context;
};

/**
 * Провайдер контекста кадров
 * Оборачивает компоненты и предоставляет им доступ к состоянию кадров
 */
export const FramesProvider = ({ children }) => {
  // Массив всех кадров анимации
  const [frames, setFrames] = useState([]);
  // Индекс текущего активного кадра (-1 = нет активного)
  const [currentFrameIndex, setCurrentFrameIndex] = useState(-1);
  // Режим анимации (true = работаем с анимацией, false = обычное рисование)
  const [isAnimationMode, setIsAnimationMode] = useState(false);
  // Настройки анимации
  const [animationSettings, setAnimationSettings] = useState({
    speed: 500,
    isLooping: true,
    audioFile: null,
    audioUrl: null,
    audioData: null
  });

  /**
   * Добавить новый кадр к анимации
   * @param {Object} canvasData - данные канваса в формате Fabric.js JSON
   * @param {Object} fabricCanvas - ссылка на Fabric.js канвас для создания миниатюры
   * @returns {number} ID созданного кадра
   */
  const addFrame = useCallback((canvasData, fabricCanvas) => {


    // Дополнительная проверка входных данных
    if (!canvasData) {
      return null;
    }

    // Создаем миниатюру кадра для отображения в панели
    let thumbnail = null;
    if (fabricCanvas) {
      try {
        // Создаем миниатюру размером 68x68 пикселей
        thumbnail = fabricCanvas.toDataURL({
          format: 'png',
          quality: 0.8,
          multiplier: 68 / Math.max(fabricCanvas.width, fabricCanvas.height)
        });

      } catch (error) {
        // Игнорируем ошибки создания миниатюры
      }
    }

    // Создаем объект нового кадра
    const newFrame = {
      id: Date.now(),
      canvasData: canvasData,
      thumbnail: thumbnail,
      timestamp: Date.now()
    };
    
    // Добавляем кадр в массив
    setFrames(prev => {
      const updated = [...prev, newFrame];
  
      // Устанавливаем новый кадр как текущий (индекс последнего элемента)
      setCurrentFrameIndex(updated.length - 1);
      return updated;
    });
    // Включаем режим анимации
    setIsAnimationMode(true);
    

    return newFrame.id;
  }, [frames.length]);

  /**
   * Обновить данные существующего кадра
   * @param {number} frameIndex - индекс кадра для обновления
   * @param {Object} canvasData - новые данные канваса
   */
  const updateFrame = useCallback((frameIndex, canvasData) => {

    setFrames(prev => prev.map((frame, index) => 
      index === frameIndex 
        ? { ...frame, canvasData, timestamp: Date.now() }
        : frame
    ));
  }, []);

  /**
   * Удалить кадр из анимации
   * @param {number} frameIndex - индекс кадра для удаления
   */
  const removeFrame = useCallback((frameIndex) => {

    setFrames(prev => prev.filter((_, index) => index !== frameIndex));
    
    // Корректируем текущий индекс
    if (currentFrameIndex >= frameIndex && currentFrameIndex > 0) {
      setCurrentFrameIndex(currentFrameIndex - 1);
    }
    
    // Если кадров не осталось, выключаем режим анимации
    if (frames.length <= 1) {
      setIsAnimationMode(false);
      setCurrentFrameIndex(-1);

    }
  }, [currentFrameIndex, frames.length]);

  /**
   * Переключиться на определенный кадр
   * @param {number} frameIndex - индекс кадра для активации
   */
  const switchToFrame = useCallback((frameIndex) => {
    if (frameIndex >= 0 && frameIndex < frames.length) {
  
      setCurrentFrameIndex(frameIndex);
    }
  }, [frames.length]);

  /**
   * Очистить все кадры и выйти из режима анимации
   */
  const clearFrames = useCallback(() => {

    setFrames([]);
    setCurrentFrameIndex(-1);
    setIsAnimationMode(false);
  }, []);

  /**
   * Проверить есть ли рисунок на канвасе
   * @param {Object} canvasData - данные канваса для проверки
   * @returns {boolean} true если есть объекты для рисования
   */
  const hasDrawing = useCallback((canvasData) => {
    if (!canvasData || !canvasData.objects) return false;
    return canvasData.objects.length > 0;
  }, []);

  /**
   * Загрузить анимацию для редактирования
   * @param {Object} animationData - данные анимации с кадрами
   */
  const loadAnimation = useCallback(async (animationData) => {

    
    if (!animationData) {
      return;
    }

    try {
      let loadedFrames = [];

      // Если кадры есть в animationData
      if (animationData.frames && animationData.frames.length > 0) {
        // Проверяем формат кадров
        const firstFrame = animationData.frames[0];
        
        if (firstFrame.canvasData) {
          // Старый формат с canvasData
          loadedFrames = animationData.frames.map(frame => {
            let canvasData = frame.canvasData;
            
            if (typeof canvasData === 'string') {
              canvasData = JSON.parse(canvasData);
            }
            
            return {
              id: frame.id || Date.now() + Math.random(),
              canvasData: canvasData,
              thumbnail: null,
              timestamp: frame.timestamp || Date.now()
            };
          });
        } else if (firstFrame.display_url || firstFrame.url) {
          // Новый формат с URL изображений - преобразуем в canvasData

          
          const { fabric } = await import('fabric');
          
          loadedFrames = await Promise.all(animationData.frames.map(async (frame, index) => {
            const imageUrl = frame.display_url || frame.url;
            
            try {
              // Загружаем изображение и создаем canvasData
              const img = await new Promise((resolve, reject) => {
                fabric.Image.fromURL(imageUrl, (fabricImg) => {
                  if (!fabricImg) {
                    reject(new Error('Не удалось загрузить изображение'));
                    return;
                  }
                  resolve(fabricImg);
                });
              });
              
              // Создаем временный канвас для получения JSON
              const tempCanvas = new fabric.StaticCanvas(null, {
                width: 800,
                height: 600
              });
              
              // Центрируем изображение и применяем стили выделения
              img.set({
              left: 400,
              top: 300,
              originX: 'center',
              originY: 'center',
                borderColor: "#ff2d2d",
                cornerColor: "rgba(0,0,0,0)",
                cornerStrokeColor: "rgba(0,0,0,0)",
                 borderScaleFactor: 1,
                 cornerSize: 6,
                 transparentCorners: true,
                 cornerStyle: "rect",
                 borderDashArray: [0, 0],
                 hasBorders: true,
                 hasControls: true,
                 rotatingPointOffset: 15
               });
               
               tempCanvas.add(img);
              const canvasData = tempCanvas.toJSON();
              tempCanvas.dispose();
              
              return {
                id: frame.id || `frame-${index}-${Date.now()}`,
                canvasData: canvasData,
                thumbnail: imageUrl, // используем URL как thumbnail
                timestamp: frame.timestamp || Date.now()
              };
            } catch (error) {
              // Возвращаем пустой кадр
              return {
                id: frame.id || `frame-${index}-${Date.now()}`,
                canvasData: { objects: [], background: 'white' },
                thumbnail: null,
                timestamp: frame.timestamp || Date.now()
              };
            }
          }));
        }
      } else {
        // Новый формат - загружаем кадры отдельно

        
        const { getFirestore, collection, query, where, orderBy, getDocs } = await import('firebase/firestore');
        const db = getFirestore();
        
        const framesQuery = query(
          collection(db, 'animationFrames'),
          where('animationId', '==', animationData.id),
          orderBy('frameIndex', 'asc')
        );
        
        const framesSnapshot = await getDocs(framesQuery);
        
        loadedFrames = framesSnapshot.docs.map(doc => {
          const frameData = doc.data();
          let canvasData = frameData.canvasData;
          
          if (typeof canvasData === 'string') {
            canvasData = JSON.parse(canvasData);
          }
          
          return {
            id: frameData.id || Date.now() + Math.random(),
            canvasData: canvasData,
            thumbnail: null,
            timestamp: frameData.timestamp || Date.now()
          };
        });
        

      }

      // Устанавливаем загруженные кадры
      setFrames(loadedFrames);
      setCurrentFrameIndex(0);
      setIsAnimationMode(true);
      
      // Восстанавливаем настройки анимации
      if (animationData.speed !== undefined) {
        setAnimationSettings(prev => ({ ...prev, speed: animationData.speed }));
      }
      if (animationData.isLooping !== undefined) {
        setAnimationSettings(prev => ({ ...prev, isLooping: animationData.isLooping }));
      }
      if (animationData.audioData) {
        setAnimationSettings(prev => ({ 
          ...prev, 
          audioData: animationData.audioData,
          audioUrl: null, // Сбрасываем URL, так как используем данные
          audioFile: null
        }));
      }
      

      
    } catch (error) {
      // Игнорируем ошибки загрузки анимации
    }
  }, []);

  /**
   * Обновить настройки анимации
   * @param {Object} settings - объект с настройками
   */
  const updateAnimationSettings = useCallback((settings) => {
    setAnimationSettings(prev => ({ ...prev, ...settings }));
  }, []);

  /**
   * Обновить миниатюру кадра
   * @param {number} frameIndex - индекс кадра
   * @param {Object} fabricCanvas - ссылка на Fabric.js канвас
   */
  const updateFrameThumbnail = useCallback((frameIndex, fabricCanvas) => {
    if (!fabricCanvas || frameIndex < 0 || frameIndex >= frames.length) {
      return;
    }

    try {
      // Создаем миниатюру размером 68x68 пикселей
      const thumbnail = fabricCanvas.toDataURL({
        format: 'png',
        quality: 0.8,
        multiplier: 68 / Math.max(fabricCanvas.width, fabricCanvas.height)
      });

      // Обновляем миниатюру для указанного кадра
      setFrames(prevFrames => 
        prevFrames.map((frame, index) => 
          index === frameIndex 
            ? { ...frame, thumbnail: thumbnail }
            : frame
        )
      );


    } catch (error) {
      // Игнорируем ошибки создания миниатюры
    }
  }, [frames.length]);

  /**
   * Создать миниатюры для всех кадров анимации
   * @param {Object} fabricCanvas - ссылка на Fabric.js канвас
   */
  const generateAllThumbnails = useCallback(async (fabricCanvas) => {
    if (!fabricCanvas || frames.length === 0) {
      return;
    }



    try {
      // Сохраняем текущее состояние канваса
      const originalCanvas = fabricCanvas.toDatalessJSON();
      
      // Создаем миниатюры для каждого кадра
      for (let i = 0; i < frames.length; i++) {
        const frame = frames[i];
        
        if (frame.canvasData && !frame.thumbnail) {
          // Загружаем данные кадра на канвас
          await new Promise((resolve) => {
            fabricCanvas.clear();
            fabricCanvas.loadFromJSON(frame.canvasData, () => {
              fabricCanvas.renderAll();
              
              // Создаем миниатюру
              const thumbnail = fabricCanvas.toDataURL({
                format: 'png',
                quality: 0.8,
                multiplier: 68 / Math.max(fabricCanvas.width, fabricCanvas.height)
              });

              // Обновляем миниатюру
              setFrames(prevFrames => 
                prevFrames.map((f, index) => 
                  index === i ? { ...f, thumbnail: thumbnail } : f
                )
              );

              resolve();
            });
          });
        }
      }

      // Восстанавливаем исходное состояние канваса
      fabricCanvas.loadFromJSON(originalCanvas, () => {
        fabricCanvas.renderAll();
      });


    } catch (error) {
      // Игнорируем ошибки создания миниатюр
    }
  }, [frames]);

  // Объект со всеми значениями и функциями для передачи в контекст
  const value = {
    frames,              // массив всех кадров
    currentFrameIndex,   // индекс текущего активного кадра
    isAnimationMode,     // флаг режима анимации
    animationSettings,   // настройки анимации (speed, isLooping, audio)
    addFrame,           // функция добавления кадра
    updateFrame,        // функция обновления кадра
    removeFrame,        // функция удаления кадра
    switchToFrame,      // функция переключения на кадр
    clearFrames,        // функция очистки всех кадров
    hasDrawing,         // функция проверки наличия рисунка
    loadAnimation,      // функция загрузки анимации для редактирования
    updateFrameThumbnail, // функция обновления миниатюры кадра
    generateAllThumbnails, // функция создания миниатюр для всех кадров
    updateAnimationSettings // функция обновления настроек анимации
  };



  return (
    <FramesContext.Provider value={value}>
      {children}
    </FramesContext.Provider>
  );
};
