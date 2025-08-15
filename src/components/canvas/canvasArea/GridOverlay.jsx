//Наложение сетки
import React from "react";

export default function GridOverlay({ width, height, step = 10, dpi = 96, style }) {
  if (
    typeof width !== "number" ||
    typeof height !== "number" ||
    typeof step !== "number" ||
    width <= 0 ||
    height <= 0 ||
    step <= 0 ||
    isNaN(width) ||
    isNaN(height) ||
    isNaN(step)
  ) {
    return null;
  }

  const pxStep = (step * dpi) / 25.4;
  const dots = [];
  let dotIndex = 0;
  for (let y = pxStep / 2; y < height; y += pxStep) {
    for (let x = pxStep / 2; x < width; x += pxStep) {
      dots.push(
        <circle
          key={dotIndex++}
          cx={x}
          cy={y}
          r={1.2}
          fill="#4f515c"
          opacity={0.6}
        />
      );
    }
  }
  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 10,
        ...style,
      }}
    >
      {dots}
    </svg>
  );
}
