import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  ChevronLeft,
  ChevronRight,
  X,
  MousePointer,
  HelpCircle,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Video,
  Volume2,
} from 'lucide-react';
import {
  SlideElement,
  InteractiveElement,
  TextElement,
  ShapeElement,
  TableElement,
  IconElement,
  FrameElement,
  ImageElement,
  MediaElement,
} from '../../types/schema';
import { mediaRegistry } from '../../utils/mediaRegistry';
import { ShapeRenderer } from '../canvas/ShapeRenderer';
import { cn } from '../../utils/cn';
import { playElementAnimation, playSlideTransitionPreview } from '../../utils/animationEngine';
import { evaluateTableCell, calculateColumnSummary } from '../../utils/tableFormulaEvaluator';

export const FullscreenPresentation: React.FC = () => {
  const {
    document,
    presentationSlideIndex,
    nextSlide,
    prevSlide,
    goToSlideIndex,
    exitPresentation,
    dispatchTrigger,
    logEngagement,
    executeHook,
    setVariable,
    runtimeVariables,
  } = useDocumentStore();

  const currentSlide = document.slides[presentationSlideIndex] || document.slides[0];

  // Local state for interactive inputs, quiz selections, and step progression
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [inputFeedbacks, setInputFeedbacks] = useState<Record<string, { success: boolean; msg: string }>>({});
  const [quizSelections, setQuizSelections] = useState<Record<string, string>>({});
  const [hiddenElementsOverride, setHiddenElementsOverride] = useState<Record<string, boolean>>({});
  const [playedClickAnimIds, setPlayedClickAnimIds] = useState<Set<string>>(new Set());
  const playedClickAnimIdsRef = useRef<Set<string>>(playedClickAnimIds);
  playedClickAnimIdsRef.current = playedClickAnimIds;
  const holdTimerRef = useRef<Record<string, number>>({});
  const slideFrameRef = useRef<HTMLDivElement>(null);

  // Reset played click animations when changing slides
  useEffect(() => {
    setPlayedClickAnimIds(new Set());
  }, [currentSlide?.id]);

  // Dynamic window scale for 16:9 presentation fit (declared before effects)
  const canvasWidth = document.settings?.dimensions?.width || 1920;
  const canvasHeight = document.settings?.dimensions?.height || 1080;

  const [windowDimensions, setWindowDimensions] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1920,
    h: typeof window !== 'undefined' ? window.innerHeight : 1080,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowDimensions({
        w: window.innerWidth,
        h: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const scale = Math.min(
    windowDimensions.w / canvasWidth,
    windowDimensions.h / canvasHeight
  );

  // Ensure presentation frame always maintains dimensions, background, and full opacity
  useEffect(() => {
    if (slideFrameRef.current) {
      slideFrameRef.current.style.width = `${canvasWidth * scale}px`;
      slideFrameRef.current.style.height = `${canvasHeight * scale}px`;
      if (currentSlide?.backgroundGradient) {
        const bg =
          currentSlide.backgroundGradient.type === 'radial'
            ? `radial-gradient(circle, ${currentSlide.backgroundGradient.startColor}, ${currentSlide.backgroundGradient.endColor})`
            : `linear-gradient(${currentSlide.backgroundGradient.angle ?? 135}deg, ${currentSlide.backgroundGradient.startColor}, ${currentSlide.backgroundGradient.endColor})`;
        slideFrameRef.current.style.background = bg;
      } else {
        slideFrameRef.current.style.background = currentSlide?.backgroundColor || '#ffffff';
      }
      slideFrameRef.current.style.opacity = '1';
    }
  }, [canvasWidth, canvasHeight, scale, currentSlide?.backgroundColor, currentSlide?.backgroundGradient, currentSlide?.id]);

  // Slide entrance: fire transitions, on_slide_enter, with_previous, and after_previous animations
  useEffect(() => {
    if (!currentSlide) return;

    // 1. Play slide transition if defined
    if (slideFrameRef.current && currentSlide.transition && currentSlide.transition.type !== 'none') {
      playSlideTransitionPreview(slideFrameRef.current, currentSlide.transition);
    }

    // 2. Fire on_slide_enter, with_previous, and after_previous animations
    let cumulativeTime = 0;
    let lastAnimDuration = 0.6;

    currentSlide.elements.forEach((el) => {
      if (el.animations && el.animations.length > 0) {
        el.animations.forEach((anim) => {
          const domEl = window.document.getElementById(`slide-element-${el.id}`);
          if (!domEl) return;

          if (anim.trigger === 'on_slide_enter') {
            playElementAnimation(domEl, anim.preset, {
              duration: anim.duration,
              delay: anim.delay,
              bezierCurve: anim.bezierCurve,
            });
            cumulativeTime = (anim.delay || 0) + (anim.duration || 0.6);
            lastAnimDuration = anim.duration || 0.6;
          } else if (anim.trigger === 'with_previous') {
            const startDelay = Math.max(0, cumulativeTime - lastAnimDuration) + (anim.delay || 0);
            playElementAnimation(domEl, anim.preset, {
              duration: anim.duration,
              delay: startDelay,
              bezierCurve: anim.bezierCurve,
            });
            cumulativeTime = Math.max(cumulativeTime, startDelay + (anim.duration || 0.6));
          } else if (anim.trigger === 'after_previous') {
            const startDelay = cumulativeTime + (anim.delay || 0);
            playElementAnimation(domEl, anim.preset, {
              duration: anim.duration,
              delay: startDelay,
              bezierCurve: anim.bezierCurve,
            });
            cumulativeTime = startDelay + (anim.duration || 0.6);
            lastAnimDuration = anim.duration || 0.6;
          }
        });
      }
      dispatchTrigger(el.id, 'in_view');
    });
  }, [currentSlide?.id, dispatchTrigger]);

  // Step progression: triggers next unplayed 'on_click' animation on the slide, or advances to next slide
  const advanceStep = useCallback(() => {
    if (!currentSlide) return;

    for (const el of currentSlide.elements) {
      if (el.animations && el.animations.length > 0) {
        for (const anim of el.animations) {
          if (anim.trigger === 'on_click' && !playedClickAnimIdsRef.current.has(anim.id)) {
            const domEl = window.document.getElementById(`slide-element-${el.id}`);
            if (domEl) {
              playElementAnimation(domEl, anim.preset, {
                duration: anim.duration,
                delay: anim.delay,
                bezierCurve: anim.bezierCurve,
              });
            }
            setPlayedClickAnimIds((prev) => new Set(prev).add(anim.id));
            return;
          }
        }
      }
    }

    nextSlide();
  }, [currentSlide, nextSlide]);

  // Keyboard navigation & slide-wide key_press triggers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!currentSlide) return;

      // Do not navigate slides if user is actively typing in an input field
      const activeTag = (window.document.activeElement as HTMLElement)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      // 1. Dispatch key_press to all slide elements configured for this key
      currentSlide.elements.forEach((el) => {
        dispatchTrigger(el.id, 'key_press', { key: e.key });
      });

      // 2. Step progression on Space or ArrowRight
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        advanceStep();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'Escape') {
        exitPresentation();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [advanceStep, prevSlide, exitPresentation, currentSlide, dispatchTrigger]);

  if (!currentSlide) return null;

  const handleInputSubmit = (el: InteractiveElement, value: string) => {
    if (el.interactiveKind !== 'input_field') return;
    const rule = el.validationRule;

    let isCorrect = true;
    if (rule?.type === 'regex' && rule.expected) {
      try {
        const flags = (rule as any).flags || 'i';
        const reg = new RegExp(rule.expected, flags);
        isCorrect = reg.test(value.trim());
      } catch {
        isCorrect = false;
      }
    }

    setInputFeedbacks((prev) => ({
      ...prev,
      [el.id]: {
        success: isCorrect,
        msg: isCorrect
          ? el.feedbackOnSuccess || 'Correct!'
          : el.feedbackOnFailure || 'Incorrect response.',
      },
    }));

    // 1. Variable Relay & Scoring Engine
    const varName = el.variableBinding || `input_${el.id.slice(0, 6)}`;
    setVariable(varName, value);
    setVariable(`${varName}_status`, isCorrect ? 'passed' : 'failed');
    setVariable(`${varName}_correct`, isCorrect ? 1 : 0);
    if (isCorrect && (el as any).points) {
      const currentScore = Number(runtimeVariables['score'] || 0);
      setVariable('score', currentScore + ((el as any).points || 1));
    }

    // 2. Direct Trigger Bridge (input_pass / input_fail)
    if (isCorrect) {
      dispatchTrigger(el.id, 'input_pass', { value, isCorrect: true } as any);
      // Directly execute hooks attached to this element on pass
      el.interactiveHooks?.forEach((h) => {
        if (h.trigger === 'input_pass' || h.event === 'input_pass') {
          executeHook(h, { value });
        }
      });
    } else {
      dispatchTrigger(el.id, 'input_fail', { value, isCorrect: false } as any);
      // Directly execute hooks attached to this element on fail
      el.interactiveHooks?.forEach((h) => {
        if (h.trigger === 'input_fail' || h.event === 'input_fail') {
          executeHook(h, { value });
        }
      });
    }

    // 3. Conditional Relay: Trigger any slide hooks listening on condition_match
    currentSlide.elements.forEach((otherEl) => {
      otherEl.interactiveHooks?.forEach((hook) => {
        if (hook.trigger === 'condition_match' || hook.event === 'condition_match') {
          executeHook(hook, { value });
        }
      });
    });

    logEngagement({
      slideId: currentSlide.id,
      elementId: el.id,
      eventType: 'input_submission',
      studentResponse: value,
      isCorrect,
    });
  };

  const handleQuizSelect = (el: InteractiveElement, optionId: string, isCorrect: boolean) => {
    if (el.interactiveKind !== 'quiz_card') return;
    setQuizSelections((prev) => ({ ...prev, [el.id]: optionId }));

    logEngagement({
      slideId: currentSlide.id,
      elementId: el.id,
      eventType: 'quiz_attempt',
      studentResponse: optionId,
      isCorrect,
      scoreAwarded: isCorrect ? el.points : 0,
    });
  };

  const handleButtonClick = (el: InteractiveElement) => {
    if (el.interactiveKind === 'button' && el.action) {
      if (el.action.type === 'next_slide') {
        nextSlide();
      } else if (el.action.type === 'prev_slide') {
        prevSlide();
      } else if (el.action.type === 'jump_slide' && el.action.targetSlideId) {
        const targetIdx = document.slides.findIndex((s) => s.id === el.action.targetSlideId);
        if (targetIdx !== -1) {
          goToSlideIndex(targetIdx);
        }
      } else if (el.action.type === 'reset_slide') {
        setHiddenElementsOverride({});
      }
    }
  };

  const renderElement = (element: SlideElement) => {
    // Check if element is hidden and not overridden
    const isOverridden = hiddenElementsOverride[element.id];
    const isHidden = isOverridden !== undefined ? !isOverridden : element.isHidden;

    if (isHidden) return null;

    const handlePointerDown = () => {
      const holdHook = element.interactiveHooks?.find((h) => (h.trigger || h.event) === 'hold');
      if (holdHook) {
        const duration = holdHook.triggerConfig?.holdDurationMs || 600;
        holdTimerRef.current[element.id] = window.setTimeout(() => {
          dispatchTrigger(element.id, 'hold');
        }, duration);
      }
    };

    const handlePointerUp = () => {
      if (holdTimerRef.current[element.id]) {
        clearTimeout(holdTimerRef.current[element.id]);
        delete holdTimerRef.current[element.id];
      }
    };

    const isUnplayedEntranceClick = element.animations?.some(
      (a) =>
        a.trigger === 'on_click' &&
        (a.category === 'entrance' ||
          a.preset === 'fade_in' ||
          a.preset.startsWith('slide_in') ||
          a.preset === 'zoom_in' ||
          a.preset === 'bounce_in') &&
        !playedClickAnimIds.has(a.id)
    );

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();

      // 1. Play on_click element animations
      if (element.animations && element.animations.length > 0) {
        const clickAnims = element.animations.filter((a) => a.trigger === 'on_click');
        if (clickAnims.length > 0) {
          const domEl = window.document.getElementById(`slide-element-${element.id}`);
          if (domEl) {
            clickAnims.forEach((anim) => {
              playElementAnimation(domEl, anim.preset, {
                duration: anim.duration,
                delay: anim.delay,
                bezierCurve: anim.bezierCurve,
              });
              setPlayedClickAnimIds((prev) => new Set(prev).add(anim.id));
            });
          }
        }
      }

      // 2. Dispatch triggers to interactive hooks
      dispatchTrigger(element.id, 'click');
      if (element.type === 'interactive' && (element as InteractiveElement).interactiveKind === 'button') {
        handleButtonClick(element as InteractiveElement);
      }
    };

    const handleDoubleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      dispatchTrigger(element.id, 'double_click');
    };

    const handleMouseEnter = () => {
      // 1. Play on_hover element animations
      if (element.animations && element.animations.length > 0) {
        const hoverAnims = element.animations.filter((a) => a.trigger === 'on_hover');
        if (hoverAnims.length > 0) {
          const domEl = window.document.getElementById(`slide-element-${element.id}`);
          if (domEl) {
            hoverAnims.forEach((anim) => {
              playElementAnimation(domEl, anim.preset, {
                duration: anim.duration,
                delay: anim.delay,
                bezierCurve: anim.bezierCurve,
              });
            });
          }
        }
      }

      // 2. Dispatch trigger to interactive hooks
      dispatchTrigger(element.id, 'hover_enter');
    };

    const handleMouseLeave = () => {
      handlePointerUp();
      dispatchTrigger(element.id, 'hover_leave');
    };

    const hasPointerTriggers =
      element.interactiveHooks?.some((h) => {
        const t = h.trigger || h.event;
        return t === 'click' || t === 'double_click' || t === 'hold' || t === 'hover_enter';
      }) ||
      element.animations?.some((a) => a.trigger === 'on_click' || a.trigger === 'on_hover');

    return (
      <div
        key={element.id}
        id={`slide-element-${element.id}`}
        data-element-id={element.id}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handlePointerDown}
        onMouseUp={handlePointerUp}
        style={{
          position: 'absolute',
          left: `${element.x}px`,
          top: `${element.y}px`,
          width: `${element.width}px`,
          height: `${element.height}px`,
          transform: `rotate(${element.rotation}deg)`,
          opacity: isUnplayedEntranceClick ? 0 : (element.opacity ?? 1),
          mixBlendMode: element.blendMode || 'normal',
          zIndex: element.zIndex,
        }}
        className={cn('pointer-events-auto', hasPointerTriggers && 'cursor-pointer')}
      >
        {element.type === 'text' && (
          <div
            style={{
              fontSize: `${(element as TextElement).fontSize}px`,
              fontFamily: (element as TextElement).fontFamily,
              fontWeight: (element as TextElement).fontWeight,
              fontStyle: (element as TextElement).fontStyle,
              textAlign: (element as TextElement).textAlign,
              color: (element as TextElement).textColor,
              lineHeight: (element as TextElement).lineHeight || 1.2,
              whiteSpace: 'pre-wrap',
            }}
            className="w-full h-full"
          >
            {(element as TextElement).content}
          </div>
        )}

        {element.type === 'shape' && (
          <ShapeRenderer element={element as ShapeElement} />
        )}

        {element.type === 'icon' && (() => {
          const iconEl = element as IconElement;
          const baseName = (iconEl.iconName || 'star').replace(/^(fa-(solid|regular)\s+fa-|fa-)/, '');
          const stylePrefix = iconEl.iconStyle === 'regular' ? 'fa-regular' : 'fa-solid';
          const iconClass = iconEl.className
            ? iconEl.className.replace(/fa-(regular|solid)/, stylePrefix)
            : `${stylePrefix} fa-${baseName}`;

          return (
            <div
              style={{ color: iconEl.color || '#0284c7' }}
              className="w-full h-full flex items-center justify-center select-none"
            >
              <i
                className={iconClass}
                style={{
                  fontSize: `${Math.min(element.width, element.height) * 0.8}px`,
                  lineHeight: 1,
                }}
              />
            </div>
          );
        })()}

        {element.type === 'table' && (() => {
          const tableEl = element as TableElement;
          const cellPadding = tableEl.cellPadding ?? 10;
          const borderWidth = tableEl.borderWidth ?? 1;
          const borderColor = tableEl.borderColor || '#cbd5e1';
          const headerBg = tableEl.headerBgColor || '#065f46';
          const headerText = tableEl.headerTextColor || '#ffffff';
          const cellBg = tableEl.cellBgColor || '#ffffff';
          const cellText = tableEl.cellTextColor || '#0f172a';
          const zebraStriping = Boolean(tableEl.zebraStriping);
          const zebraColor = tableEl.zebraColor || '#f8fafc';
          const globalAlign = tableEl.textAlign || 'left';
          const summaryRow = tableEl.summaryRow;

          return (
            <div
              className="w-full h-full overflow-hidden rounded-xl shadow-md flex flex-col select-none"
              style={{
                backgroundColor: cellBg,
                border: `${borderWidth}px solid ${borderColor}`,
              }}
            >
              <div className="w-full h-full overflow-auto">
                <table className="w-full h-full border-collapse">
                  <thead>
                    <tr style={{ backgroundColor: headerBg, color: headerText }}>
                      {tableEl.headers.map((h, cIdx) => {
                        const colAlign = tableEl.columnAlignments?.[cIdx] || globalAlign;
                        return (
                          <th
                            key={cIdx}
                            style={{
                              padding: `${cellPadding}px`,
                              borderBottom: `${borderWidth}px solid ${borderColor}`,
                              borderRight: `${borderWidth}px solid ${borderColor}`,
                              textAlign: colAlign,
                            }}
                            className="font-bold text-base tracking-wide"
                          >
                            {h}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody>
                    {tableEl.data.map((row, rIdx) => {
                      const isEven = rIdx % 2 === 0;
                      const rowBg = zebraStriping && !isEven ? zebraColor : cellBg;

                      return (
                        <tr
                          key={rIdx}
                          style={{ backgroundColor: rowBg, color: cellText }}
                          className="hover:bg-amber-100/30 transition-colors"
                        >
                          {row.map((cell, cIdx) => {
                            const colAlign = tableEl.columnAlignments?.[cIdx] || globalAlign;
                            const displayVal = evaluateTableCell(cell, tableEl.data);

                            return (
                              <td
                                key={cIdx}
                                style={{
                                  padding: `${cellPadding}px`,
                                  borderBottom: `${borderWidth}px solid ${borderColor}`,
                                  borderRight: `${borderWidth}px solid ${borderColor}`,
                                  textAlign: colAlign,
                                }}
                                className="text-base font-medium"
                              >
                                {displayVal}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>

                  {summaryRow?.enabled && (
                    <tfoot>
                      <tr
                        style={{
                          backgroundColor: zebraStriping ? zebraColor : cellBg,
                          color: cellText,
                          borderTop: `2px solid ${borderColor}`,
                        }}
                        className="font-bold text-base bg-slate-100/70"
                      >
                        {tableEl.headers.map((_, cIdx) => {
                          const colAlign = tableEl.columnAlignments?.[cIdx] || globalAlign;
                          const operation = summaryRow.operations[cIdx] || 'none';
                          const calculatedStat = calculateColumnSummary(
                            tableEl.data,
                            cIdx,
                            operation
                          );

                          return (
                            <td
                              key={cIdx}
                              style={{
                                padding: `${cellPadding}px`,
                                borderRight: `${borderWidth}px solid ${borderColor}`,
                                textAlign: colAlign,
                              }}
                              className="font-bold font-mono text-emerald-950"
                            >
                              {cIdx === 0 && operation === 'none' ? (
                                <span className="font-sans text-xs uppercase tracking-wider text-slate-700">
                                  {summaryRow.label || 'Total'}
                                </span>
                              ) : operation !== 'none' ? (
                                <div className="flex items-center gap-1 justify-start">
                                  <span className="text-[11px] text-slate-500 uppercase">
                                    {operation}:
                                  </span>
                                  <span className="font-bold">{calculatedStat}</span>
                                </div>
                              ) : null}
                            </td>
                          );
                        })}
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          );
        })()}

        {element.type === 'interactive' && (() => {
          const interEl = element as InteractiveElement;
          if (interEl.interactiveKind === 'button') {
            return (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick(e);
                }}
                className="w-full h-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold flex items-center justify-center gap-2 shadow-2xl transition active:scale-95 text-2xl px-6 cursor-pointer"
              >
                <MousePointer size={28} />
                <span>{interEl.label}</span>
              </button>
            );
          }

          if (interEl.interactiveKind === 'input_field') {
            return (
              <div className="w-full h-full flex flex-col justify-center">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={interEl.placeholder}
                    value={inputValues[element.id] || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInputValues({ ...inputValues, [element.id]: val });
                      dispatchTrigger(element.id, 'input_change', { value: val });
                      dispatchTrigger(element.id, 'condition_match', { value: val });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = inputValues[element.id] || '';
                        handleInputSubmit(interEl, val);
                        dispatchTrigger(element.id, 'input_submit', { value: val });
                        dispatchTrigger(element.id, 'condition_match', { value: val });
                      }
                    }}
                    className="flex-1 h-16 bg-white border-2 border-cyan-600 focus:border-cyan-500 rounded-xl px-5 text-2xl text-slate-900 placeholder-slate-400 shadow-xl"
                  />
                  <button
                    onClick={() => {
                      const val = inputValues[element.id] || '';
                      handleInputSubmit(interEl, val);
                      dispatchTrigger(element.id, 'input_submit', { value: val });
                      dispatchTrigger(element.id, 'condition_match', { value: val });
                    }}
                    className="px-6 h-16 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-lg cursor-pointer transition shadow-md"
                  >
                    Submit
                  </button>
                </div>
                {inputFeedbacks[element.id] && (
                  <div
                    className={`mt-2 p-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 ${
                      inputFeedbacks[element.id].success
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-50 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {inputFeedbacks[element.id].success ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>{inputFeedbacks[element.id].msg}</span>
                  </div>
                )}
              </div>
            );
          }

          if (interEl.interactiveKind === 'quiz_card') {
            return (
              <div className="w-full h-full bg-white border-2 border-slate-300 rounded-2xl p-8 flex flex-col justify-between shadow-2xl">
                <div>
                  <div className="flex items-center gap-2 text-cyan-700 text-base font-semibold mb-3">
                    <HelpCircle size={20} />
                    <span>Interactive Formative Quiz ({interEl.points} pts)</span>
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-8">
                    {interEl.question}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  {interEl.options.map((opt, idx) => {
                    const isSelected = quizSelections[element.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() =>
                          handleQuizSelect(interEl, opt.id, opt.isCorrect)
                        }
                        className={`p-5 rounded-xl border flex items-center justify-between text-xl text-left transition cursor-pointer ${
                          isSelected
                            ? opt.isCorrect
                              ? 'bg-emerald-100 border-emerald-600 text-emerald-900 font-semibold'
                              : 'bg-rose-100 border-rose-600 text-rose-900 font-semibold'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                        }`}
                      >
                        <span>
                          <strong className="text-cyan-700 mr-3">{String.fromCharCode(65 + idx)}.</strong>
                          {opt.text}
                        </span>
                        {isSelected && (
                          <span className="text-sm font-bold">
                            {opt.isCorrect ? '✅ Correct' : '❌ Try Again'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizSelections[element.id] && interEl.explanation && (
                  <p className="text-base text-slate-700 mt-4 bg-slate-50 p-4 rounded-xl border border-slate-300">
                    💡 <strong>Explanation:</strong> {interEl.explanation}
                  </p>
                )}
              </div>
            );
          }

          return null;
        })()}

        {element.type === 'frame' && (() => {
          const frameEl = element as FrameElement;
          return (
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: `${frameEl.borderRadius || 0}px`,
                border: `${frameEl.borderWidth || 1}px solid ${frameEl.borderColor || '#cbd5e1'}`,
                overflowY: frameEl.scrollDirection === 'vertical' || frameEl.scrollDirection === 'both' ? 'auto' : 'hidden',
                overflowX: frameEl.scrollDirection === 'horizontal' || frameEl.scrollDirection === 'both' ? 'auto' : 'hidden',
                backgroundColor: frameEl.backgroundColor || '#ffffff',
                ...(frameEl.backgroundGradient
                  ? {
                      background:
                        frameEl.backgroundGradient.type === 'linear'
                          ? `linear-gradient(${frameEl.backgroundGradient.angle}deg, ${frameEl.backgroundGradient.startColor}, ${frameEl.backgroundGradient.endColor})`
                          : `radial-gradient(circle, ${frameEl.backgroundGradient.startColor}, ${frameEl.backgroundGradient.endColor})`,
                    }
                  : {}),
              }}
              onScroll={(e) => {
                const target = e.currentTarget;
                dispatchTrigger(frameEl.id, 'scroll');
                if (frameEl.scrollDirection === 'horizontal') {
                  if (target.scrollLeft + target.clientWidth >= target.scrollWidth - 10) {
                    dispatchTrigger(frameEl.id, 'scroll_bottom');
                  }
                } else {
                  if (target.scrollTop + target.clientHeight >= target.scrollHeight - 10) {
                    dispatchTrigger(frameEl.id, 'scroll_bottom');
                  }
                }
              }}
              className="relative shadow-lg select-text"
            >
              <div
                style={{
                  width: `${frameEl.contentWidth}px`,
                  height: `${frameEl.contentHeight}px`,
                  position: 'relative',
                }}
              >
                {(frameEl.children || []).map((child) => (
                  <div
                    key={child.id}
                    style={{
                      position: 'absolute',
                      left: `${child.x}px`,
                      top: `${child.y}px`,
                      width: `${child.width}px`,
                      height: `${child.height}px`,
                      transform: `rotate(${child.rotation || 0}deg)`,
                      opacity: child.opacity ?? 1,
                      mixBlendMode: child.blendMode || 'normal',
                    }}
                  >
                    {child.type === 'text' && (
                      <div
                        style={{
                          fontSize: `${(child as TextElement).fontSize}px`,
                          fontFamily: (child as TextElement).fontFamily,
                          fontWeight: (child as TextElement).fontWeight,
                          color: (child as TextElement).textColor,
                          textAlign: (child as TextElement).textAlign,
                          lineHeight: (child as TextElement).lineHeight || 1.25,
                        }}
                        className="w-full h-full"
                      >
                        {(child as TextElement).content}
                      </div>
                    )}
                    {child.type === 'shape' && (
                      <ShapeRenderer element={child as ShapeElement} />
                    )}
                    {child.type === 'image' && (() => {
                      const imgEl = child as ImageElement;
                      const media = mediaRegistry.getAsset(imgEl.assetId);
                      const assetMeta = document.assets?.[imgEl.assetId];
                      const isHydrated = media?.objectUrl || (assetMeta && assetMeta.status === 'ready' && mediaRegistry.hasAsset(imgEl.assetId));

                      if (!isHydrated) {
                        return (
                          <div className="w-full h-full bg-slate-100 rounded flex items-center justify-center border border-dashed border-slate-300">
                            <span className="text-[10px] text-slate-400">Loading...</span>
                          </div>
                        );
                      }
                      return (
                        <img
                          src={media?.objectUrl}
                          alt={child.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: imgEl.objectFit || 'contain',
                            borderRadius: `${imgEl.borderRadius || 0}px`,
                          }}
                          className="select-none pointer-events-none"
                        />
                      );
                    })()}
                    {child.type === 'icon' && (() => {
                      const iconEl = child as IconElement;
                      const baseName = (iconEl.iconName || 'star').replace(/^(fa-(solid|regular)\s+fa-|fa-)/, '');
                      const stylePrefix = iconEl.iconStyle === 'regular' ? 'fa-regular' : 'fa-solid';
                      const iconClass = iconEl.className
                        ? iconEl.className.replace(/fa-(regular|solid)/, stylePrefix)
                        : `${stylePrefix} fa-${baseName}`;

                      return (
                        <div
                          style={{ color: iconEl.color || '#0284c7' }}
                          className="w-full h-full flex items-center justify-center select-none"
                        >
                          <i
                            className={iconClass}
                            style={{
                              fontSize: `${Math.min(child.width, child.height) * 0.8}px`,
                              lineHeight: 1,
                            }}
                          />
                        </div>
                      );
                    })()}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {element.type === 'image' && (() => {
          const imgEl = element as ImageElement;
          const assetMeta = document.assets[imgEl.assetId];
          const assetUrl = assetMeta?.dataUrl || mediaRegistry.getAssetBlobUrl(imgEl.assetId);

          if (!assetUrl) {
            return (
              <div className="w-full h-full bg-slate-800/80 rounded flex items-center justify-center p-3 animate-pulse">
                <ImageIcon className="size-8 text-slate-500" />
              </div>
            );
          }

          return (
            <img
              src={assetUrl}
              alt={assetMeta?.originalName || 'Slide Image'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: imgEl.objectFit || 'contain',
                borderRadius: `${imgEl.borderRadius || 0}px`,
              }}
              className="select-none"
              draggable={false}
            />
          );
        })()}

        {element.type === 'media' && (() => {
          const mediaEl = element as MediaElement;
          const assetMeta = document.assets[mediaEl.assetId];
          const assetUrl = assetMeta?.dataUrl || mediaRegistry.getAssetBlobUrl(mediaEl.assetId);

          if (!assetUrl) {
            return (
              <div className="w-full h-full bg-slate-800/80 rounded flex items-center justify-center p-3 animate-pulse">
                {mediaEl.mediaType === 'video' ? (
                  <Video className="size-8 text-slate-500" />
                ) : (
                  <Volume2 className="size-8 text-slate-500" />
                )}
              </div>
            );
          }

          if (mediaEl.mediaType === 'video') {
            return (
              <video
                id={`media-element-${mediaEl.id}`}
                src={assetUrl}
                controls={mediaEl.showControls ?? true}
                autoPlay={mediaEl.autoPlay}
                loop={mediaEl.loop}
                className="w-full h-full rounded-xl object-contain bg-black"
              />
            );
          }

          return (
            <div className="w-full h-full bg-slate-900 text-white rounded-2xl p-4 flex flex-col justify-between shadow-2xl border border-slate-700">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <Volume2 className="size-5" />
                </div>
                <div className="overflow-hidden">
                  <h4 className="text-base font-bold truncate text-slate-100">{assetMeta?.originalName || 'Audio Track'}</h4>
                  <span className="text-xs font-mono text-emerald-400">Audio Player</span>
                </div>
              </div>
              <audio
                id={`media-element-${mediaEl.id}`}
                src={assetUrl}
                controls
                autoPlay={mediaEl.autoPlay}
                loop={mediaEl.loop}
                className="w-full h-10 mt-3"
              />
            </div>
          );
        })()}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden select-none">
      {/* 16:9 Aspect Presentation Frame */}
      <div
        ref={slideFrameRef}
        onClick={advanceStep}
        style={{
          width: `${canvasWidth * scale}px`,
          height: `${canvasHeight * scale}px`,
          background: currentSlide.backgroundGradient
            ? currentSlide.backgroundGradient.type === 'radial'
              ? `radial-gradient(circle, ${currentSlide.backgroundGradient.startColor}, ${currentSlide.backgroundGradient.endColor})`
              : `linear-gradient(${currentSlide.backgroundGradient.angle ?? 135}deg, ${currentSlide.backgroundGradient.startColor}, ${currentSlide.backgroundGradient.endColor})`
            : (currentSlide.backgroundColor || '#ffffff'),
        }}
        className="relative overflow-hidden shadow-2xl bg-white cursor-default"
      >
        <div
          style={{
            width: `${canvasWidth}px`,
            height: `${canvasHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="absolute top-0 left-0"
        >
          {currentSlide.elements.map(renderElement)}
        </div>
      </div>

      {/* Floating Presentation Controls (Bottom Hover Overlay) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-950/80 backdrop-blur-md border border-slate-800 px-4 py-2 rounded-full flex items-center gap-4 text-slate-300 text-sm shadow-2xl opacity-20 hover:opacity-100 transition-opacity">
        <button
          onClick={prevSlide}
          disabled={presentationSlideIndex === 0}
          className="p-1 hover:text-cyan-400 disabled:opacity-30 cursor-pointer"
          title="Previous Slide (Left Arrow)"
        >
          <ChevronLeft size={20} />
        </button>

        <span className="font-mono text-xs">
          {presentationSlideIndex + 1} / {document.slides.length}
        </span>

        <button
          onClick={advanceStep}
          disabled={presentationSlideIndex === document.slides.length - 1}
          className="p-1 hover:text-cyan-400 disabled:opacity-30 cursor-pointer"
          title="Next Animation Step / Next Slide (Right Arrow / Space)"
        >
          <ChevronRight size={20} />
        </button>

        <span className="text-slate-700">|</span>

        <button
          onClick={exitPresentation}
          className="p-1 hover:text-red-400 cursor-pointer"
          title="Exit Presentation (Esc)"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
};

