// Сервис для работы с imgbb.com API для загрузки изображений

const IMGBB_API_KEY = '227c5c23eddcfbaa6ddf0c91de8c701d';
const IMGBB_API_URL = 'https://api.imgbb.com/1/upload';

/**
 * Загружает изображение в imgbb
 * @param {string} base64Image - base64 строка изображения без префикса data:image/...
 * @param {string} name - имя файла
 * @returns {Promise<object>} - объект с данными загруженного изображения
 */
export const uploadToImgbb = async (base64Image, name = 'canvas-image') => {
  try {
    const formData = new FormData();
    formData.append('key', IMGBB_API_KEY);
    formData.append('image', base64Image);
    formData.append('name', name);

    const response = await fetch(IMGBB_API_URL, {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error?.message || 'Upload failed');
    }

    return {
      id: result.data.id,
      title: result.data.title,
      url: result.data.url,
      display_url: result.data.display_url,
      thumb: result.data.thumb,
      delete_url: result.data.delete_url,
      size: result.data.size
    };
  } catch (error) {

    throw error;
  }
};

/**
 * Конвертирует canvas в base64 без префикса data:image/...
 * @param {HTMLCanvasElement} canvas - элемент canvas
 * @param {string} format - формат изображения (jpeg, png)
 * @param {number} quality - качество для jpeg (0-1)
 * @returns {string} - base64 строка без префикса
 */
export const canvasToBase64 = (canvas, format = 'png', quality = 0.9) => {
  const dataURL = canvas.toDataURL(`image/${format}`, quality);
  return dataURL.split(',')[1]; // Убираем префикс data:image/...;base64,
};

/**
 * Конвертирует Fabric.js canvas в base64 без префикса
 * @param {fabric.Canvas} fabricCanvas - Fabric.js canvas
 * @param {string} format - формат изображения (jpeg, png)
 * @param {number} quality - качество для jpeg (0-1)
 * @returns {string} - base64 строка без префикса
 */
export const fabricCanvasToBase64 = (fabricCanvas, format = 'png', quality = 0.9) => {
  const dataURL = fabricCanvas.toDataURL({
    format: format,
    quality: quality,
    multiplier: 1
  });
  return dataURL.split(',')[1]; // Убираем префикс data:image/...;base64,
};
