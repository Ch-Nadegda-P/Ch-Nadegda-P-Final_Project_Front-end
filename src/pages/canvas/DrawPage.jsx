//Страница рисования

import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import ToolSidebar from "../../components/canvas/sidebar/ToolSidebar";
import MinimalFramesBar from "../../components/canvas/frames/MinimalFramesBar.jsx";
import CanvasArea from "../../components/canvas/canvasArea/CanvasArea.jsx";
import GridSettingsPanel from "../../components/canvas/toolSettings/GridSettingsPanel.jsx";
import NewFileModal from "../../components/canvas/toolSettings/NewFileModal.jsx";
import BrushSettingsPanel from "../../components/canvas/toolSettings/BrushSettingsPanel.jsx";
import ShapeSettingsPanel from "../../components/canvas/toolSettings/ShapeSettingsPanel.jsx";
import EraserSettingsPanel from "../../components/canvas/toolSettings/EraserSettingsPanel.jsx";
import SpraySettingsPanel from "../../components/canvas/toolSettings/SpraySettingsPanel.jsx";
import { FramesProvider, useFrames } from "../../contexts/FramesContext";
import ConfirmModal from "../../components/common/ConfirmModal.jsx";
import { useAuthState } from "react-firebase-hooks/auth";
import { useTranslation } from "react-i18next";
import { getAuth } from "firebase/auth";

const HEADER_HEIGHT = 40;
const FOOTER_HEIGHT = 40;
const CANVAS_HEIGHT = `calc(100vh - ${HEADER_HEIGHT}px - ${FOOTER_HEIGHT}px)`;

const LayoutWrapper = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
`;

const MainContent = styled.div`
  flex: 1;
  margin-left: 72px;
  background: #edf0fc;
  min-height: 0;
  height: ${CANVAS_HEIGHT};
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  padding-bottom: 80px; /* Отступ для панели кадров */
  
  @media (max-width: 800px) {
    margin-left: 0;
  }
  
  @media (max-width: 768px) {
    padding-bottom: 70px;
  }
  
  @media (max-width: 600px) {
    overflow-y: auto;
  }
  
  @media (max-width: 480px) {
    padding-bottom: 65px;
  }
`;

const CenteredTitle = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Dancing Script', cursive;
  font-size: 10rem;
  color: #ffd6e0;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
  letter-spacing: 1px;
  user-select: none;
  @media (max-width: 900px) { font-size: 8rem; }
  @media (max-width: 800px) { font-size: 7rem; }
  @media (max-width: 700px) { font-size: 6rem; }
  @media (max-width: 600px) { font-size: 5rem; }
  @media (max-width: 500px) { font-size: 4rem; margin-bottom: 100px; }
  @media (max-width: 400px) { font-size: 3rem; }
  @media (max-width: 300px) { font-size: 2rem; }
`;

// Внутренний компонент для работы с FramesContext
function DrawPageContent({ editImage, editAnimation, user, t, isNewFile, autoSaveToRestore }) {
  const { loadAnimation, clearFrames } = useFrames();
  
  // Обработка режима редактирования анимации
  useEffect(() => {
    if (editAnimation && editAnimation.isEditing) {
      // Загружаем анимацию в FramesContext для редактирования
      loadAnimation(editAnimation);
    }
  }, [editAnimation, loadAnimation]);

  // Очистка кадров при создании нового файла
  useEffect(() => {
    if (isNewFile) {
      clearFrames();
    }
  }, [isNewFile, clearFrames]);

  // Восстановление кадров из автосохранения
  useEffect(() => {
    if (autoSaveToRestore && autoSaveToRestore.frames && autoSaveToRestore.frames.length > 0) {
      // Создаем объект анимации для загрузки
      const animationData = {
        frames: autoSaveToRestore.frames,
        speed: 1 // Скорость по умолчанию
      };
      
      loadAnimation(animationData);
    }
  }, [autoSaveToRestore, loadAnimation]);
  
  return null;
}

export default function DrawPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const editImage = location.state?.editImage;
  const editAnimation = location.state?.editAnimation;
  const [user] = useAuthState(getAuth());
  

  
  const [canvasCreated, setCanvasCreated] = useState(false);
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [isNewFile, setIsNewFile] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [isEditMode, setIsEditMode] = useState(false);
  const autoSaveCheckedRef = useRef(false);
  const [gridSettings, setGridSettings] = useState({ step: 10 });
  const [showGrid, setShowGrid] = useState(false);
  const [activeTool, setActiveTool] = useState(null);
  const [showGridSettings, setShowGridSettings] = useState(false);
  const [brushSettings, setBrushSettings] = useState({
    color: "#000000",
    opacity: 1,
    size: 10,
  });
  const [showBrushSettings, setShowBrushSettings] = useState(false);
  const [spraySettings, setSpraySettings] = useState({
    color: "#000000",
    opacity: 1,
    size: 20,
  });
  const [showSpraySettings, setShowSpraySettings] = useState(false);
  const [eraserSettings, setEraserSettings] = useState({
    size: 20,
    blur: 0.5,
  });
  const [showEraserSettings, setShowEraserSettings] = useState(false);
  const [shapeSettings, setShapeSettings] = useState({
    shape: "rect",
    color: "#000000",
    opacity: 1,
  });
  const [showShapeSettings, setShowShapeSettings] = useState(false);
  const [canvasRef, setCanvasRef] = useState(null);

  // История действий для undo
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [confirmState, setConfirmState] = useState({ show: false });
  const [autoSaveToRestore, setAutoSaveToRestore] = useState(null);
  const [autoSaveChecked, setAutoSaveChecked] = useState(false);

  const isPanelOpen =
    showNewFileModal ||
    showGridSettings ||
    showBrushSettings ||
    showShapeSettings ||
    showSpraySettings ||
    showEraserSettings;

  // Обработка режима редактирования
  useEffect(() => {
    if (editImage && editImage.isEditing) {
      setIsEditMode(true);
      setCanvasCreated(true);
      // Канвас будет создан автоматически при загрузке изображения
    }
    
    if (editAnimation && editAnimation.isEditing) {
      setIsEditMode(true);
      setCanvasCreated(true);
    }
  }, [editImage, editAnimation]);

  // Проверка автосохранения при загрузке страницы
  useEffect(() => {
    if (autoSaveCheckedRef.current) return; // Предотвращаем повторные вызовы
    
    const checkAutoSave = async () => {
      if (!user || editImage || editAnimation || isNewFile) {
        autoSaveCheckedRef.current = true; 
        setAutoSaveChecked(true);
        return;
      }
      
      try {
        // Проверяем localStorage
        const localData = localStorage.getItem(`canvas_autosave_${user.uid}`);
        if (!localData) {
          return;
        }
        
        const autoSaveData = JSON.parse(localData);
        if (!autoSaveData || !autoSaveData.canvasData) return;
        
        // Проверяем что автосохранение не старше 24 часов
        const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
        const savedValue = localStorage.getItem(`canvas_saved_${user.uid}`);
        const wasSaved = savedValue === 'true';
        
        if (autoSaveData.timestamp > dayAgo && !wasSaved) {
          
          // Показываем модальное окно БЕЗ создания холста
          setConfirmState({
            show: true,
            title: t('drawPage.restoreModal.title'), 
            message: t('emptyStates.restoreWorkMessage'),
            confirmText: t('drawPage.restoreModal.restoreButton'),
            cancelText: t('drawPage.restoreModal.cancelButton'),
            autoSaveData: autoSaveData
          });
        }
        
        // Отмечаем что проверка выполнена
        autoSaveCheckedRef.current = true;
        setAutoSaveChecked(true);
      } catch (error) {
      // Игнорируем ошибки проверки автосохранения
      }
    };
    
    checkAutoSave();
  }, [user, editImage, isNewFile]);

  // Обработчики модального окна восстановления
  const handleRestoreAutoSave = () => {
    // Создаем канвас с размерами из автосохранения и сохраняем данные для восстановления
    const autoSaveData = confirmState.autoSaveData;
    setCanvasSize(autoSaveData.size || { width: 600, height: 400 });
    setAutoSaveToRestore(autoSaveData);
    setCanvasCreated(true);
    setConfirmState({ show: false });
    autoSaveCheckedRef.current = true;
    setAutoSaveChecked(true); // Сбрасываем флаг проверки
  };

  const handleCancelAutoSave = () => {
    setConfirmState({ show: false });
    autoSaveCheckedRef.current = true;
    setAutoSaveChecked(true); // Сбрасываем флаг проверки
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isPanelOpen || !canvasCreated || !canvasRef) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (canvasRef.handleKeyDown) {
        canvasRef.handleKeyDown(e);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPanelOpen, canvasCreated, canvasRef]);

  // Добавить действие в историю
  const addToHistory = (action) => {
    setHistory(prev => [...prev, action]);
    setRedoStack([]); 
  };

  // Undo
  const handleUndo = () => {
    if (history.length === 0) return;
    const newHistory = [...history];
    const lastAction = newHistory.pop();
    setHistory(newHistory);
    setRedoStack(prev => [...prev, lastAction]);
    if (canvasRef && canvasRef.undo) {
      canvasRef.undo(); 
    }
  };

  const handleSelectTool = (tool) => {
    if (isPanelOpen) return;
    if (!canvasCreated && tool !== "new") return;
    if (tool === "undo") {
      handleUndo();
      return;
    }
    if (tool === "filter") {
      if (showGrid) {
        setShowGrid(false);
        setShowGridSettings(false);
        setActiveTool(null);
      } else {
        setShowGrid(true);
        setShowGridSettings(true);
        setActiveTool(tool);
      }
      return;
    }
    if (tool === "new") {
      setShowNewFileModal(true);
      setActiveTool(null);
      return;
    }
    if (tool === "clear") {
      handleClearCanvas();
      setActiveTool(null);
      return;
    }
    if (tool === "brush") {
      if (activeTool === "brush") {
        setActiveTool(null);
        return;
      } else {
        setShowBrushSettings(true);
        return;
      }
    }
    if (tool === "spray") {
      if (activeTool === "spray") {
        setActiveTool(null);
        return;
      } else {
        setShowSpraySettings(true);
        return;
      }
    }
    if (tool === "eraser") {
      if (activeTool === "eraser") {
        setActiveTool(null);
        return;
      } else {
        setShowEraserSettings(true);
        return;
      }
    }
    if (tool === "shape") {
      if (activeTool === "shape") {
        setActiveTool(null);
        return;
      } else {
        setShowShapeSettings(true);
        return;
      }
    }
    setActiveTool(tool);
  };

  const handleCreateNewFile = (width, height) => {
    // Очищаем все состояния для нового файла
    setCanvasSize({ width, height });
    setShowNewFileModal(false);
    setCanvasCreated(true);
    setActiveTool(null);
    setShowGrid(false);
    setHistory([]); // сбрасываем историю при новом файле
    setRedoStack([]);
    setIsNewFile(true); // Устанавливаем флаг нового файла
    setIsEditMode(false); // Выходим из режима редактирования
    
    // Очищаем автосохранение
    if (user) {
      localStorage.removeItem(`canvas_autosave_${user.uid}`);
      localStorage.removeItem(`canvas_saved_${user.uid}`);
    }
  };

  const handleCloseNewFileModal = () => {
    setShowNewFileModal(false);
    setActiveTool(null);
  };

  const handleClearCanvas = () => {
    // Очищаем все состояния
    setHistory([]); // сбрасываем историю
    setRedoStack([]);
    setIsNewFile(true); // Устанавливаем флаг нового файла для очистки
    setIsEditMode(false); // Выходим из режима редактирования
    
    // Очищаем автосохранение
    if (user) {
      localStorage.removeItem(`canvas_autosave_${user.uid}`);
      localStorage.removeItem(`canvas_saved_${user.uid}`);
    }
    
    // Через короткое время сбрасываем флаг isNewFile
    setTimeout(() => {
      setIsNewFile(false);
    }, 100);
  };

  const handleGridSettingsChange = (settings) => {
    setGridSettings(prev => ({ ...prev, ...settings }));
    setShowGridSettings(false);
    setActiveTool(null);
  };

  const handleCloseGridSettings = () => {
    setShowGridSettings(false);
    setShowGrid(false);
    setActiveTool(null);
  };

  const handleBrushSettingsChange = (settings) => {
    setBrushSettings(prev => ({ ...prev, ...settings }));
    setShowBrushSettings(false);
    setActiveTool("brush");
  };

  const handleCloseBrushSettings = () => {
    setShowBrushSettings(false);
    setActiveTool(null);
  };

  const handleSpraySettingsChange = (settings) => {
    setSpraySettings(prev => ({ ...prev, ...settings }));
    setShowSpraySettings(false);
    setActiveTool("spray");
  };

  const handleCloseSpraySettings = () => {
    setShowSpraySettings(false);
    setActiveTool(null);
  };

  const handleEraserSettingsChange = (settings) => {
    setEraserSettings(prev => ({ ...prev, ...settings }));
    setShowEraserSettings(false);
    setActiveTool("eraser");
  };

  const handleCloseEraserSettings = () => {
    setShowEraserSettings(false);
    setActiveTool(null);
  };

  const handleShapeSettingsChange = (settings) => {
    setShapeSettings(prev => ({ ...prev, ...settings }));
    setShowShapeSettings(false);
    setActiveTool("shape");
  };

  const handleCloseShapeSettings = () => {
    setShowShapeSettings(false);
    setActiveTool(null);
  };

  return (
    <FramesProvider>
      <DrawPageContent 
        editImage={editImage}
        editAnimation={editAnimation}
        user={user}
        t={t}
        isNewFile={isNewFile}
        autoSaveToRestore={autoSaveToRestore}
      />
      <LayoutWrapper>
        <ToolSidebar
          activeTool={activeTool}
          onSelectTool={handleSelectTool}
          canvasCreated={canvasCreated}
          disabled={isPanelOpen}
          isPanelOpen={isPanelOpen}
        />
        <MainContent>
        {!canvasCreated && (
          <CenteredTitle>
            CanvasJoy
          </CenteredTitle>
        )}
        {canvasCreated && (
          <>
            {showGridSettings && (
              <GridSettingsPanel
                settings={gridSettings}
                onChange={handleGridSettingsChange}
                onClose={handleCloseGridSettings}
              />
            )}
            {showBrushSettings && (
              <BrushSettingsPanel
                settings={brushSettings}
                onChange={handleBrushSettingsChange}
                onClose={handleCloseBrushSettings}
              />
            )}
            {showSpraySettings && (
              <SpraySettingsPanel
                settings={spraySettings}
                onChange={handleSpraySettingsChange}
                onClose={handleCloseSpraySettings}
              />
            )}
            {showEraserSettings && (
              <EraserSettingsPanel
                settings={eraserSettings}
                onChange={handleEraserSettingsChange}
                onClose={handleCloseEraserSettings}
              />
            )}
            {showShapeSettings && (
              <ShapeSettingsPanel
                settings={shapeSettings}
                onChange={handleShapeSettingsChange}
                onClose={handleCloseShapeSettings}
              />
            )}
            <CanvasArea
              width={canvasSize.width}
              height={canvasSize.height}
              showGrid={showGrid}
              gridStep={gridSettings.step}
              brushSettings={brushSettings}
              spraySettings={spraySettings}
              eraserSettings={eraserSettings}
              shapeSettings={shapeSettings}
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              onCanvasReady={setCanvasRef}
              addToHistory={addToHistory} // Передаем функцию для истории
              history={history} // Можно передать историю, если нужно
              editImage={isEditMode ? editImage : null} // Передаем данные для редактирования
              isNewFile={isNewFile} // Флаг создания нового файла
              autoSaveToRestore={autoSaveToRestore} // Данные автосохранения для восстановления
            />
          </>
        )}
        {showNewFileModal && (
          <NewFileModal
            onCreate={handleCreateNewFile}
            onClose={handleCloseNewFileModal}
            position="side"
          />
        )}
        </MainContent>
      </LayoutWrapper>
      
      {/* Модальное окно восстановления */}
      {confirmState.show && (
        <ConfirmModal
          title={confirmState.title}
          message={confirmState.message}
          confirmText={confirmState.confirmText}
          cancelText={confirmState.cancelText}
          onConfirm={handleRestoreAutoSave}
          onCancel={handleCancelAutoSave}
        />
      )}
      
      {/* Панель кадров анимации */}
      {canvasCreated && <MinimalFramesBar />}
    </FramesProvider>
  );
}



