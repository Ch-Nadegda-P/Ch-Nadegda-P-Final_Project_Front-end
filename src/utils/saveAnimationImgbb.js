//Сохранение анимации
import { uploadToImgbb, fabricCanvasToBase64 } from '../services/imgbbService.js';
import { fabric } from 'fabric';

/**
 * Сохраняет анимацию локально без загрузки на imgbb
 * @param {Array} frames - массив кадров анимации
 * @param {string} title - название анимации
 * @param {number} speed - скорость анимации
 * @param {File} audioFile - файл аудио 
 * @param {string} userId - ID пользователя
 * @param {boolean} isLooping - настройка зацикливания 
 * @returns {Promise<Object>} - данные сохраненной анимации
 */
export async function saveAnimationLocal(frames, title, speed = 500, audioFile = null, userId, isLooping = true) {
  if (!frames || frames.length === 0) {
    throw new Error('Нет кадров для сохранения');
  }

  // Валидируем все кадры
  const validFrames = [];
  const invalidFrames = [];
  
  for (let i = 0; i < frames.length; i++) {
    if (validateFrame(frames[i], i)) {
      validFrames.push(frames[i]);
    } else {
      invalidFrames.push({ index: i, frame: frames[i] });
    }
  }

  if (validFrames.length === 0) {
    const errorDetails = invalidFrames.map(f => `Кадр ${f.index + 1}: невалидные данные`).join('; ');
    throw new Error(`Все кадры невалидны. Ошибки: ${errorDetails}`);
  }

  // Создаем превью из первого кадра
  let previewUrl = null;
  if (validFrames[0] && validFrames[0].canvasData) {
    try {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 200; // Маленький размер для превью
      tempCanvas.height = 150;
      const tempFabricCanvas = new fabric.StaticCanvas(tempCanvas);
      
      await new Promise((resolve, reject) => {
        tempFabricCanvas.loadFromJSON(validFrames[0].canvasData, () => {
          try {
            previewUrl = tempFabricCanvas.toDataURL('image/png');
            tempFabricCanvas.dispose();
            resolve();
          } catch (error) {
            tempFabricCanvas.dispose();
            reject(error);
          }
        });
        setTimeout(() => reject(new Error('Timeout')), 5000);
      });
    } catch (error) {
      console.warn('Не удалось создать превью:', error);
    }
  }

  // Сохраняем в localStorage
  if (!userId) {
    throw new Error('Необходим ID пользователя для сохранения анимации');
  }
  
  const userAnimationsKey = `myAnimations_${userId}`;
  const animations = JSON.parse(localStorage.getItem(userAnimationsKey) || "[]");
  
  const animationData = {
    id: Date.now(),
    title,
    frames: validFrames.map((frame, index) => ({
      index: index,
      canvasData: frame.canvasData,
      thumbnail: frame.thumbnail || previewUrl,
      timestamp: frame.timestamp || Date.now()
    })),
    frameCount: validFrames.length,
    speed,
    previewUrl,
    createdAt: new Date().toISOString(),
    hasAudio: !!audioFile,
    audioName: audioFile ? audioFile.name : null,
    userId: userId,
    isLooping: isLooping,
    savedLocally: true, // Флаг локального сохранения
    invalidFrames: invalidFrames.length > 0 ? invalidFrames : undefined
  };

  animations.unshift(animationData);
  localStorage.setItem(userAnimationsKey, JSON.stringify(animations));

  return animationData;
}



/**
 * Проверяет валидность данных кадра
 * @param {Object} frame - кадр для проверки
 * @param {number} index - индекс кадра
 * @returns {boolean} - true если кадр валиден
 */
function validateFrame(frame, index) {
  if (!frame) {
    console.error(`Кадр ${index + 1}: кадр отсутствует`);
    return false;
  }

  if (frame.canvasData) {
    try {
      // Проверяем, что canvasData можно распарсить
      const canvasData = typeof frame.canvasData === 'string' 
        ? JSON.parse(frame.canvasData) 
        : frame.canvasData;
      
      if (!canvasData || typeof canvasData !== 'object') {
        console.error(`Кадр ${index + 1}: невалидные данные canvasData`);
        return false;
      }

      // Проверяем наличие основных полей
      if (!canvasData.objects || !Array.isArray(canvasData.objects)) {
        console.error(`Кадр ${index + 1}: отсутствует массив objects в canvasData`);
        return false;
      }

      return true;
    } catch (error) {
      console.error(`Кадр ${index + 1}: ошибка парсинга canvasData:`, error);
      return false;
    }
  }

  if (frame.imageData) {
    // Проверяем imageData
    if (typeof frame.imageData !== 'string' && !(frame.imageData instanceof ArrayBuffer)) {
      console.error(`Кадр ${index + 1}: невалидный формат imageData`);
      return false;
    }
    return true;
  }

  console.error(`Кадр ${index + 1}: отсутствуют данные (canvasData или imageData)`);
  return false;
}

/**
 * Сохраняет анимацию через imgbb и в localStorage
 * @param {Array} frames - массив кадров анимации
 * @param {string} title - название анимации
 * @param {number} speed - скорость анимации
 * @param {File} audioFile - файл аудио 
 * @param {string} userId - ID пользователя
 * @param {boolean} isLooping - настройка зацикливания 
 * @returns {Promise<void>}
 */
export async function saveAnimationImgbb(frames, title, speed = 500, audioFile = null, userId, isLooping = true) {
  if (!frames || frames.length === 0) {
    throw new Error('Нет кадров для сохранения');
  }

  // Валидируем все кадры перед обработкой
  const validFrames = [];
  const invalidFrames = [];
  
  for (let i = 0; i < frames.length; i++) {
    if (validateFrame(frames[i], i)) {
      validFrames.push(frames[i]);
    } else {
      invalidFrames.push({ index: i, frame: frames[i] });
    }
  }

  if (validFrames.length === 0) {
    const errorDetails = invalidFrames.map(f => `Кадр ${f.index + 1}: невалидные данные`).join('; ');
    throw new Error(`Все кадры невалидны. Ошибки: ${errorDetails}`);
  }

  if (invalidFrames.length > 0) {
    console.warn(`Пропущено ${invalidFrames.length} невалидных кадров из ${frames.length} общих`);
  }

  // 1. Загружаем каждый кадр на imgbb
  const uploadedFrames = [];
  const failedFrames = [];
  
  for (let i = 0; i < validFrames.length; i++) {
    const frame = validFrames[i];
    const originalIndex = frames.indexOf(frame); // Сохраняем оригинальный индекс
    console.log(`Обрабатываем кадр ${originalIndex + 1}/${frames.length}:`, { 
      hasCanvasData: !!frame.canvasData, 
      hasImageData: !!frame.imageData 
    });
    
    // Преобразуем кадр в base64
    let base64Data;
    if (frame.canvasData) {
      // Создаем временный canvas для рендера
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 800;
      tempCanvas.height = 600;
      const tempFabricCanvas = new fabric.StaticCanvas(tempCanvas); 
      
      try {
        await new Promise((resolve, reject) => {
          tempFabricCanvas.loadFromJSON(frame.canvasData, () => {
            try {
              base64Data = fabricCanvasToBase64(tempFabricCanvas);
              tempFabricCanvas.dispose(); // освобождаем память
              resolve();
            } catch (error) {
              tempFabricCanvas.dispose();
              reject(new Error(`Ошибка конвертации кадра ${originalIndex + 1}: ${error.message}`));
            }
          });
          setTimeout(() => reject(new Error(`Таймаут загрузки кадра ${originalIndex + 1}`)), 10000); // Увеличиваем таймаут до 10 секунд
        });
      } catch (error) {
        console.error(`Ошибка обработки кадра ${originalIndex + 1}:`, error);
        failedFrames.push({ index: originalIndex, error: error.message });
        continue;
      }
    } else if (frame.imageData) {
      // Если есть готовые данные изображения
      try {
        base64Data = typeof frame.imageData === 'string' 
          ? frame.imageData.split(',')[1] 
          : frame.imageData;
      } catch (error) {
        console.error(`Ошибка обработки imageData кадра ${originalIndex + 1}:`, error);
        failedFrames.push({ index: originalIndex, error: `Ошибка обработки imageData: ${error.message}` });
        continue;
      }
    } else {
      console.warn(`Кадр ${originalIndex + 1} не содержит данных для сохранения`);
      failedFrames.push({ index: originalIndex, error: 'Кадр не содержит данных для сохранения' });
      continue;
    }

    try {
      console.log(`Загружаем кадр ${originalIndex + 1} на imgbb...`);
      const uploadResult = await uploadToImgbb(base64Data, `${title}-frame-${originalIndex + 1}`);
      uploadedFrames.push({
        index: originalIndex,
        id: uploadResult.id,
        url: uploadResult.url,
        display_url: uploadResult.display_url,
        thumb: uploadResult.thumb
      });
      console.log(`Кадр ${originalIndex + 1} успешно загружен`);

    } catch (error) {
      console.error(`Ошибка загрузки кадра ${originalIndex + 1} на imgbb:`, error);
      
      
      if (error.message.includes('Rate limit') || error.message.includes('rate limit')) {
        console.log('Обнаружен лимит imgbb, выбрасываем исключение');
        
        throw new Error(`Rate limit reached: ${error.message}`);
      }
      
      failedFrames.push({ index: originalIndex, error: `Ошибка загрузки на imgbb: ${error.message}` });
      throw new Error(`Не удалось загрузить кадр ${originalIndex + 1}: ${error.message}`);
    }
  }

  // Проверяем, есть ли успешно загруженные кадры
  if (uploadedFrames.length === 0) {
    const errorDetails = failedFrames.map(f => `Кадр ${f.index + 1}: ${f.error}`).join('; ');
    throw new Error(`Не удалось загрузить ни одного кадра. Ошибки: ${errorDetails}`);
  }

  // Если есть неудачные кадры, но есть успешные, предупреждаем
  if (failedFrames.length > 0) {
    console.warn(`Успешно загружено ${uploadedFrames.length} из ${validFrames.length} валидных кадров. Неудачные кадры:`, failedFrames);
  }

  // 2. Создаем превью (первый кадр)
  const previewUrl = uploadedFrames.length > 0 ? uploadedFrames[0].display_url : null;

  // 3. Сохраняем метаданные анимации в localStorage для конкретного пользователя
  if (!userId) {
    throw new Error('Необходим ID пользователя для сохранения анимации');
  }
  
  const userAnimationsKey = `myAnimations_${userId}`;
  const animations = JSON.parse(localStorage.getItem(userAnimationsKey) || "[]");
  
  const animationData = {
    id: Date.now(),
    title,
    frames: uploadedFrames,
    frameCount: uploadedFrames.length,
    speed,
    previewUrl,
    createdAt: new Date().toISOString(),
    hasAudio: !!audioFile,
    audioName: audioFile ? audioFile.name : null,
    userId: userId, // добавляем ID пользователя
    isLooping: isLooping, // добавляем настройку зацикливания
    failedFrames: failedFrames.length > 0 ? failedFrames : undefined, // добавляем информацию о неудачных кадрах
    invalidFrames: invalidFrames.length > 0 ? invalidFrames : undefined // добавляем информацию о невалидных кадрах
  };

  animations.unshift(animationData);
  localStorage.setItem(userAnimationsKey, JSON.stringify(animations));

  return animationData;
}

