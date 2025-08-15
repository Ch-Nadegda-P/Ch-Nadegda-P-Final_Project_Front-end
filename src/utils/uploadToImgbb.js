//Загрузка на imgbb
export async function uploadToImgbb(file, apiKey) {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) throw new Error('Ошибка загрузки на imgbb');
  const data = await res.json();
  return data.data.url; // ссылка на картинку
}
