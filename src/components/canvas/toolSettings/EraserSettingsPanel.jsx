//Настройки ластика
import React, { useState, useEffect } from "react";
import {
  SideModalWrapper,
  ModalBox,
  Form,
  InputLabel,
  Input,
  ButtonRow,
  Button,
  PanelTitle,
} from "./ToolSettingsStyles.js";
import { useTranslation } from "react-i18next";

export default function EraserSettingsPanel({ settings, onChange, onClose }) {
  const { t } = useTranslation();
  const [size, setSize] = useState(settings?.size || 20);

  useEffect(() => {
    if (settings) {
      setSize(settings.size || 20);
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onChange && onChange({ size: Number(size) });
  };

  return (
    <SideModalWrapper>
      <ModalBox>
        <PanelTitle>{t("eraserSettings", "Настройки ластика")}</PanelTitle>
        <Form onSubmit={handleSubmit}>
          <InputLabel>
            {t("size", "Размер ластика")}
            <Input
              type="range"
              min={5}
              max={100}
              step={1}
              value={size}
              onChange={e => setSize(e.target.value)}
            />
            <span style={{ marginLeft: 8 }}>{size}px</span>
          </InputLabel>
          <ButtonRow>
            {onClose && (
              <Button type="button" onClick={onClose}>
                {t("cancel", "Отмена")}
              </Button>
            )}
            <Button type="submit">{t("apply", "Применить")}</Button>
          </ButtonRow>
        </Form>
      </ModalBox>
    </SideModalWrapper>
  );
}



