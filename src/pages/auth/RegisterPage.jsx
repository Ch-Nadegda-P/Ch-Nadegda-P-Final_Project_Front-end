// Страница регистрации пользователя (Register).
// Здесь реализована форма регистрации, обработка ошибок, показ/скрытие пароля, 
// переключение языка и модальные окна для ошибок и успешной регистрации.

import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { auth } from "../../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/auth/LanguageSwitcher";
import Loader from "../../components/auth/Loader";
import Modal from "../../components/auth/Modal";
import { getFirebaseErrorMessage } from "../../utils/getFirebaseErrorMessage";
import { FiEye, FiEyeOff } from "react-icons/fi";
import Logo from "../../components/auth/Logo";
import { useMediaQuery } from "react-responsive";
import {
  Wrapper,
  Centered,
  LogoWrapper,
  Form,
  TopRow,
  InputWrapper,
  Input,
  EyeButton,
  Button,
  Text,
  Error,
} from "./AuthSharedStyles";

export default function RegisterPage() {
  // Хук для работы с формой и валидацией
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // Хук для мультиязычности
  const { t } = useTranslation();

  // Для перехода между страницами
  const navigate = useNavigate();

  // Состояния для загрузки, ошибок, успешной регистрации и модалок
  const [loading, setLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [modalSuccess, setModalSuccess] = useState("");
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);

  // Проверка, мобильное ли устройство (для адаптивного логотипа)
  const isMobile = useMediaQuery({ maxWidth: 600 });

  // Сброс формы при каждом монтировании компонента
  useEffect(() => {
    reset();
  }, [reset]);

  // Обработка отправки формы
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Регистрация пользователя через Firebase
      await createUserWithEmailAndPassword(auth, data.email, data.password);
      setModalSuccess(t("register.success")); // Сообщение об успешной регистрации
      setIsSuccessOpen(true);
      reset();
    } catch (error) {
      // Обработка ошибок регистрации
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
    setModalSuccess("");
    reset();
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
          // Показать лоадер во время регистрации
          <Loader />
        ) : (
          // Форма регистрации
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
              {...register("email", {
                required: t("validation.required"),
                pattern: {
                  value: /^[^@]+@[^@]+\.[^@]+$/,
                  message: t("validation.email"),
                },
              })}
              type="email"
              name="email"
              placeholder={t("register.email")}
              autoComplete="username"
            />
            <Error>{errors.email && errors.email.message}</Error>

            {/* Поле password с кнопкой показать/скрыть */}
            <InputWrapper>
              <Input
                {...register("password", {
                  required: t("validation.required"),
                  minLength: {
                    value: 6,
                    message: t("validation.password_min"),
                  },
                })}
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder={t("register.password")}
                autoComplete="new-password"
              />
              <EyeButton
                type="button"
                tabIndex={-1}
                aria-label={showPassword ? t("hide_password") : t("show_password")}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </EyeButton>
            </InputWrapper>
            <Error>{errors.password && errors.password.message}</Error>

            {/* Кнопка регистрации */}
            <Button type="submit">{t("register.submit")}</Button>

            {/* Ссылка на страницу входа */}
            <Text>
              {t("register.already")} <Link to="/login">{t("register.login")}</Link>
            </Text>
          </Form>
        )}
      </Centered>

      {/* Модальное окно для вывода ошибок регистрации */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={t("password.error")}
        buttonText={t("reset.back")}
      >
        {modalError}
      </Modal>

      {/* Модальное окно для успешной регистрации */}
      <Modal
        isOpen={isSuccessOpen}
        onClose={handleCloseSuccess}
        title={t("register.success")}
        buttonText={t("reset.back")}
      >
        {modalSuccess}
      </Modal>
    </Wrapper>
  );
}












