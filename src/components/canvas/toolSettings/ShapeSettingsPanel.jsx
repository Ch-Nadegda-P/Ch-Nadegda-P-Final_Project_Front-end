// Панель настроек фигур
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

const SHAPES = [
  { key: "rect" },
  { key: "circle" },
  { key: "triangle" },
];

export default function ShapeSettingsPanel({ settings, onChange, onClose }) {
  const { t } = useTranslation();
  const [shape, setShape] = useState(settings?.shape || "rect");
  const [color, setColor] = useState(settings?.color || "#000000");
  const [opacity, setOpacity] = useState(settings?.opacity ?? 1);

  useEffect(() => {
    if (settings) {
      setShape(settings.shape || "rect");
      setColor(settings.color || "#000000");
      setOpacity(settings.opacity ?? 1);
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onChange &&
      onChange({
        shape,
        color,
        opacity: Number(opacity),
      });
  };

  return (
    <SideModalWrapper>
      <ModalBox>
        <PanelTitle>{t("shapeSettings", "Настройки фигуры")}</PanelTitle>
        <Form onSubmit={handleSubmit}>
          <InputLabel>
            {t("shape", "Фигура")}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
              {SHAPES.map((s) => (
                <label key={s.key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <input
                    type="radio"
                    name="shape"
                    value={s.key}
                    checked={shape === s.key}
                    onChange={() => setShape(s.key)}
                    style={{ accentColor: "#ffd6e0" }}
                  />
                  {t(`shapes.${s.key}`)}
                </label>
              ))}
            </div>
          </InputLabel>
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
