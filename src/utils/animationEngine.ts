/**
 * KinetiQ Slides - Keyframe Animation & Bézier Transition Engine
 * Powered by GSAP for sub-millisecond timeline accuracy, Bézier easing, and preview playback.
 */

import gsap from 'gsap';
import {
  AnimationPreset,
  AnimationCategory,
  SlideTransition,
} from '../types/schema';

export interface BezierPreset {
  id: string;
  name: string;
  curve: string; // CSS cubic-bezier string
  gsapEase: string; // GSAP equivalent
  description: string;
}

export const BEZIER_EASING_PRESETS: BezierPreset[] = [
  {
    id: 'ease_out_smooth',
    name: 'Decelerate (Ease Out)',
    curve: 'cubic-bezier(0, 0, 0.58, 1)',
    gsapEase: 'power2.out',
    description: 'Starts quickly and gently decelerates to rest. Ideal for entrances.',
  },
  {
    id: 'ease_in_out',
    name: 'Natural (Ease In-Out)',
    curve: 'cubic-bezier(0.42, 0, 0.58, 1)',
    gsapEase: 'power2.inOut',
    description: 'Smooth ramp-up and ramp-down. Standard for slide transitions.',
  },
  {
    id: 'ease_in_accel',
    name: 'Accelerate (Ease In)',
    curve: 'cubic-bezier(0.42, 0, 1, 1)',
    gsapEase: 'power2.in',
    description: 'Gradual build-up. Best for exits leaving the screen.',
  },
  {
    id: 'spring_back',
    name: 'Snappy Spring (Back Out)',
    curve: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    gsapEase: 'back.out(1.7)',
    description: 'Overshoots slightly then settles back. Great for attention and emphasis.',
  },
  {
    id: 'elastic_bounce',
    name: 'Elastic Pop',
    curve: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
    gsapEase: 'elastic.out(1, 0.6)',
    description: 'Vibrant mechanical elasticity for science diagrams and quiz badges.',
  },
  {
    id: 'linear',
    name: 'Constant (Linear)',
    curve: 'cubic-bezier(0, 0, 1, 1)',
    gsapEase: 'none',
    description: 'Uniform motion without acceleration. Suitable for continuous rotations.',
  },
];

export interface AnimationPresetMeta {
  preset: AnimationPreset;
  category: AnimationCategory;
  name: string;
  description: string;
  iconName: string;
  defaultDuration: number;
  defaultEasing: string;
}

export const ANIMATION_PRESETS_CATALOG: AnimationPresetMeta[] = [
  // --- ENTRANCE PRESETS ---
  {
    preset: 'fade_in',
    category: 'entrance',
    name: 'Fade In',
    description: 'Smoothly dissolves onto the slide from 0% opacity.',
    iconName: 'Eye',
    defaultDuration: 0.6,
    defaultEasing: 'power2.out',
  },
  {
    preset: 'slide_in_up',
    category: 'entrance',
    name: 'Fly In from Bottom',
    description: 'Slides upwards into position from below the viewport.',
    iconName: 'ArrowUp',
    defaultDuration: 0.7,
    defaultEasing: 'power2.out',
  },
  {
    preset: 'slide_in_down',
    category: 'entrance',
    name: 'Fly In from Top',
    description: 'Drops downwards into position from above the viewport.',
    iconName: 'ArrowDown',
    defaultDuration: 0.7,
    defaultEasing: 'power2.out',
  },
  {
    preset: 'slide_in_left',
    category: 'entrance',
    name: 'Fly In from Left',
    description: 'Glides horizontally from the left margin into position.',
    iconName: 'ArrowRight',
    defaultDuration: 0.7,
    defaultEasing: 'power2.out',
  },
  {
    preset: 'slide_in_right',
    category: 'entrance',
    name: 'Fly In from Right',
    description: 'Glides horizontally from the right margin into position.',
    iconName: 'ArrowLeft',
    defaultDuration: 0.7,
    defaultEasing: 'power2.out',
  },
  {
    preset: 'zoom_in',
    category: 'entrance',
    name: 'Zoom / Pop In',
    description: 'Scales up dynamically from center focus point.',
    iconName: 'Maximize2',
    defaultDuration: 0.5,
    defaultEasing: 'back.out(1.5)',
  },
  {
    preset: 'bounce_in',
    category: 'entrance',
    name: 'Bounce In',
    description: 'Springs into view with playful elastic reverberation.',
    iconName: 'Activity',
    defaultDuration: 0.8,
    defaultEasing: 'elastic.out(1, 0.5)',
  },

  // --- EMPHASIS PRESETS ---
  {
    preset: 'pulse',
    category: 'emphasis',
    name: 'Pulse Beat',
    description: 'Gently throbs larger and back to draw student focus.',
    iconName: 'Heart',
    defaultDuration: 0.6,
    defaultEasing: 'power1.inOut',
  },
  {
    preset: 'flash',
    category: 'emphasis',
    name: 'Highlight Flash',
    description: 'Rapid opacity illumination to highlight key terminology.',
    iconName: 'Zap',
    defaultDuration: 0.5,
    defaultEasing: 'power1.inOut',
  },
  {
    preset: 'shake',
    category: 'emphasis',
    name: 'Horizontal Shake',
    description: 'Vibrates side-to-side (ideal for incorrect attempts or warnings).',
    iconName: 'AlertTriangle',
    defaultDuration: 0.5,
    defaultEasing: 'power2.inOut',
  },
  {
    preset: 'spin',
    category: 'emphasis',
    name: '360° Spin',
    description: 'Completes a full rotation around center anchor point.',
    iconName: 'RotateCw',
    defaultDuration: 1.0,
    defaultEasing: 'power2.inOut',
  },
  {
    preset: 'bounce',
    category: 'emphasis',
    name: 'Hop Bounce',
    description: 'Bounces vertically twice in place.',
    iconName: 'TrendingUp',
    defaultDuration: 0.6,
    defaultEasing: 'power2.out',
  },
  {
    preset: 'teeter',
    category: 'emphasis',
    name: 'Teeter / Tilt',
    description: 'Tilts left and right on its base anchor.',
    iconName: 'Compass',
    defaultDuration: 0.6,
    defaultEasing: 'power1.inOut',
  },

  // --- EXIT PRESETS ---
  {
    preset: 'fade_out',
    category: 'exit',
    name: 'Fade Out',
    description: 'Smoothly dissolves away to 0% opacity.',
    iconName: 'EyeOff',
    defaultDuration: 0.5,
    defaultEasing: 'power2.in',
  },
  {
    preset: 'slide_out_down',
    category: 'exit',
    name: 'Fly Out to Bottom',
    description: 'Descends downwards off the bottom of the slide.',
    iconName: 'ArrowDown',
    defaultDuration: 0.6,
    defaultEasing: 'power2.in',
  },
  {
    preset: 'slide_out_up',
    category: 'exit',
    name: 'Fly Out to Top',
    description: 'Ascends upwards off the top of the slide.',
    iconName: 'ArrowUp',
    defaultDuration: 0.6,
    defaultEasing: 'power2.in',
  },
  {
    preset: 'slide_out_left',
    category: 'exit',
    name: 'Fly Out to Left',
    description: 'Glides away off the left slide boundary.',
    iconName: 'ArrowLeft',
    defaultDuration: 0.6,
    defaultEasing: 'power2.in',
  },
  {
    preset: 'slide_out_right',
    category: 'exit',
    name: 'Fly Out to Right',
    description: 'Glides away off the right slide boundary.',
    iconName: 'ArrowRight',
    defaultDuration: 0.6,
    defaultEasing: 'power2.in',
  },
  {
    preset: 'zoom_out',
    category: 'exit',
    name: 'Shrink / Zoom Out',
    description: 'Scales down to a vanishing point and disappears.',
    iconName: 'Minimize2',
    defaultDuration: 0.5,
    defaultEasing: 'back.in(1.5)',
  },
];

/**
 * Executes a standalone or sequenced animation on a DOM element using GSAP.
 * Guarantees full cleanup and reset to original element state after playback.
 */
export function playElementAnimation(
  targetElement: HTMLElement,
  preset: AnimationPreset | 'custom_keyframes',
  options: {
    duration?: number;
    delay?: number;
    easing?: string;
    repeat?: number;
    bezierCurve?: string;
    onComplete?: () => void;
  } = {}
): gsap.core.Timeline {
  const duration = options.duration ?? 0.6;
  const delay = options.delay ?? 0;
  const bezier = options.bezierCurve
    ? BEZIER_EASING_PRESETS.find(
        (b) => b.curve === options.bezierCurve || b.id === options.bezierCurve
      )
    : null;
  const ease = bezier ? bezier.gsapEase : options.easing ?? 'power2.out';
  const repeat = options.repeat ?? 0;

  // Stop any active tweens on this element
  gsap.killTweensOf(targetElement);

  // Snapshot original inline transform to restore later
  const originalTransform = targetElement.style.transform;

  const isExitPreset =
    preset === 'fade_out' ||
    preset === 'slide_out_down' ||
    preset === 'slide_out_up' ||
    preset === 'slide_out_left' ||
    preset === 'slide_out_right' ||
    preset === 'zoom_out';

  const tl = gsap.timeline({
    delay,
    repeat,
    onComplete: () => {
      // Clear ONLY transform offset properties that GSAP animated
      gsap.set(targetElement, {
        clearProps: 'x,y,scale,scaleX,scaleY,rotation,skewX,skewY',
      });
      if (originalTransform) {
        targetElement.style.transform = originalTransform;
      }
      // Guarantee post-animation visibility:
      // Entrance & Emphasis presets remain 100% visible (opacity 1); Exit presets stay hidden (opacity 0)
      targetElement.style.opacity = isExitPreset ? '0' : '1';

      if (options.onComplete) options.onComplete();
    },
  });

  switch (preset) {
    // --- Entrance ---
    case 'fade_in':
      tl.fromTo(targetElement, { opacity: 0 }, { opacity: 1, duration, ease });
      break;

    case 'slide_in_up':
      tl.fromTo(
        targetElement,
        { opacity: 0, y: 120 },
        { opacity: 1, y: 0, duration, ease }
      );
      break;

    case 'slide_in_down':
      tl.fromTo(
        targetElement,
        { opacity: 0, y: -120 },
        { opacity: 1, y: 0, duration, ease }
      );
      break;

    case 'slide_in_left':
      tl.fromTo(
        targetElement,
        { opacity: 0, x: -160 },
        { opacity: 1, x: 0, duration, ease }
      );
      break;

    case 'slide_in_right':
      tl.fromTo(
        targetElement,
        { opacity: 0, x: 160 },
        { opacity: 1, x: 0, duration, ease }
      );
      break;

    case 'zoom_in':
      tl.fromTo(
        targetElement,
        { opacity: 0, scale: 0.2 },
        { opacity: 1, scale: 1, duration, ease }
      );
      break;

    case 'bounce_in':
      tl.fromTo(
        targetElement,
        { opacity: 0, scale: 0.3, y: -50 },
        { opacity: 1, scale: 1, y: 0, duration, ease: 'bounce.out' }
      );
      break;

    // --- Emphasis ---
    case 'pulse':
      tl.to(targetElement, { scale: 1.15, duration: duration * 0.4, ease: 'power1.out' })
        .to(targetElement, { scale: 1, duration: duration * 0.6, ease: 'power1.inOut' });
      break;

    case 'flash':
      tl.to(targetElement, { opacity: 0.15, duration: duration * 0.25, ease: 'power1.inOut' })
        .to(targetElement, { opacity: 1, duration: duration * 0.25, ease: 'power1.inOut' })
        .to(targetElement, { opacity: 0.25, duration: duration * 0.25, ease: 'power1.inOut' })
        .to(targetElement, { opacity: 1, duration: duration * 0.25, ease: 'power1.inOut' });
      break;

    case 'shake':
      tl.to(targetElement, { x: -18, duration: duration * 0.2, ease: 'power1.inOut' })
        .to(targetElement, { x: 18, duration: duration * 0.2, ease: 'power1.inOut' })
        .to(targetElement, { x: -10, duration: duration * 0.2, ease: 'power1.inOut' })
        .to(targetElement, { x: 10, duration: duration * 0.2, ease: 'power1.inOut' })
        .to(targetElement, { x: 0, duration: duration * 0.2, ease: 'power1.inOut' });
      break;

    case 'spin':
      tl.to(targetElement, { rotation: '+=360', duration, ease });
      break;

    case 'bounce':
      tl.to(targetElement, { y: -30, duration: duration * 0.28, ease: 'power2.out' })
        .to(targetElement, { y: 0, duration: duration * 0.28, ease: 'bounce.out' })
        .to(targetElement, { y: -14, duration: duration * 0.22, ease: 'power2.out' })
        .to(targetElement, { y: 0, duration: duration * 0.22, ease: 'bounce.out' });
      break;

    case 'teeter':
      tl.to(targetElement, { rotation: -12, duration: duration * 0.25, ease: 'power1.out' })
        .to(targetElement, { rotation: 12, duration: duration * 0.25, ease: 'power1.inOut' })
        .to(targetElement, { rotation: -6, duration: duration * 0.25, ease: 'power1.inOut' })
        .to(targetElement, { rotation: 0, duration: duration * 0.25, ease: 'power1.out' });
      break;

    // --- Exit ---
    case 'fade_out':
      tl.to(targetElement, { opacity: 0, duration, ease });
      break;

    case 'slide_out_down':
      tl.to(targetElement, { opacity: 0, y: 150, duration, ease });
      break;

    case 'slide_out_up':
      tl.to(targetElement, { opacity: 0, y: -150, duration, ease });
      break;

    case 'slide_out_left':
      tl.to(targetElement, { opacity: 0, x: -180, duration, ease });
      break;

    case 'slide_out_right':
      tl.to(targetElement, { opacity: 0, x: 180, duration, ease });
      break;

    case 'zoom_out':
      tl.to(targetElement, { opacity: 0, scale: 0.1, duration, ease });
      break;

    default:
      tl.to(targetElement, { scale: 1.05, duration: 0.3, yoyo: true, repeat: 1 });
      break;
  }

  return tl;
}

/**
 * Plays a live preview of a slide transition on the slide container element.
 * Safe transition: ONLY animates transform and opacity, never clears width, height, or backgroundColor.
 */
export function playSlideTransitionPreview(
  slideElement: HTMLElement,
  transition: SlideTransition,
  onComplete?: () => void
): gsap.core.Timeline | null {
  if (!slideElement) return null;

  // If transition is none or missing, do NOT run animations and do NOT modify styles
  if (!transition || transition.type === 'none') {
    if (onComplete) onComplete();
    return null;
  }

  const duration = transition.duration || 0.6;
  const bezier = BEZIER_EASING_PRESETS.find(
    (b) => b.curve === transition.bezierCurve || b.id === transition.bezierCurve
  );
  const ease = bezier
    ? bezier.gsapEase
    : transition.timingFunction === 'linear'
    ? 'none'
    : transition.timingFunction === 'ease-in-out'
    ? 'power2.inOut'
    : 'power2.out';

  // Kill any running tweens on the slide element to prevent conflict
  gsap.killTweensOf(slideElement);

  // Snapshot original transform only
  const originalTransform = slideElement.style.transform;

  const tl = gsap.timeline({
    onComplete: () => {
      // Clear ONLY transform properties that GSAP animated.
      // NEVER clearProps: 'all', which wiped width, height, and backgroundColor!
      gsap.set(slideElement, {
        clearProps: 'x,y,scale,scaleX,scaleY,rotation,rotationX,rotationY,skewX,skewY,transformPerspective',
        transform: originalTransform || '',
      });
      // Explicitly enforce 100% full opacity on completion so slide never stays dark/transparent
      slideElement.style.opacity = '1';
      if (onComplete) onComplete();
    },
  });

  switch (transition.type) {
    case 'fade':
      tl.fromTo(slideElement, { opacity: 0 }, { opacity: 1, duration, ease });
      break;

    case 'slide_left':
      // Slide in from right boundary to center
      tl.fromTo(slideElement, { x: 360, opacity: 0.2 }, { x: 0, opacity: 1, duration, ease });
      break;

    case 'slide_right':
      // Slide in from left boundary to center
      tl.fromTo(slideElement, { x: -360, opacity: 0.2 }, { x: 0, opacity: 1, duration, ease });
      break;

    case 'slide_up':
      // Slide in from bottom boundary upwards
      tl.fromTo(slideElement, { y: 240, opacity: 0.2 }, { y: 0, opacity: 1, duration, ease });
      break;

    case 'slide_down':
      // Slide in from top boundary downwards
      tl.fromTo(slideElement, { y: -240, opacity: 0.2 }, { y: 0, opacity: 1, duration, ease });
      break;

    case 'zoom':
      tl.fromTo(slideElement, { scale: 0.85, opacity: 0.2 }, { scale: 1, opacity: 1, duration, ease });
      break;

    case 'flip':
      tl.fromTo(
        slideElement,
        { rotationY: 90, opacity: 0.2, transformPerspective: 1200 },
        { rotationY: 0, opacity: 1, duration, ease }
      );
      break;

    default:
      if (onComplete) onComplete();
      break;
  }

  return tl;
}

