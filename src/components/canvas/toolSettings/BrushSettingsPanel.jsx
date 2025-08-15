// Панель настроек кисти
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

export default function BrushSettingsPanel({ settings, onChange, onClose }) {
  const { t } = useTranslation();
  const [color, setColor] = useState(settings?.color || "#000000");
  const [opacity, setOpacity] = useState(settings?.opacity ?? 1);
  const [size, setSize] = useState(settings?.size || 10);

  useEffect(() => {
    if (settings) {
      setColor(settings.color || "#000000");
      setOpacity(settings.opacity ?? 1);
      setSize(settings.size || 10);
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onChange &&
      onChange({
        color,
        opacity: Number(opacity),
        size: Number(size),
      });
  };

  return (
    <SideModalWrapper>
      <ModalBox>
        <PanelTitle>{t("brushSettings", "Настройки кисти")}</PanelTitle>
        <Form onSubmit={handleSubmit}>
          <InputLabel>
            {t("color", "Цвет")}
            <Input
              type="color"
              value={color}
              onChange={e => setColor(e.target.value)}
              style={{ width: 48, height: 32, padding: 0, border: "none", background: "none" }}
            />
          </InputLabel>
          
          <InputLabel>
            {t("opacity", "Непрозрачность")}
            <Input
              type="range"
              min={0.05}
              max={1}
              step={0.01}
              value={opacity}
              onChange={e => setOpacity(e.target.value)}
            />
            <span style={{ marginLeft: 8 }}>{Math.round(opacity * 100)}%</span>
          </InputLabel>
          
          <InputLabel>
            {t("size", "Размер кисти")}
            <Input
              type="range"
              min={1}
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
