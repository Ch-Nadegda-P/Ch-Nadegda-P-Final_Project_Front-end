// Страница восстановления пароля (Reset Password).
// Здесь реализована форма для отправки письма на сброс пароля, обработка ошибок, 
// переключение языка и модальные окна для ошибок и успешной отправки.

import { useForm } from "react-hook-form";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebase";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/auth/LanguageSwitcher";
import { useState } from "react";
import Loader from "../../components/auth/Loader";
import Modal from "../../components/auth/Modal";
import { getFirebaseErrorMessage } from "../../utils/getFirebaseErrorMessage";
import Logo from "../../components/auth/Logo";
import { useMediaQuery } from "react-responsive";
import {
  Wrapper,
  Centered,
  LogoWrapper,
  Form,
  TopRow,
  Input,
  Button,
  Text,
  Error,
} from "./AuthSharedStyles";

export default function ResetPasswordPage() {
  // Хук для работы с формой и валидацией
  const { register: formRegister, handleSubmit, formState: { errors }, reset } = useForm();

  // Хук для мультиязычности
  const { t } = useTranslation();

  // Состояния для загрузки, ошибок, успешной отправки и модалок
  const [loading, setLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  // Для перехода между страницами
  const navigate = useNavigate();

  // Проверка, мобильное ли устройство (для адаптивного логотипа)
  const isMobile = useMediaQuery({ maxWidth: 600 });

  // Обработка отправки формы
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Отправка письма для сброса пароля через Firebase
      await sendPasswordResetEmail(auth, data.email);
      setSentEmail(data.email); // Сохраняем email для показа в модалке
      setIsSuccessOpen(true);
      reset();
    } catch (error) {
      // Обработка ошибок отправки
      setModalError(getFirebaseErrorMessage(error, t));
      setIsModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  // Закрытие модального окна ошибки
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalError("");
  };

  // Закрытие модального окна успеха и переход на страницу входа
  const handleCloseSuccess = () => {
    setIsSuccessOpen(false);
    navigate("/login");
  };

  return (
    <Wrapper>
      {/* Логотип приложения */}
      <LogoWrapper>
        <Logo mobile={isMobile} />
      </LogoWrapper>

      <Centered>
        {loading ? (
          // Показать лоадер во время отправки запроса
          <Loader />
        ) : (
          // Форма восстановления пароля
          <Form onSubmit={handleSubmit(onSubmit)} autoComplete="off" noValidate>
            {/* Скрытые инпуты для предотвращения автозаполнения браузером */}
            <input
              type="text"
              name="fakeusernameremembered"
              autoComplete="username"
              style={{ display: "none" }}
            />
            <input
              type="password"
              name="fakepasswordremembered"
              autoComplete="new-password"
              style={{ display: "none" }}
            />

            {/* Верхняя строка: переключатель языка */}
            <TopRow>
              <LanguageSwitcher />
            </TopRow>

            {/* Поле email */}
            <Input
              {...formRegister("email", {
                required: t("validation.required"),
                pattern: {
                  value: /^[^@]+@[^@]+\.[^@]+$/,
                  message: t("validation.email"),
                },
              })}
              type="email"
              name="email"
              placeholder={t("reset.email")}
              autoComplete="username"
            />
            <Error>{errors.email && errors.email.message}</Error>

            {/* Кнопка отправки */}
            <Button type="submit">{t("reset.submit")}</Button>

            {/* Ссылка на страницу входа */}
            <Text>
              <Link to="/login">{t("reset.back")}</Link>
            </Text>
          </Form>
        )}
      </Centered>

      {/* Модальное окно для вывода ошибок */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={t("password.error")}
        buttonText={t("reset.back")}
      >
        {modalError}
      </Modal>

      {/* Модальное окно для успешной отправки письма */}
      <Modal
        isOpen={isSuccessOpen}
        onClose={handleCloseSuccess}
        title={t("reset.success")}
        buttonText={t("reset.back")}
      >
        {t("reset.sent_to", { email: sentEmail })}
      </Modal>
    </Wrapper>
  );
}

