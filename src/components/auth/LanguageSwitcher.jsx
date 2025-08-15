// Компонент для переключения языка приложения
import { useTranslation } from "react-i18next";
import styled from "styled-components";

// Стилизованный контейнер для кнопок языков
const Switcher = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 40px;
  @media (max-width: 600px) {
    margin-bottom: 10px;
  }
`;

// Стилизованная кнопка для выбора языка
const LangButton = styled.button`
  color: #5c5c5e;
  padding: 0.7em 1.7em;
  font-size: 10px;
  border-radius: 0.5em;
  background: ${({ $active }) => ($active ? "#9cb0d6" : "#ffd6e0")};
  cursor: pointer;
  border: 1px solid #e8e8e8;
  transition: background 0.2s, color 0.2s, filter 0.2s;
  box-shadow: none;
  font-family: 'Montserrat', Arial, sans-serif;
  font-weight: 600;
  &:hover {
    filter: brightness(0.92);
  }
  &:active {
    filter: brightness(0.85);
    color: #666;
  }
`;

// Основной компонент переключателя языка
export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const changeLang = (lng) => {
    i18n.changeLanguage(lng);
  };
  return (
    <Switcher>
      <LangButton
        type="button"
        $active={i18n.language === "ru"}
        onClick={() => changeLang("ru")}
      >
        RU
      </LangButton>
      <LangButton
        type="button"
        $active={i18n.language === "en"}
        onClick={() => changeLang("en")}
      >
        EN
      </LangButton>
    </Switcher>
  );
}






