//Основной компонент канваса
import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { fabric } from "fabric";
import { useTranslation } from "react-i18next";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import GridOverlay from "./GridOverlay.jsx";
import BrushSettingsPanel from "../toolSettings/BrushSettingsPanel.jsx";
import ShapeSettingsPanel from "../toolSettings/ShapeSettingsPanel.jsx";
import { useFrames } from "../../../contexts/FramesContext";
import { uploadToImgbb, fabricCanvasToBase64 } from "../../../services/imgbbService";
import { useAuthState } from "react-firebase-hooks/auth";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, setDoc, updateDoc, getDoc } from "firebase/firestore";
import { useNotification } from "../../../hooks/useNotification.jsx";
import ConfirmModal from "../../common/ConfirmModal.jsx";

// --- Стили ---
const OuterWrapper = styled.div`
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  position: relative;
`;
const StyledCanvasWrapper = styled.div`
  width: ${({ $width }) => (typeof $width === "number" ? `${$width}px` : $width)};
  height: ${({ $height }) => (typeof $height === "number" ? `${$height}px` : $height)};
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 32px rgba(88,94,128,0.10);
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  margin: 0 auto;
`;
const ButtonStack = styled.div`
  position: absolute;
  top: 10px;
  right: 12px;
  z-index: 10;
  display: flex;
  flex-direction: column;
`;

const SaveButtonsStack = styled.div`
  position: absolute;
  bottom: 80px; /* Поднимаем выше панели кадров */
  left: 12px; /* Переносим в левую сторону */
  z-index: 200; /* Выше панели кадров */
  display: flex;
  flex-direction: column;
  gap: 8px;
  
  /* Адаптивность */
  @media (max-width: 768px) {
    bottom: 70px;
    left: 10px;
  }
  
  @media (max-width: 480px) {
    bottom: 65px;
    left: 8px;
  }
`;

const ActionButton = styled.button`
  width: 36px;
  height: 36px;
  font-size: 28px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #393d54;
  transition: background 0.15s;
  user-select: none;
  touch-action: manipulation;
`;

const SaveButton = styled.button`
  padding: 8px 16px;
  background: linear-gradient(90deg, #9cb0d6 0%, #ffd6e0 100%);
  color: #393d54;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(255, 214, 224, 0.3);
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(255, 214, 224, 0.4);
  }
  
  &:disabled {
    background: #bfc5e0;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
  
  @media (max-width: 800px) {
    padding: 10px 14px;
    font-size: 13px;
  }
  
  @media (max-width: 425px) {
    padding: 8px 12px;
    font-size: 12px;
  }
`;

const AddFrameButton = styled.button`
  padding: 8px 16px;
  background: #393d54;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(57, 61, 84, 0.3);
  
  &:hover {
    background: #2b2f42;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(57, 61, 84, 0.4);
  }
  
  &:disabled {
    background: #bfc5e0;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
  
  @media (max-width: 800px) {
    padding: 10px 14px;
    font-size: 13px;
  }
  
  @media (max-width: 425px) {
    padding: 8px 12px;
    font-size: 12px;
  }
`;

// --- Утилиты ---
function hexToRgba(hex, alpha = 1) {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.slice(1, 3), 16);
    g = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  }
  return `rgba(${r},${g},${b},${alpha})`;
}
function setObjectSelectionStyle(obj) {
  if (!obj) return;
  if (obj.type === "activeSelection" && obj.getObjects) {
    obj.set({
      borderColor: "#ff2d2d",
      borderScaleFactor: 1,
      cornerColor: "rgba(0,0,0,0)",
      cornerStrokeColor: "rgba(0,0,0,0)",
      cornerSize: 6,
      transparentCorners: true,
      cornerStyle: "rect",
      borderDashArray: [0, 0],
      hasBorders: true,
      hasControls: true,
      rotatingPointOffset: 15,
    });
    obj.setControlsVisibility({
      mt: true, mb: true, ml: true, mr: true,
      bl: true, br: true, tl: true, tr: true,
      mtr: true
    });
    obj.getObjects().forEach(setObjectSelectionStyle);
  } else {
    obj.set({
      borderColor: "#ff2d2d",
      borderScaleFactor: 1,
      cornerColor: "rgba(0,0,0,0)",
      cornerStrokeColor: "rgba(0,0,0,0)",
      cornerSize: 6,
      transparentCorners: true,
      cornerStyle: "rect",
      borderDashArray: [0, 0],
      hasBorders: true,
      hasControls: true,
      rotatingPointOffset: 15,
    });
    obj.setControlsVisibility({
      mt: true, mb: true, ml: true, mr: true,
      bl: true, br: true, tl: true, tr: true,
      mtr: true
    });
  }
}

// --- Главный компонент ---
export default function CanvasArea({
  width = 600,
  height = 400,
  showGrid = false,
  gridStep = 10,
  brushSettings = {
    color: "#000000",
    opacity: 1,
    size: 10,
  },
  spraySettings = {
    color: "#000000",
    opacity: 1,
    size: 20,
  },
  eraserSettings = {
    size: 20,
  },
  shapeSettings = {
    shape: "rect",
    color: "#000000",
    opacity: 1,
  },
  activeTool = null,
  onCanvasReady = null,
  editImage = null,
isNewFile = false,
autoSaveToRestore = null,
}) {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const [isTransforming, setIsTransforming] = useState(false);
  const [selectedObject, setSelectedObject] = useState(null);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [editType, setEditType] = useState(null);
  const [editSettings, setEditSettings] = useState(null);
  const copiedObjectRef = useRef(null);
  const lastTapRef = useRef({ time: 0, target: null });
  
  // Контекст кадров и Firebase
  const { hasDrawing, addFrame, frames, currentFrameIndex, isAnimationMode, switchToFrame, updateFrameThumbnail, generateAllThumbnails } = useFrames();
  const [user] = useAuthState(getAuth());
  const db = getFirestore();
  const [isSaving, setIsSaving] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const autoSaveTimeoutRef = useRef(null);
  const [showOnionSkin, setShowOnionSkin] = useState(false);
  const onionSkinCanvasRef = useRef(null);
  
  // Система уведомлений
  const { showSuccess, showError, showInfo, NotificationComponent } = useNotification();
  
  // Состояние для модального окна подтверждения
  const [confirmState, setConfirmState] = useState({ show: false });

  // --- История для undo ---
  const historyRef = useRef([]);
  const isRestoringRef = useRef(false);

  function saveToHistory() {
    if (isRestoringRef.current) return;
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const json = fabricCanvas.toDatalessJSON();
    historyRef.current.push(json);
    // Ограничим размер истории
    if (historyRef.current.length > 50) {
      historyRef.current = historyRef.current.slice(-50);
    }
    
    // Проверяем есть ли контент на канвасе
    checkCanvasContent();
    
    // Очищаем флаг сохранения при любых изменениях
    if (user && fabricCanvas.getObjects().length > 0) {
      localStorage.removeItem(`canvas_saved_${user.uid}`);

    }
    
    // Планируем автосохранение если есть контент
    if (fabricCanvas.getObjects().length > 0) {

      scheduleAutoSave();
      // Скрываем onion skin при начале рисования
      if (showOnionSkin && fabricCanvas.getObjects().length === 1) {
        setShowOnionSkin(false);
      }
    }
  }
  
  /**
   * Проверить есть ли контент на канвасе
   * Определяет нужно ли показывать кнопки сохранения
   */
  function checkCanvasContent() {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    
    const hasDrawing = fabricCanvas.getObjects().length > 0;

    
    setHasContent(hasDrawing);
  }
  
  /**
   * Сохранить изображение в галерею
   * Конвертирует канвас в base64, загружает на imgbb и сохраняет ссылку в Firestore
   */
  const handleSaveImage = async () => {

    
    if (!fabricCanvasRef.current) {
      console.error('Нет ссылки на Fabric Canvas');
      return;
    }
    
    if (!user) {
      console.error('Пользователь не авторизован');
      showError(t('auth.loginRequired'), t('auth.authError'));
      return;
    }
    
    setIsSaving(true);
    try {
      const base64Image = fabricCanvasToBase64(fabricCanvasRef.current);
      
      const uploadResult = await uploadToImgbb(base64Image, `canvas-${Date.now()}`);
      
      // Сохраняем ссылку на изображение в Firestore
      const imageData = {
        id: uploadResult.id,
        url: uploadResult.url,
        display_url: uploadResult.display_url,
        thumb: uploadResult.thumb,
        timestamp: Date.now(),
        userId: user.uid,
        type: 'image'
      };
      
      await setDoc(doc(db, 'gallery', uploadResult.id), imageData);
      
      // Отмечаем что работа была сохранена пользователем
      localStorage.setItem(`canvas_saved_${user.uid}`, 'true');
      
      showSuccess(t('auth.imageSavedMessage'), t('auth.imageSavedSuccess'));
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      showError(`${t('auth.saveError')}: ${error.message}`, t('auth.saveError'));
    } finally {
      setIsSaving(false);
    }
  };
  
  /**
   * Добавить кадр к анимации
   * Сохраняет текущее содержимое канваса как кадр анимации
   */
  const handleAddFrame = () => {

    
    if (!fabricCanvasRef.current) {
      console.error('Нет ссылки на Fabric Canvas');
      return;
    }
    

    
    try {
      // Получаем данные канваса в формате JSON
      const canvasData = fabricCanvasRef.current.toDatalessJSON();

      
      // Добавляем кадр через контекст
      const frameId = addFrame(canvasData, fabricCanvasRef.current);
      
      if (!frameId) {
        console.error('Не удалось добавить кадр');
        return;
      }
      

    
      // Небольшая задержка чтобы пользователь увидел что кадр добавился
      setTimeout(() => {
        // НЕ очищаем канвас - оставляем предыдущий рисунок для дорисовки
        if (fabricCanvasRef.current) {
          // Сохраняем текущие выделенные объекты
          const activeObjects = fabricCanvasRef.current.getActiveObjects();
          
          // Просто сбрасываем историю для нового кадра
          historyRef.current = [];
          
          // Восстанавливаем выделение объектов
          if (activeObjects.length > 0) {
            if (activeObjects.length === 1) {
              fabricCanvasRef.current.setActiveObject(activeObjects[0]);
            } else {
              const sel = new fabric.ActiveSelection(activeObjects, {
                canvas: fabricCanvasRef.current,
              });
              fabricCanvasRef.current.setActiveObject(sel);
            }
            fabricCanvasRef.current.renderAll();
          }
          
          // Убираем onion skin - он больше не нужен, рисунок уже на канвасе
          setShowOnionSkin(false);
          
          // Сохраняем текущее состояние в историю
          saveToHistory();
        }
      }, 300);
      
      // Показываем уведомление
      showSuccess(`${t('auth.frameAdded')} ${frames.length + 1}! Теперь нарисуйте следующий кадр.`, t('auth.frameAdded'));
      
      // Очищаем автосохранение
      clearAutoSave();
      
      
      
    } catch (error) {
      console.error('Ошибка при добавлении кадра:', error);
      showError('Ошибка при добавлении кадра: ' + error.message, 'Ошибка');
    }
  };

  // Показать предыдущий кадр как "луковую кожу"
  const showOnionSkinForFrame = (frameIndex) => {
    if (!fabricCanvasRef.current || frameIndex <= 0 || !frames[frameIndex - 1]) return;
    
    const previousFrame = frames[frameIndex - 1];
    if (previousFrame.canvasData) {
      // Создаем временный canvas для отображения предыдущего кадра с прозрачностью
      updateOnionSkin(previousFrame.canvasData);
    }
  };

  // Обновить отображение "луковой кожи"
  const updateOnionSkin = (canvasData) => {
    if (!onionSkinCanvasRef.current || !fabricCanvasRef.current) return;

    const onionCanvas = onionSkinCanvasRef.current;
    const mainCanvas = fabricCanvasRef.current;
    
    // Устанавливаем размеры
    onionCanvas.width = mainCanvas.width;
    onionCanvas.height = mainCanvas.height;
    
    // Создаем fabric canvas для onion skin
    const tempCanvas = new fabric.Canvas(onionCanvas, {
      selection: false,
      interactive: false
    });
    tempCanvas.loadFromJSON(canvasData, () => {
      tempCanvas.renderAll();
      // Делаем полупрозрачным
      onionCanvas.style.opacity = '0.3';
      onionCanvas.style.pointerEvents = 'none';
    });
  };

  // Автосохранение незавершенной работы
  const autoSave = async () => {
    if (!fabricCanvasRef.current || !user) return;
    
    
    
    try {
      const canvasData = fabricCanvasRef.current.toDatalessJSON();
      const objectsCount = fabricCanvasRef.current.getObjects().length;
      
      console.log(`Объектов на канвасе: ${objectsCount}`);
      console.log('Время сохранения:', new Date());
      
      // Сохраняем в localStorage как резерв (включая кадры анимации)
      localStorage.setItem(`canvas_autosave_${user.uid}`, JSON.stringify({
        canvasData,
        timestamp: Date.now(),
        size: { width: fabricCanvasRef.current.width, height: fabricCanvasRef.current.height },
        frames: frames, // Сохраняем кадры анимации
        currentFrameIndex: currentFrameIndex, // Сохраняем текущий кадр
        isAnimationMode: isAnimationMode // Сохраняем режим анимации
      }));
      
      console.log('Сохранено в localStorage');
      
      // Не сохраняем в Firestore из-за проблем с nested arrays
      // Используем только localStorage для автосохранения
      console.log('Firestore пропущен (используем только localStorage)');
      
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.warn('localStorage переполнен, очищаем старые автосохранения...');
        // Удаляем все автосохранения
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith('canvas_autosave_')) {
            localStorage.removeItem(key);
          }
        });
        // Пробуем сохранить еще раз
        try {
          localStorage.setItem(`canvas_autosave_${user.uid}`, JSON.stringify({
            canvasData,
            timestamp: Date.now(),
            size: { width: fabricCanvasRef.current.width, height: fabricCanvasRef.current.height },
            frames: frames, // Сохраняем кадры анимации
            currentFrameIndex: currentFrameIndex, // Сохраняем текущий кадр
            isAnimationMode: isAnimationMode // Сохраняем режим анимации
          }));
          console.log('Автосохранение после очистки успешно');
        } catch (secondError) {
          console.error('Не удалось сохранить даже после очистки:', secondError);
        }
      } else {
        console.error('Error auto-saving:', error);
      }
    }
  };

  // Очистить автосохранение
  const clearAutoSave = () => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = null;
    }
  };

  // Запланировать автосохранение
  const scheduleAutoSave = () => {
    clearAutoSave();
    autoSaveTimeoutRef.current = setTimeout(() => {
      autoSave();
    }, 5000); // автосохранение через 5 секунд после изменений
  };

  // Загрузить автосохранение при инициализации
  const loadAutoSave = async () => {
    if (!user || !fabricCanvasRef.current) return;

    console.log('Проверяем автосохранение...');

    try {
      // Сначала пробуем localStorage (основной источник автосохранения)
      const localData = localStorage.getItem(`canvas_autosave_${user.uid}`);
      let autoSaveData = null;
      
      if (localData) {
        autoSaveData = JSON.parse(localData);
        console.log('Найдено автосохранение в localStorage:', autoSaveData);
      } else {
        console.log('Автосохранение в localStorage не найдено');
        
        // Если в localStorage нет, пробуем Firestore (для совместимости)
        const docRef = doc(db, 'autosave', user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          autoSaveData = docSnap.data();
          console.log('Найдено автосохранение в Firestore:', autoSaveData);
        } else {
          console.log('Автосохранение в Firestore не найдено');
        }
      }
      
      if (autoSaveData && autoSaveData.canvasData) {
        // Проверяем что автосохранение не старше 24 часов
        const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
        
        // Проверяем был ли файл сохранен пользователем
        const savedValue = localStorage.getItem(`canvas_saved_${user.uid}`);
        const wasSaved = savedValue === 'true';
        
        console.log('Время автосохранения:', new Date(autoSaveData.timestamp));
        console.log('Значение canvas_saved в localStorage:', savedValue);
        console.log('Тип значения:', typeof savedValue);
        console.log('Файл был сохранен?', wasSaved ? 'Да' : 'Нет');
        console.log('Объектов в автосохранении:', autoSaveData.canvasData?.objects?.length || 0);
        
        if (autoSaveData.timestamp > dayAgo && !wasSaved) {
          console.log('Показываем модальное окно восстановления');
          // Спрашиваем пользователя хочет ли он восстановить работу только если не было сохранения
          const newConfirmState = {
            show: true,
            title: "Восстановление работы",
            message: "Найдена незавершенная работа. Хотите восстановить её?",
            confirmText: "Восстановить",
            cancelText: "Отмена",
            onConfirm: () => {
              fabricCanvasRef.current.loadFromJSON(autoSaveData.canvasData, () => {
                // Применяем стили выделения ко всем восстановленным объектам
                fabricCanvasRef.current.getObjects().forEach(obj => {
                  setObjectSelectionStyle(obj);
                });
                
                fabricCanvasRef.current.renderAll();
                checkCanvasContent();
                saveToHistory();
                
                console.log('Автосохранение восстановлено, стили применены');
              });
              setConfirmState({ show: false });
            },
            onCancel: () => setConfirmState({ show: false })
          };
          
          console.log('Устанавливаем confirmState:', newConfirmState);
          setConfirmState(newConfirmState);

        } else {
          console.log('Модальное окно не показываем:', {
            'автосохранение свежее': autoSaveData.timestamp > dayAgo,
            'не был сохранен': !wasSaved,
            'оба условия': autoSaveData.timestamp > dayAgo && !wasSaved
          });
        }
      } else {
        console.log('Нет данных автосохранения для восстановления');
      }
    } catch (error) {
      console.error('Ошибка автоматического сохранения при загрузке:', error);
    }
  };

  function handleUndo() {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    if (historyRef.current.length < 2) return;
    // Удаляем последний (текущий) стейт
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    if (prev) {
      isRestoringRef.current = true;
      fabricCanvas.loadFromJSON(prev, () => {
        fabricCanvas.renderAll();
        setSelectedObject(null);
        setIsTransforming(false);
        isRestoringRef.current = false;
      });
    }
  }

  // --- Горячие клавиши (удаление, копирование, вставка, дублирование, выделить всё, undo) ---
  const handleKeyDown = (e) => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const activeObject = fabricCanvas.getActiveObject();
    // Undo (Ctrl+Z)
    if (e.ctrlKey && e.code === "KeyZ") {
      e.preventDefault();
      handleUndo();
      return;
    }
    // Выделить всё (Ctrl+A)
    if (e.ctrlKey && e.code === "KeyA") {
      e.preventDefault();
      handleSelectAll();
      return;
    }
    // Удаление (Delete/Backspace)
    if (e.code === "Delete" || e.code === "Backspace") {
      if (activeObject) {
        if (activeObject.type === "activeSelection") {
          activeObject.getObjects().forEach(obj => fabricCanvas.remove(obj));
        } else {
          fabricCanvas.remove(activeObject);
        }
        fabricCanvas.discardActiveObject();
        setIsTransforming(false);
        fabricCanvas.requestRenderAll();
        saveToHistory();
      }
      return;
    }
    // Копирование (Ctrl+C)
    if (e.ctrlKey && e.code === "KeyC") {
      e.preventDefault();
      if (activeObject) {
        try {
          activeObject.clone((clonedObj) => {
            copiedObjectRef.current = clonedObj;
          });
        } catch (err) {
          alert(t("canvas.copyError") + ": " + err.message);
        }
      }
      return;
    }
    // Вставка (Ctrl+V)
    if (e.ctrlKey && e.code === "KeyV") {
      e.preventDefault();
      const copiedObject = copiedObjectRef.current;
      if (copiedObject) {
        copiedObject.clone((clonedObj) => {
          fabricCanvas.discardActiveObject();
          if (clonedObj.type === "activeSelection") {
            clonedObj.canvas = fabricCanvas;
            clonedObj.getObjects().forEach(obj => {
              obj.set({
                left: (obj.left || 0) + 10,
                top: (obj.top || 0) + 10
              });
              fabricCanvas.add(obj);
              setObjectSelectionStyle(obj);
            });
            const selection = new fabric.ActiveSelection(clonedObj.getObjects(), { canvas: fabricCanvas });
            setObjectSelectionStyle(selection);
            fabricCanvas.setActiveObject(selection);
          } else {
            clonedObj.set({
              left: (clonedObj.left || 0) + 10,
              top: (clonedObj.top || 0) + 10,
            });
            fabricCanvas.add(clonedObj);
            fabricCanvas.setActiveObject(clonedObj);
            setObjectSelectionStyle(clonedObj);
          }
          setIsTransforming(true);
          fabricCanvas.requestRenderAll();
          saveToHistory();
        });
      }
      return;
    }
    // Дублирование (Ctrl+D)
    if (e.ctrlKey && e.code === "KeyD") {
      e.preventDefault();
      handleDuplicateSelected();
      return;
    }
  };

  useEffect(() => {
    if (onCanvasReady) {
      onCanvasReady({ handleKeyDown });
    }
  }, [onCanvasReady]);

  // --- 2. Создаём fabric.Canvas только один раз ---
  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = width;
    canvas.height = height;
    const fabricCanvas = new fabric.Canvas(canvas, {
      backgroundColor: "#fff",
      selection: false,
    });
    fabricCanvasRef.current = fabricCanvas;
    

    
    // Очищаем onion skin при инициализации
    setShowOnionSkin(false);
    
    // Снимаем выделение при клике вне объектов
    const handleMouseDown = (opt) => {
      if (!opt.target) {
        fabricCanvas.discardActiveObject();
        fabricCanvas.requestRenderAll();
      }
    };
    fabricCanvasRef.current.clear();
    // Явно устанавливаем белый фон после очистки
    fabricCanvasRef.current.setBackgroundColor('#fff', fabricCanvasRef.current.renderAll.bind(fabricCanvasRef.current));
    fabricCanvasRef.current.renderAll();

    // Сохраняем первый пустой стейт для undo
    saveToHistory();
    
    // Проверим контент при инициализации
    checkCanvasContent();
    
    // Очищаем флаг сохранения в начале новой сессии
    if (user) {
      localStorage.removeItem(`canvas_saved_${user.uid}`);

    }
    
    // Автосохранение теперь обрабатывается в DrawPage, здесь только очищаем флаги
    console.log('CanvasArea инициализация - автосохранение обрабатывается в DrawPage');

    return () => {
      fabricCanvas.off("mouse:down", handleMouseDown);
      fabricCanvas.dispose();
      fabricCanvasRef.current = null;
      clearAutoSave(); // Очищаем таймер автосохранения
    };
    // eslint-disable-next-line
  }, []);

  // Загрузка изображения для редактирования
  useEffect(() => {
    if (!editImage || !fabricCanvasRef.current) return;
    
    console.log('Загружаем изображение для редактирования:', editImage);
    
    fabric.Image.fromURL(editImage.url, (img) => {
      // Масштабируем изображение под размер канваса, сохраняя пропорции
      const canvasAspect = width / height;
      const imgAspect = img.width / img.height;
      
      let scale;
      if (imgAspect > canvasAspect) {
        // Изображение шире канваса - масштабируем по ширине
        scale = width / img.width;
      } else {
        // Изображение выше канваса - масштабируем по высоте  
        scale = height / img.height;
      }
      
      img.scale(scale);
      
      // Центрируем изображение
      img.set({
        left: (width - img.getScaledWidth()) / 2,
        top: (height - img.getScaledHeight()) / 2,
        selectable: true
      });
      
      // Очищаем канвас и добавляем изображение
      fabricCanvasRef.current.clear();
      fabricCanvasRef.current.add(img);
      
      // Применяем стили выделения к загруженному изображению
      setObjectSelectionStyle(img);
      
      // Очищаем флаг сохранения при начале редактирования
      if (user) {
        localStorage.removeItem(`canvas_saved_${user.uid}`);
      }
      
      fabricCanvasRef.current.renderAll();
      
      // Сохраняем состояние для undo
      saveToHistory();
      checkCanvasContent();
      
      console.log('Изображение загружено для редактирования');
    }, {
      crossOrigin: 'anonymous'
    });
  }, [editImage, width, height]);

  // Восстановление автосохранения из DrawPage
  useEffect(() => {
    if (!autoSaveToRestore || !fabricCanvasRef.current) return;
    
    console.log('Восстанавливаем автосохранение из DrawPage:', autoSaveToRestore);
    
    fabricCanvasRef.current.loadFromJSON(autoSaveToRestore.canvasData, () => {
      // Применяем стили выделения ко всем восстановленным объектам
      fabricCanvasRef.current.getObjects().forEach(obj => {
        setObjectSelectionStyle(obj);
      });
      
      fabricCanvasRef.current.renderAll();
      checkCanvasContent();
      saveToHistory();
      
      console.log('Автосохранение восстановлено из DrawPage, стили применены');
    });
  }, [autoSaveToRestore]);

  // Загрузка кадра анимации при изменении currentFrameIndex
  useEffect(() => {
    if (!fabricCanvasRef.current || !isAnimationMode || currentFrameIndex === -1 || !frames[currentFrameIndex]) {
      return;
    }
    
    const currentFrame = frames[currentFrameIndex];
    console.log('Загружаем кадр анимации:', { 
      frameIndex: currentFrameIndex, 
      frameId: currentFrame.id,
      hasCanvasData: !!currentFrame.canvasData 
    });
    
    // Проверяем состояние canvas
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas || !fabricCanvas.contextTop) {
      console.warn('Canvas context is null, cannot load frame. Retrying in 100ms...');
      // Попытка повторной загрузки через небольшую задержку
      setTimeout(() => {
        if (fabricCanvasRef.current && fabricCanvasRef.current.contextTop) {
          // Рекурсивно вызываем эффект
          const event = new Event('retryFrameLoad');
          window.dispatchEvent(event);
        }
      }, 100);
      return;
    }

    if (currentFrame.canvasData) {
      // Очищаем канвас и загружаем данные кадра
      try {
        fabricCanvas.clear();
      } catch (e) {
        console.error('Ошибка при очистке fabric canvas:', e);
        return; 
      }

      try {
        fabricCanvas.loadFromJSON(currentFrame.canvasData, () => {
          try {
            // Применяем стили выделения ко всем восстановленным объектам
            fabricCanvas.getObjects().forEach(obj => {
              setObjectSelectionStyle(obj);
            });
            
            // Проверяем состояние canvas перед renderAll
            if (fabricCanvas && fabricCanvas.contextTop) {
              fabricCanvas.renderAll();
            } else {
              console.warn('Canvas context is null after loading JSON, cannot render.');
            }
            checkCanvasContent();
            
            // Создаем миниатюру для кадра, если её ещё нет
            if (!currentFrame.thumbnail && fabricCanvas) {
              updateFrameThumbnail(currentFrameIndex, fabricCanvas);
            }
            
            console.log('Кадр анимации загружен:', currentFrameIndex);
          } catch (error) {
            console.error('Ошибка при обработке загруженного кадра:', error);
          }
        });
      } catch (error) {
        console.error('Ошибка при загрузке JSON кадра:', error);
      }
    } else {
      // Если нет данных кадра, просто очищаем канвас
      try {
        fabricCanvas.clear();
        if (fabricCanvas.contextTop) {
          fabricCanvas.renderAll();
        }
        checkCanvasContent();
      } catch (e) {
        console.error('Ошибка при очистке fabric canvas (нет данных кадра):', e);
      }
    }
  }, [currentFrameIndex, frames, isAnimationMode, updateFrameThumbnail]);

  // Создание миниатюр для всех кадров при загрузке анимации
  useEffect(() => {
    if (!fabricCanvasRef.current || !isAnimationMode || frames.length === 0) {
      return;
    }

    // Проверяем, есть ли кадры без миниатюр
    const framesWithoutThumbnails = frames.filter(frame => !frame.thumbnail);
    
    if (framesWithoutThumbnails.length > 0) {
      console.log('Создаем миниатюры для кадров без превью:', framesWithoutThumbnails.length);
      
      // Небольшая задержка, чтобы канвас успел инициализироваться
      setTimeout(() => {
        generateAllThumbnails(fabricCanvasRef.current);
      }, 500);
    }
  }, [frames, isAnimationMode, generateAllThumbnails]);

  // Обработчик повторной попытки загрузки кадра
  useEffect(() => {
    const handleRetryFrameLoad = () => {
      // Принудительно перезапускаем эффект загрузки кадра
      if (fabricCanvasRef.current && isAnimationMode && currentFrameIndex !== -1 && frames[currentFrameIndex]) {
        console.log('Повторная попытка загрузки кадра:', currentFrameIndex);
        // Создаем новый объект для принудительного обновления
        const currentFrame = { ...frames[currentFrameIndex] };
        // Это вызовет перезапуск эффекта загрузки кадра
      }
    };

    window.addEventListener('retryFrameLoad', handleRetryFrameLoad);
    return () => {
      window.removeEventListener('retryFrameLoad', handleRetryFrameLoad);
    };
  }, [currentFrameIndex, frames, isAnimationMode]);

  // Обработка создания нового файла - очистка канваса
  useEffect(() => {
    if (!fabricCanvasRef.current || !isNewFile) return;
    
    console.log('Новый файл - очищаем канвас');
    
    // Очищаем канвас
    fabricCanvasRef.current.clear();
    // Явно устанавливаем белый фон после очистки
    fabricCanvasRef.current.setBackgroundColor('#fff', fabricCanvasRef.current.renderAll.bind(fabricCanvasRef.current));
    fabricCanvasRef.current.renderAll();
    
    // Сбрасываем состояние
    setSelectedObject(null);
    setShowEditPanel(false);
    setEditType(null);
    setEditSettings(null);
    setIsTransforming(false);
    
    // Проверяем контент (должен быть пустой)
    checkCanvasContent();
    
    // Сохраняем пустое состояние в историю
    saveToHistory();
    
    console.log('Канвас очищен для нового файла');
  }, [isNewFile]);

  // 1. Красное выделение для любого выделенного объекта
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const handleObjectSelected = (e) => {
      const obj = e.target;
      if (obj) {
        setObjectSelectionStyle(obj);
      }
    };
    fabricCanvas.on("object:selected", handleObjectSelected);
    return () => {
      fabricCanvas.off("object:selected", handleObjectSelected);
    };
  }, []);

  // 2. Красное выделение сразу после рисования кистью
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const handlePathCreated = (e) => {
      const obj = e.path;
      setObjectSelectionStyle(obj);
      saveToHistory();
    };
    fabricCanvas.on("path:created", handlePathCreated);
    return () => {
      fabricCanvas.off("path:created", handlePathCreated);
    };
  }, []);

  // --- 3. Меняем размер холста без пересоздания DOM-элемента ---
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    fabricCanvas.setWidth(width);
    fabricCanvas.setHeight(height);
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = width;
      canvas.height = height;
    }
    fabricCanvas.requestRenderAll();
  }, [width, height]);

  // --- 4. Меняем параметры кисти, поддерживаем прозрачность ---
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    if (activeTool === "brush") {
      const brush = new fabric.PencilBrush(fabricCanvas);
      brush.color = hexToRgba(brushSettings.color, brushSettings.opacity);
      brush.width = brushSettings.size;
      fabricCanvas.freeDrawingBrush = brush;
      if (fabricCanvas.contextTop) {
        fabricCanvas.contextTop.globalCompositeOperation = "source-over";
      }
    }
  }, [brushSettings.color, brushSettings.size, brushSettings.opacity, activeTool]);

  // --- 4b. Меняем параметры spray-кисти, поддерживаем прозрачность ---
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    if (activeTool === "spray") {
      const sprayBrush = new fabric.SprayBrush(fabricCanvas);
      sprayBrush.color = hexToRgba(spraySettings.color, spraySettings.opacity);
      sprayBrush.width = spraySettings.size;
      fabricCanvas.freeDrawingBrush = sprayBrush;
      if (fabricCanvas.contextTop) {
        fabricCanvas.contextTop.globalCompositeOperation = "source-over";
      }
    }
  }, [spraySettings.color, spraySettings.size, spraySettings.opacity, activeTool]);

  // --- 4c. Ластик (белая кисть, только размер) ---
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    if (activeTool === "eraser") {
      const eraserBrush = new fabric.PencilBrush(fabricCanvas);
      eraserBrush.width = eraserSettings.size;
      eraserBrush.color = "#fff"; // Цвет фона!
      fabricCanvas.freeDrawingBrush = eraserBrush;
      if (fabricCanvas.contextTop) {
        fabricCanvas.contextTop.globalCompositeOperation = "source-over";
      }
    }
  }, [eraserSettings.size, activeTool]);

  // --- 5. Управление режимом рисования и выделяемостью объектов + добавление фигуры ---
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const isBrush = activeTool === "brush";
    const isSpray = activeTool === "spray";
    const isEraser = activeTool === "eraser";
    fabricCanvas.isDrawingMode = isBrush || isSpray || isEraser;
    fabricCanvas.selection = !(isBrush || isSpray || isEraser);
    fabricCanvas.getObjects().forEach(obj => {
      obj.selectable = !(isBrush || isSpray || isEraser);
      obj.evented = true;
    });
    fabricCanvas.discardActiveObject();
    fabricCanvas.requestRenderAll();
    // Добавление фигуры при выборе инструмента "shape"
    if (activeTool === "shape") {
      let shapeObj;
      const color = hexToRgba(shapeSettings.color, shapeSettings.opacity);
      if (shapeSettings.shape === "rect") {
        shapeObj = new fabric.Rect({
          left: fabricCanvas.width / 2 - 50,
          top: fabricCanvas.height / 2 - 50,
          width: 100,
          height: 100,
          fill: color,
          selectable: true,
        });
      } else if (shapeSettings.shape === "circle") {
        shapeObj = new fabric.Circle({
          left: fabricCanvas.width / 2 - 50,
          top: fabricCanvas.height / 2 - 50,
          radius: 50,
          fill: color,
          selectable: true,
        });
      } else if (shapeSettings.shape === "triangle") {
        shapeObj = new fabric.Triangle({
          left: fabricCanvas.width / 2 - 50,
          top: fabricCanvas.height / 2 - 50,
          width: 100,
          height: 100,
          fill: color,
          selectable: true,
        });
      }
      if (shapeObj) {
        fabricCanvas.add(shapeObj);
        setObjectSelectionStyle(shapeObj);
        fabricCanvas.setActiveObject(shapeObj);
        setIsTransforming(true);
        fabricCanvas.requestRenderAll();
        saveToHistory();
      }
    }
   
  }, [activeTool, shapeSettings, eraserSettings]);

  // --- 6. Двойной клик мышью по объекту (десктоп) ---
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const handleDblClick = (opt) => {
      if (activeTool === "brush" || activeTool === "spray" || activeTool === "eraser") return;
      if (opt.target) {
        setObjectSelectionStyle(opt.target);
        fabricCanvas.setActiveObject(opt.target);
        fabricCanvas.requestRenderAll();
      }
    };
    fabricCanvas.on("mouse:dblclick", handleDblClick);
    return () => {
      fabricCanvas.off("mouse:dblclick", handleDblClick);
    };
  }, [activeTool]);

  // --- 7. Double tap по фигуре (мобильные устройства) ---
  useEffect(() => {
    const canvas = canvasRef.current;
    const fabricCanvas = fabricCanvasRef.current;
    if (!canvas || !fabricCanvas) return;
    const handleTouchEnd = (e) => {
      if (activeTool === "brush" || activeTool === "spray" || activeTool === "eraser") return;
      const touch = e.changedTouches[0];
      const pointer = fabricCanvas.getPointer({ clientX: touch.clientX, clientY: touch.clientY });
      const target = fabricCanvas.findTarget({ x: pointer.x, y: pointer.y }, false);
      const now = Date.now();
      const lastTap = lastTapRef.current;
      if (
        target &&
        lastTap.target === target &&
        now - lastTap.time < 400
      ) {
        setObjectSelectionStyle(target);
        fabricCanvas.setActiveObject(target);
        fabricCanvas.requestRenderAll();
      }
      lastTapRef.current = { time: now, target };
    };
    canvas.addEventListener("touchend", handleTouchEnd, { passive: false });
    return () => {
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  }, [activeTool]);

  // --- 8. Надёжный контроль выделения ---
  useEffect(() => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    let prevActive = null;
    let rafId = null;
    function checkActiveObject() {
      const current = fabricCanvas.getActiveObject();
      if (current !== prevActive) {
        if (current) {
          setIsTransforming(true);
        } else {
          setIsTransforming(false);
        }
        setSelectedObject(current);
        prevActive = current;
      }
      rafId = requestAnimationFrame(checkActiveObject);
    }
    rafId = requestAnimationFrame(checkActiveObject);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // --- 9. Кнопка-крестик для удаления выделенного объекта ---
  const handleDeleteSelected = () => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const obj = fabricCanvas.getActiveObject();
    if (obj) {
      if (obj.type === "activeSelection") {
        obj.getObjects().forEach(o => fabricCanvas.remove(o));
      } else {
        fabricCanvas.remove(obj);
      }
      fabricCanvas.discardActiveObject();
      setIsTransforming(false);
      fabricCanvas.requestRenderAll();
      saveToHistory();
    }
  };

  // --- 10. Кнопка "Изменить" для одного выделенного объекта ---
  const handleEditSelected = () => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const obj = fabricCanvas.getActiveObject();
    if (!obj || obj.type === "activeSelection") return;
    if (obj.type === "rect" || obj.type === "circle" || obj.type === "triangle") {
      setEditType("shape");
      setEditSettings({
        shape: obj.type,
        color: obj.fill
          ? obj.fill.replace(/rgba?\(([^)]+)\)/, (m, c) => {
              const [r, g, b] = c.split(',').map(Number);
              return (
                "#" +
                [r, g, b]
                  .map(x => x.toString(16).padStart(2, "0"))
                  .join("")
              );
            })
          : "#000000",
        opacity:
          obj.fill && obj.fill.startsWith("rgba")
            ? parseFloat(obj.fill.split(",")[3])
            : 1,
      });
      setShowEditPanel(true);
    } else if (obj.type === "path") {
      setEditType("brush");
      setEditSettings({
        color: obj.stroke
          ? obj.stroke.replace(/rgba?\(([^)]+)\)/, (m, c) => {
              const [r, g, b] = c.split(',').map(Number);
              return (
                "#" +
                [r, g, b]
                  .map(x => x.toString(16).padStart(2, "0"))
                  .join("")
              );
            })
          : "#000000",
        opacity:
          obj.stroke && obj.stroke.startsWith("rgba")
            ? parseFloat(obj.stroke.split(",")[3])
            : 1,
        size: obj.strokeWidth || 10,
      });
      setShowEditPanel(true);
    }
  };

  // --- 11. Кнопка "Дублировать" для выделенного объекта или группы ---
  const handleDuplicateSelected = () => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const obj = fabricCanvas.getActiveObject();
    if (!obj) return;
    obj.clone((clonedObj) => {
      fabricCanvas.discardActiveObject();
      if (clonedObj.type === "activeSelection") {
        clonedObj.canvas = fabricCanvas;
        const dx = 370, dy = 210;
        clonedObj.getObjects().forEach(o => {
          o.set({
            left: (o.left || 0) + dx,
            top: (o.top || 0) + dy,
          });
          fabricCanvas.add(o);
          setObjectSelectionStyle(o);
        });
        const selection = new fabric.ActiveSelection(clonedObj.getObjects(), { canvas: fabricCanvas });
        setObjectSelectionStyle(selection);
        fabricCanvas.setActiveObject(selection);
      } else {
        const dx = 10, dy = 10;
        clonedObj.set({
          left: (obj.left || 0) + dx,
          top: (obj.top || 0) + dy,
        });
        fabricCanvas.add(clonedObj);
        fabricCanvas.setActiveObject(clonedObj);
        setObjectSelectionStyle(clonedObj);
      }
      setIsTransforming(true);
      fabricCanvas.requestRenderAll();
      saveToHistory();
    });
  };

  // --- 12. Кнопка "Выделить всё" ---
  const handleSelectAll = () => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    fabricCanvas.discardActiveObject();
    const objects = fabricCanvas.getObjects().filter(obj => obj.selectable);
    if (objects.length > 0) {
      const sel = new fabric.ActiveSelection(objects, { canvas: fabricCanvas });
      fabricCanvas.setActiveObject(sel);
      setObjectSelectionStyle(sel);
      setIsTransforming(true);
      fabricCanvas.requestRenderAll();
    }
  };

  // --- 13. Применение изменений из панели ---
  const handleApplyEdit = (settings) => {
    const fabricCanvas = fabricCanvasRef.current;
    if (!fabricCanvas) return;
    const obj = fabricCanvas.getActiveObject();
    if (!obj || obj.type === "activeSelection") return;
    if (editType === "shape") {
      obj.set({
        fill: hexToRgba(settings.color, settings.opacity),
      });
    } else if (editType === "brush") {
      obj.set({
        stroke: hexToRgba(settings.color, settings.opacity),
        strokeWidth: settings.size,
      });
    }
    fabricCanvas.requestRenderAll();
    setShowEditPanel(false);
    setEditType(null);
    setEditSettings(null);
    saveToHistory();
  };

  const handleCloseEditPanel = () => {
    setShowEditPanel(false);
    setEditType(null);
    setEditSettings(null);
  };

  // Показываем кнопку "Изменить" только если выделен 1 объект (фигура или путь)
  const showEditButton =
    selectedObject &&
    selectedObject.type !== "activeSelection" &&
    (selectedObject.type === "rect" ||
      selectedObject.type === "circle" ||
      selectedObject.type === "triangle" ||
      selectedObject.type === "path");

  // Показываем кнопки только если что-то выделено
  const showButtons = !!selectedObject;

  // --- Рендер ---
  return (
    <OuterWrapper tabIndex={0} onKeyDown={handleKeyDown}>
      {/* Undo-кнопка*/}
      <ButtonStack>
        <ActionButton
          onClick={handleUndo}
          aria-label={t("canvas.undo")}
          title={t("canvas.undo")}
        >
          ⎌
        </ActionButton>
        {showButtons && (
          <>
            <ActionButton
              onClick={handleDeleteSelected}
              aria-label={t("canvas.delete")}
              title={t("canvas.delete")}
            >
              ×
            </ActionButton>
            {showEditButton && (
              <ActionButton
                onClick={handleEditSelected}
                aria-label={t("canvas.edit")}
                title={t("canvas.edit")}
              >
                ✎
              </ActionButton>
            )}
            <ActionButton
              onClick={handleDuplicateSelected}
              aria-label={t("canvas.duplicate")}
              title={t("canvas.duplicate")}
            >
              ⧉
            </ActionButton>
            <ActionButton
              onClick={handleSelectAll}
              aria-label={t("canvas.selectAll")}
              title={t("canvas.selectAll")}
            >
              ⬚
            </ActionButton>
          </>
        )}
      </ButtonStack>
      
      {/* Кнопки сохранения - показываем если есть контент */}
      {hasContent && (
        <SaveButtonsStack>
          <SaveButton 
            onClick={handleSaveImage}
            disabled={isSaving}
          >
            {isSaving ? t('canvas.saving') : t('canvas.save')}
          </SaveButton>
          <AddFrameButton onClick={handleAddFrame}>
            {t('canvas.addFrame')}
          </AddFrameButton>
        </SaveButtonsStack>
      )}
      
      {/* Панель редактирования */}
      {showEditPanel && editType === "shape" && (
        <ShapeSettingsPanel
          settings={editSettings}
          onChange={handleApplyEdit}
          onClose={handleCloseEditPanel}
        />
      )}
      {showEditPanel && editType === "brush" && (
        <BrushSettingsPanel
          settings={editSettings}
          onChange={handleApplyEdit}
          onClose={handleCloseEditPanel}
        />
      )}
      <TransformWrapper
        initialScale={1}
        minScale={0.2}
        maxScale={4}
        wheel={{ step: 0.1 }}
        doubleClick={{ disabled: true }}
        pinch={{ step: 0.05, disabled: isTransforming }}
        panning={{ disabled: activeTool === "brush" || activeTool === "spray" || activeTool === "eraser" || isTransforming }}
        limitToBounds={false}
      >
        <TransformComponent
          wrapperStyle={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          contentStyle={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledCanvasWrapper $width={width} $height={height}>
            <GridOverlay
              width={width}
              height={height}
              step={gridStep}
              style={{ display: showGrid ? "block" : "none" }}
            />
            {/* Onion Skin Canvas - предыдущий кадр */}
            <canvas
              ref={onionSkinCanvasRef}
              style={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                width, 
                height, 
                display: showOnionSkin ? "block" : "none",
                pointerEvents: 'none',
                opacity: 0.3,
                zIndex: 1
              }}
            />
            <canvas
              ref={canvasRef}
              style={{ 
                width, 
                height, 
                display: "block",
                position: 'relative',
                zIndex: 2
              }}
            />
          </StyledCanvasWrapper>
        </TransformComponent>
      </TransformWrapper>
      {/* Компонент уведомлений */}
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
    </OuterWrapper>
  );
}