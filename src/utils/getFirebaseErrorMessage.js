// Файл содержит функцию для отображения ошибок Firebase на нужном языке.

export function getFirebaseErrorMessage(error, t) {
  // Если ошибка не передана или у неё нет кода — возвращаем перевод "ошибка по умолчанию"
  if (!error || !error.code) return t("firebase_errors.default");

  // Формируем ключ для поиска перевода ошибки, например: "firebase_errors/auth/user-not-found"
  const key = `firebase_errors.${error.code}`;

  // Получает перевод по ключу
  const translation = t(key);

  // Если перевод найден — возвращает его, иначе возвращает перевод "ошибка по умолчанию"
  return translation !== key ? translation : t("firebase_errors.default");
}
