// AppRoutes — маршрутизация приложения.
// Здесь определяются все страницы (роуты), приватные маршруты и логика выхода из аккаунта.

import React from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import NewPasswordPage from "./pages/auth/NewPasswordPage";
import PrivateRoute from "./components/auth/PrivateRoute";
import AppLayout from "./pages/canvas/AppLayout";
import DrawPage from "./pages/canvas/DrawPage";
import AnimationPage from "./pages/canvas/AnimationPage";
import GalleryPage from "./pages/canvas/GalleryPage";
import { getAuth, signOut } from "firebase/auth";

// AppRoutes — основной компонент маршрутизации приложения.
export default function AppRoutes() {
  const navigate = useNavigate();

  // handleLogout — функция выхода из аккаунта.
  // После выхода происходит редирект на страницу логина.
  const handleLogout = async () => {
    const auth = getAuth();
    try {
      await signOut(auth);
      navigate("/login");
    } catch (e) {
      alert("Ошибка выхода: " + e.message);
    }
  };

  return (
    <Routes>
      {/* Публичные маршруты (регистрация, логин, восстановление пароля) */}
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/new-password" element={<NewPasswordPage />} />

      {/* Приватные маршруты — доступны только авторизованным пользователям */}
      <Route
        path="/draw"
        element={
          <PrivateRoute>
            <AppLayout onLogout={handleLogout}>
              <DrawPage />
            </AppLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/animation"
        element={
          <PrivateRoute>
            <AppLayout onLogout={handleLogout}>
              <AnimationPage />
            </AppLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/gallery"
        element={
          <PrivateRoute>
            <AppLayout onLogout={handleLogout}>
              <GalleryPage />
            </AppLayout>
          </PrivateRoute>
        }
      />

      {/* Главная страница — редирект на /draw */}
      <Route path="/" element={<Navigate to="/draw" />} />

      {/* Несуществующие пути — редирект на /draw */}
      <Route path="*" element={<Navigate to="/draw" />} />
    </Routes>
  );
}


