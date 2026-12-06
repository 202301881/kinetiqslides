import React from 'react';
import { ShapeElement } from '../../types/schema';

interface ShapeRendererProps {
  element: ShapeElement;
}

export const ShapeRenderer: React.FC<ShapeRendererProps> = ({ element }) => {
  const {
    shapeType,
    fillColor,
    fillType,
    gradient,
    strokeColor,
    strokeWidth,
    strokeStyle,
    borderRadius,
  } = element;

  const actualStrokeWidth = strokeStyle === 'none' ? 0 : (strokeWidth ?? 2);
  const dashArray =
    strokeStyle === 'dashed'
      ? '8 6'
      : strokeStyle === 'dotted'
      ? '3 4'
      : undefined;

  const gradientId = `shape-grad-${element.id}`;

  const getBackgroundStyle = () => {
    if (fillType === 'gradient' && gradient) {
      if (gradient.type === 'radial') {
        return `radial-gradient(circle, ${gradient.startColor}, ${gradient.endColor})`;
      }
      return `linear-gradient(${gradient.angle ?? 135}deg, ${gradient.startColor}, ${gradient.endColor})`;
    }
    return fillColor || '#e0f2fe';
  };

  const effectiveSvgFill =
    fillType === 'gradient' && gradient
      ? `url(#${gradientId})`
      : (fillColor || '#e0f2fe');

  const strokeProps = {
    fill: effectiveSvgFill,
    stroke: strokeStyle === 'none' ? 'none' : (strokeColor || '#0284c7'),
    strokeWidth: actualStrokeWidth,
    strokeDasharray: dashArray,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
  };

  const renderDefs = () => {
    if (fillType !== 'gradient' || !gradient) return null;
    if (gradient.type === 'radial') {
      return (
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={gradient.startColor} />
            <stop offset="100%" stopColor={gradient.endColor} />
          </radialGradient>
        </defs>
      );
    }
    const angleRad = ((gradient.angle ?? 135) * Math.PI) / 180;
    const x1 = Math.round(50 - Math.cos(angleRad) * 50);
    const y1 = Math.round(50 - Math.sin(angleRad) * 50);
    const x2 = Math.round(50 + Math.cos(angleRad) * 50);
    const y2 = Math.round(50 + Math.sin(angleRad) * 50);

    return (
      <defs>
        <linearGradient id={gradientId} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
          <stop offset="0%" stopColor={gradient.startColor} />
          <stop offset="100%" stopColor={gradient.endColor} />
        </linearGradient>
      </defs>
    );
  };

  switch (shapeType) {
    case 'circle':
      return (
        <div
          style={{
            background: getBackgroundStyle(),
            borderColor: strokeStyle === 'none' ? 'transparent' : (strokeColor || '#0284c7'),
            borderWidth: `${actualStrokeWidth}px`,
            borderStyle: strokeStyle === 'none' ? 'none' : (strokeStyle || 'solid'),
          }}
          className="w-full h-full rounded-full shadow-xs cursor-move"
        />
      );

    case 'rectangle':
    case 'rounded_rectangle':
      return (
        <div
          style={{
            background: getBackgroundStyle(),
            borderColor: strokeStyle === 'none' ? 'transparent' : (strokeColor || '#0284c7'),
            borderWidth: `${actualStrokeWidth}px`,
            borderStyle: strokeStyle === 'none' ? 'none' : (strokeStyle || 'solid'),
            borderRadius: `${shapeType === 'rounded_rectangle' ? (borderRadius || 16) : (borderRadius || 0)}px`,
          }}
          className="w-full h-full shadow-xs cursor-move"
        />
      );

    case 'triangle':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 95,95 5,95" {...strokeProps} />
        </svg>
      );

    case 'right_triangle':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="5,5 95,95 5,95" {...strokeProps} />
        </svg>
      );

    case 'diamond':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 95,50 50,95 5,50" {...strokeProps} />
        </svg>
      );

    case 'parallelogram':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="25,5 95,5 75,95 5,95" {...strokeProps} />
        </svg>
      );

    case 'trapezoid':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="22,5 78,5 95,95 5,95" {...strokeProps} />
        </svg>
      );

    case 'pentagon':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 95,38 78,95 22,95 5,38" {...strokeProps} />
        </svg>
      );

    case 'hexagon':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 95,25 95,75 50,95 5,75 5,25" {...strokeProps} />
        </svg>
      );

    case 'octagon':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" {...strokeProps} />
        </svg>
      );

    case 'cross':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="35,5 65,5 65,35 95,35 95,65 65,65 65,95 35,95 35,65 5,65 5,35 35,35" {...strokeProps} />
        </svg>
      );

    case 'cylinder':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <path
            d="M 12 25 A 38 15 0 0 0 88 25 A 38 15 0 0 0 12 25 V 75 A 38 15 0 0 0 88 75 V 25 M 88 25 A 38 15 0 0 1 12 25"
            {...strokeProps}
          />
        </svg>
      );

    case 'cube':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,8 90,28 50,48 10,28" {...strokeProps} />
          <polygon points="10,28 50,48 50,92 10,72" {...strokeProps} />
          <polygon points="90,28 50,48 50,92 90,72" {...strokeProps} />
        </svg>
      );

    case 'heart':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <path
            d="M 50 88 C 15 62 5 45 5 28 A 20 20 0 0 1 45 15 L 50 22 L 55 15 A 20 20 0 0 1 95 28 C 95 45 85 62 50 88 Z"
            {...strokeProps}
          />
        </svg>
      );

    case 'cloud':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <path
            d="M 25 75 A 16 16 0 0 1 18 45 A 22 22 0 0 1 52 25 A 26 26 0 0 1 84 46 A 18 18 0 0 1 80 75 Z"
            {...strokeProps}
          />
        </svg>
      );

    // ==========================================
    // Block Arrows
    // ==========================================
    case 'arrow_right':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="5,35 60,35 60,12 95,50 60,88 60,65 5,65" {...strokeProps} />
        </svg>
      );

    case 'arrow_left':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="95,35 40,35 40,12 5,50 40,88 40,65 95,65" {...strokeProps} />
        </svg>
      );

    case 'arrow_up':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="35,95 35,40 12,40 50,5 88,40 65,40 65,95" {...strokeProps} />
        </svg>
      );

    case 'arrow_down':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="35,5 35,60 12,60 50,95 88,60 65,60 65,5" {...strokeProps} />
        </svg>
      );

    case 'arrow_left_right':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="5,50 28,20 28,35 72,35 72,20 95,50 72,80 72,65 28,65 28,80" {...strokeProps} />
        </svg>
      );

    case 'arrow_up_down':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 20,28 35,28 35,72 20,72 50,95 80,72 65,72 65,28 80,28" {...strokeProps} />
        </svg>
      );

    case 'chevron_arrow':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="5,15 70,15 95,50 70,85 5,85 30,50" {...strokeProps} />
        </svg>
      );

    case 'arrow_corner':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="15,15 60,15 60,45 80,45 50,85 20,45 40,45 40,35 15,35" {...strokeProps} />
        </svg>
      );

    // ==========================================
    // Callouts & Stars
    // ==========================================
    case 'star':
    case 'star_5':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 64,35 96,38 71,60 78,92 50,75 22,92 29,60 4,38 36,35" {...strokeProps} />
        </svg>
      );

    case 'star_4':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 62,38 95,50 62,62 50,95 38,62 5,50 38,38" {...strokeProps} />
        </svg>
      );

    case 'star_6':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 62,28 88,20 74,45 88,70 62,62 50,85 38,62 12,70 26,45 12,20 38,28" {...strokeProps} />
        </svg>
      );

    case 'star_8':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="50,5 60,25 82,18 75,40 95,50 75,60 82,82 60,75 50,95 40,75 18,82 25,60 5,50 25,40 18,18 40,25" {...strokeProps} />
        </svg>
      );

    case 'speech_bubble':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <path d="M 8 10 H 92 V 68 H 45 L 20 92 L 25 68 H 8 Z" {...strokeProps} />
        </svg>
      );

    case 'oval_callout':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <path d="M 10 42 A 40 32 0 0 1 90 42 A 40 32 0 0 1 50 74 L 25 94 L 32 72 A 40 32 0 0 1 10 42 Z" {...strokeProps} />
        </svg>
      );

    case 'thought_bubble':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <path
            d="M 25 55 A 14 14 0 0 1 20 32 A 20 20 0 0 1 55 18 A 22 22 0 0 1 82 38 A 15 15 0 0 1 78 58 A 16 16 0 0 1 50 64 A 18 18 0 0 1 25 55 Z"
            {...strokeProps}
          />
          <circle cx="30" cy="74" r="5" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
          <circle cx="20" cy="86" r="3.5" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
        </svg>
      );

    // ==========================================
    // Equation Shapes
    // ==========================================
    case 'plus':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polygon points="35,5 65,5 65,35 95,35 95,65 65,65 65,95 35,95 35,65 5,65 5,35 35,35" {...strokeProps} />
        </svg>
      );

    case 'minus':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <rect x="5" y="38" width="90" height="24" rx="4" {...strokeProps} />
        </svg>
      );

    case 'multiply':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <g transform="rotate(45 50 50)">
            <rect x="38" y="5" width="24" height="90" rx="4" {...strokeProps} />
            <rect x="5" y="38" width="90" height="24" rx="4" {...strokeProps} />
          </g>
        </svg>
      );

    case 'divide':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <rect x="5" y="44" width="90" height="12" rx="3" {...strokeProps} />
          <circle cx="50" cy="22" r="10" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
          <circle cx="50" cy="78" r="10" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
        </svg>
      );

    case 'equal':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <rect x="5" y="25" width="90" height="20" rx="4" {...strokeProps} />
          <rect x="5" y="55" width="90" height="20" rx="4" {...strokeProps} />
        </svg>
      );

    case 'not_equal':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <rect x="10" y="30" width="80" height="15" rx="3" {...strokeProps} />
          <rect x="10" y="55" width="80" height="15" rx="3" {...strokeProps} />
          <line x1="72" y1="15" x2="28" y2="85" stroke={strokeColor} strokeWidth={Math.max(4, strokeWidth * 2)} strokeLinecap="round" />
        </svg>
      );

    case 'greater_equal':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polyline
            points="22,18 78,42 22,66"
            fill="none"
            stroke={strokeColor}
            strokeWidth={Math.max(4, strokeWidth * 2)}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="22"
            y1="82"
            x2="78"
            y2="82"
            stroke={strokeColor}
            strokeWidth={Math.max(4, strokeWidth * 2)}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'less_equal':
      return (
        <svg className="w-full h-full cursor-move" viewBox="0 0 100 100" preserveAspectRatio="none">{renderDefs()}
          <polyline
            points="78,18 22,42 78,66"
            fill="none"
            stroke={strokeColor}
            strokeWidth={Math.max(4, strokeWidth * 2)}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="22"
            y1="82"
            x2="78"
            y2="82"
            stroke={strokeColor}
            strokeWidth={Math.max(4, strokeWidth * 2)}
            strokeLinecap="round"
          />
        </svg>
      );

    default:
      return (
        <div
          style={{
            backgroundColor: fillColor,
            borderColor: strokeColor,
            borderWidth: `${strokeWidth}px`,
          }}
          className="w-full h-full border shadow-xs cursor-move"
        />
      );
  }
};
