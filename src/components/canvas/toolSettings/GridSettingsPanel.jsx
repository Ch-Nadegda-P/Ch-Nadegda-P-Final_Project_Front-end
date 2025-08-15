// Панель настроек сетки
import React, { useState, useEffect } from "react";
import {
  SideModalWrapper,
  ModalBox,
  Form,
  Input,
  ButtonRow,
  Button,
} from "./ToolSettingsStyles.js";
import { useTranslation } from "react-i18next";

export default function GridSettingsPanel({ settings, onChange }) {
  const { t } = useTranslation();
  const [step, setStep] = useState(String(settings.step));

  useEffect(() => {
    setStep(String(settings.step));
  }, [settings.step]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const stepNum = Number(step);

    if (stepNum >= 1 && stepNum <= 100) {
      onChange({ step: stepNum });
    }
  };

  return (
    <SideModalWrapper>
      <ModalBox>
        <div style={{ fontWeight: 600, fontSize: "1.2rem", marginBottom: 16 }}>
          {t("gridSettings", "Настройки сетки")}
        </div>

        <Form onSubmit={handleSubmit}>
          <label>
            {t("step")} (мм):
            <Input
              type="number"
              min={1}
              max={100}
              placeholder="1-100"
              value={step}
              onChange={(e) => setStep(e.target.value)}
              required
            />
          </label>

          <ButtonRow>
            <Button type="submit">{t("apply")}</Button>
          </ButtonRow>
        </Form>
      </ModalBox>
    </SideModalWrapper>
  );
}

