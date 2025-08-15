// Страница входа пользователя (Login).
// Здесь реализована форма авторизации, обработка ошибок, переключение языка, 
// показ/скрытие пароля и модальное окно ошибок.

import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { auth } from "../../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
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

export default function LoginPage() {
  // Хук для работы с формой и валидацией
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // Хук для мультиязычности
  const { t } = useTranslation();

  // Для перехода между страницами
  const navigate = useNavigate();

  // Состояния для загрузки, ошибок и модалки
  const [loading, setLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Состояние для показа/скрытия пароля
  const [showPassword, setShowPassword] = useState(false);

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
      // Вход через Firebase
      await signInWithEmailAndPassword(auth, data.email, data.password);
      reset();
      navigate("/canvas"); // Перенаправление на защищённую страницу после входа
    } catch (error) {
      // Обработка ошибок авторизации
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

  return (
    <Wrapper>
      {/* Логотип приложения */}
      <LogoWrapper>
        <Logo mobile={isMobile} />
      </LogoWrapper>

      <Centered>
        {loading ? (
          // Показать лоадер во время входа
          <Loader />
        ) : (
          // Форма входа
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
              placeholder={t("login.email")}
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
                placeholder={t("login.password")}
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

            {/* Кнопка входа */}
            <Button type="submit">{t("login.submit")}</Button>

            {/* Ссылки на регистрацию и восстановление пароля */}
            <Text>
              {t("login.no_account")} <Link to="/register">{t("login.register")}</Link>
            </Text>
            <Text>
              <Link to="/reset-password">{t("login.forgot")}</Link>
            </Text>
          </Form>
        )}
      </Centered>

      {/* Модальное окно для вывода ошибок авторизации */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={t("password.error")}
        buttonText={t("reset.back")}
      >
        {modalError}
      </Modal>
    </Wrapper>
  );
}







