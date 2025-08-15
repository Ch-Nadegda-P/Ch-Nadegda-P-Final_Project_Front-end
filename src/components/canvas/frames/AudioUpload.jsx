//Загрузка аудио  
import React, { useRef } from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';

const AudioContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
`;

const AudioButton = styled.button`
  background: #7e9cd7;
  border: none;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(126, 156, 215, 0.3);
  
  &:hover {
    background: #6a8bc4;
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(126, 156, 215, 0.4);
  }
`;

const AudioInfo = styled.div`
  font-size: 12px;
  color: #393d54;
  font-weight: 600;
  flex: 1;
`;

const RemoveButton = styled.button`
  background: #bfc5e0;
  border: none;
  color: #393d54;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s;
  
  &:hover {
    background: #a8b4d6;
    transform: translateY(-1px);
  }
`;

export default function AudioUpload({ audio, onAudioChange }) {
  const { t } = useTranslation();
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Проверяем что это аудио файл
    if (!file.type.startsWith('audio/')) {
      alert(t('audio.selectFileError'));
      return;
    }

    // Создаем URL для файла
    const audioUrl = URL.createObjectURL(file);
    
    onAudioChange({
      file: file,
      url: audioUrl,
      name: file.name,
      duration: null // будет заполнено позже
    });

    // Сбрасываем input
    event.target.value = '';
  };

  const handleRemoveAudio = () => {
    if (audio && audio.url) {
      URL.revokeObjectURL(audio.url);
    }
    onAudioChange(null);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <AudioContainer>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />
      
      {!audio ? (
        <AudioButton onClick={handleButtonClick}>
          📂 Добавить звук
        </AudioButton>
      ) : (
        <>
          <AudioInfo>
            🎵 {audio.name}
          </AudioInfo>
          <RemoveButton onClick={handleRemoveAudio}>
            {t('audio.deleteButton')}
          </RemoveButton>
        </>
      )}
    </AudioContainer>
  );
}
