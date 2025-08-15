//Новый пароль
import { useForm } from "react-hook-form";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../../firebase";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/auth/LanguageSwitcher";
import { useEffect, useState } from "react";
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

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function NewPasswordPage() {
  const { register: formRegister, handleSubmit, formState: { errors }, reset, setValue } = useForm();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [modalError, setModalError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [codeValid, setCodeValid] = useState(true);
  const navigate = useNavigate();
  const query = useQuery();
  const oobCode = query.get("oobCode");

  const isMobile = useMediaQuery({ maxWidth: 600 });

  useEffect(() => {
    if (!oobCode) {
      setCodeValid(false);
      setLoading(false);
      return;
    }
    verifyPasswordResetCode(auth, oobCode)
      .then(email => {
        setResetEmail(email);
        setCodeValid(true);
        setLoading(false);
      })
      .catch(() => {
        setCodeValid(false);
        setLoading(false);
      });
  }, [oobCode]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, data.newPassword);
      setIsSuccessOpen(true);
      reset();
    } catch (error) {
      setModalError(getFirebaseErrorMessage(error, t));
      setIsModalOpen(true);
      setValue("newPassword", "");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalError("");
  };

  const handleCloseSuccess = () => {
    setIsSuccessOpen(false);
    navigate("/login");
  };

  if (!oobCode || !codeValid) {
    return (
      <Wrapper>
        <LogoWrapper>
          <Logo mobile={isMobile} />
        </LogoWrapper>
        <Centered>
          <Modal
            isOpen={true}
            onClose={() => navigate("/login")}
            title={t("password.error")}
            buttonText={t("reset.back")}
          >
            {t("password.invalid_code")}
          </Modal>
        </Centered>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <LogoWrapper>
        <Logo mobile={isMobile} />
      </LogoWrapper>
      <Centered>
        {loading ? (
          <Loader />
        ) : (
          <Form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
            <TopRow>
              <LanguageSwitcher />
            </TopRow>
            {resetEmail && (
              <Text>
                {t("password.new_password_for", { email: resetEmail })}
              </Text>
            )}
            <input
              type="text"
              name="fakeusernameremembered"
              autoComplete="username"
              style={{ display: "none" }}
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              type="password"
              name="fakepasswordremembered"
              autoComplete="new-password"
              style={{ display: "none" }}
              tabIndex={-1}
              aria-hidden="true"
            />
            <InputWrapper>
              <Input
                {...formRegister("newPassword", {
                  required: t("validation.required"),
                  minLength: {
                    value: 6,
                    message: t("validation.password_min"),
                  },
                })}
                type={showPassword ? "text" : "password"}
                name="newPassword"
                placeholder={t("password.new_password")}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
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
            <Error>{errors.newPassword && errors.newPassword.message}</Error>
            <Button type="submit">{t("password.save")}</Button>
            <Text>
              <Link to="/login">{t("reset.back")}</Link>
            </Text>
          </Form>
        )}
      </Centered>
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={t("password.error")}
        buttonText={t("reset.back")}
      >
        {modalError}
      </Modal>
      <Modal
        isOpen={isSuccessOpen}
        onClose={handleCloseSuccess}
        title={t("password.changed")}
        buttonText={t("reset.back")}
      >
        {t("password.changed_text")}
      </Modal>
    </Wrapper>
  );
}





