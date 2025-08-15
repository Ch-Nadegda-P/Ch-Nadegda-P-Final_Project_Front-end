//Логотип в шапке
import React from "react";
import styled from "styled-components";


// Svg — контейнер для логотипа.

const Svg = styled.svg`
  max-width: 100%;
  height: auto;
  display: block;
`;

/**
 * getFontSize — функция для адаптивного размера шрифта логотипа.
 * Возвращает размер шрифта в зависимости от ширины экрана.
 */
const getFontSize = width => {
  if (width <= 375) return 70;
  if (width <= 425) return 70;
  if (width <= 500) return 70;
  if (width <= 800) return 70;
  if (width <= 1024) return 70;
  if (width <= 1440) return 70;
  return 50;
};


// useWindowWidth — хук для отслеживания ширины окна.

function useWindowWidth() {
  const [width, setWidth] = React.useState(window.innerWidth);

  React.useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return width;
}

// LogoHeader — компонент логотипа CanvasJoy.


export default function LogoHeader() {
  const width = useWindowWidth();
  const fontSize = getFontSize(width);

  return (
    <Svg
      width={400}
      height={60}
      viewBox="0 0 180 70"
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
        y="50%"
        textAnchor="middle"
        fontFamily="'Montserrat', Arial, sans-serif"
        fontWeight="bold"
        letterSpacing="0.08em"
        dominantBaseline="middle"
        fill="url(#logo-gradient)"
        style={{
          userSelect: "none",
          fontSize,
          transition: "font-size 0.2s"
        }}
      >
        CanvasJoy
      </text>
    </Svg>
  );
}


