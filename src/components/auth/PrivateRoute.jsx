// Компонент для защиты приватных маршрутов (только для авторизованных пользователей)

import { useAuthState } from "react-firebase-hooks/auth"; // Хук для отслеживания состояния авторизации пользователя
import { auth } from "../../firebase"; // Экземпляр Firebase Auth
import { Navigate } from "react-router-dom"; // Для перенаправления на другую страницу
import Loader from "./Loader"; // Крутилка для отображения загрузки

// Компонент-обёртка для приватных маршрутов
export default function PrivateRoute({ children }) {
  // Получает пользователя и статус загрузки через хук
  const [user, loading] = useAuthState(auth);

  // Пока идёт проверка авторизации — показывает крутилку
  if (loading) return <Loader />;

  // Если пользователь не авторизован — перенаправляет на страницу входа
  if (!user) return <Navigate to="/login" />;

  // Если пользователь авторизован — показывает дочерние компоненты (приватную страницу)
  return children;
}




