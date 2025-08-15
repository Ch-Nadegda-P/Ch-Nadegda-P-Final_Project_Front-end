// Компонент логотипа приложения CanvasJoy.
// Отрисовывает SVG с градиентной надписью "CanvasJoy".
// Используется на всех auth-страницах и в шапке приложения.

import React from "react";

export default function Logo() {
  return (
    <svg
      width="100%"
      viewBox="0 0 560 90"
      style={{ maxWidth: "100%", height: "auto", display: "block" }}
      aria-label="CanvasJoy"
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#bfc5e0" />
          <stop offset="50%" stopColor="#7e9cd7" />
          <stop offset="100%" stopColor="#ffd6e0" />
        </linearGradient>
      </defs>
      <text
        x="50%"
        y="40"
        textAnchor="middle"
        fontFamily="'Montserrat', Arial, sans-serif"
        fontWeight="bold"
        letterSpacing="0.08em"
        dominantBaseline="middle"
        fill="url(#logo-gradient)"
        className="logo-text"
        style={{
          userSelect: "none",
        }}
      >
        CanvasJoy
      </text>
    </svg>
  );
}






