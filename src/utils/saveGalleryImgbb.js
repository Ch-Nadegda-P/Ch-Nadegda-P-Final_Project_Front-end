//Сохранение в галерею
const IMGBB_API_KEY = "227c5c23eddcfbaa6ddf0c91de8c701d"; // Мой API-ключ с https://api.imgbb.com/

// Сохраняет работу на imgbb и в localStorage
export async function saveWorkImgbb(dataUrl, title) {
  // 1. Загружаем на imgbb
  const formData = new FormData();
  formData.append("image", dataUrl.split(",")[1]);
  formData.append("name", title);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
    method: "POST",
    body: formData,
  });
  const json = await res.json();
  if (!json.success) throw new Error("Ошибка загрузки на imgbb");

  // 2. Сохраняем ссылку и метаданные в localStorage
  const works = JSON.parse(localStorage.getItem("myWorks") || "[]");
  works.unshift({
    id: Date.now(),
    title,
    imageUrl: json.data.display_url,
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem("myWorks", JSON.stringify(works));
}
