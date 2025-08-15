//Создание файла
import React, { useState } from "react";
import {
  SideModalWrapper,
  ModalBox,
  Form,
  Input,
  ButtonRow,
  Button,
} from "./ToolSettingsStyles.js";
import { useTranslation } from "react-i18next";

export default function NewFileModal({ onCreate, onClose }) {
  const { t } = useTranslation();
  const [width, setWidth] = useState("600");
  const [height, setHeight] = useState("400");

  const handleSubmit = (e) => {
    e.preventDefault();
    const widthNum = Number(width);
    const heightNum = Number(height);
    if (widthNum > 0 && heightNum > 0) {
      onCreate(widthNum, heightNum);
    }
  };

  return (
    <SideModalWrapper>
      <ModalBox>
        <div style={{ fontWeight: 600, fontSize: "1.2rem", marginBottom: 16 }}>
          {t("newFile")}
        </div>
        <Form onSubmit={handleSubmit}>
          <label>
            {t("width")} (px):
            <Input
              type="number"
              min={100}
              max={4096}
              placeholder="100-4096"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              required
            />
          </label>
          <label>
            {t("height")} (px):
            <Input
              type="number"
              min={100}
              max={4096}
              placeholder="100-4096"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              required
            />
          </label>
          <ButtonRow>
            <Button type="button" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button type="submit">{t("create")}</Button>
          </ButtonRow>
        </Form>
      </ModalBox>
    </SideModalWrapper>
  );
}
