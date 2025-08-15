// Файл настраивает подключение к Firebase и экспортирует основные сервисы.

import { initializeApp } from "firebase/app";           // Функция для инициализации приложения Firebase
import { getAuth } from "firebase/auth";                // Сервис аутентификации (логин, регистрация и т.д.)
import { getFirestore } from "firebase/firestore";      // Сервис базы данных Firestore
import { getStorage } from "firebase/storage";          // Сервис для хранения файлов (например, изображений)

// Конфигурация проекта Firebase (получается в консоли Firebase)
const firebaseConfig = {
  apiKey: "AIzaSyBbRr9hwty0zVzuXA6hTbN8W8A9OSjSaSM",
  authDomain: "canvasjoy-b51f5.firebaseapp.com",
  projectId: "canvasjoy-b51f5",
  storageBucket: "canvasjoy-b51f5.appspot.com",
  messagingSenderId: "173686832501",
  appId: "1:173686832501:web:c1a18446d80c2fde68a73c",
  measurementId: "G-SN8B0GGW3V"
};

// Инициализация приложения Firebase с моей конфигурацией
const app = initializeApp(firebaseConfig);

// Экспортирует сервисы, чтобы использовать их в других файлах приложения
export const auth = getAuth(app);         // Аутентификация
export const db = getFirestore(app);      // Firestore (база данных)
export const storage = getStorage(app);   // Storage (хранение файлов)







