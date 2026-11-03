import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ConditionalRule,
  ConditionOperator,
  UniversalActionType,
  SingleCondition,
  CompoundCondition,
  LogicalCombinator,
  SubAction,
} from '../../types/schema';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  evaluateCondition,
  evaluateCompoundCondition,
} from '../../utils/triggerEngine';
import {
  X,
  Check,
  Split,
  Play,
  Sparkles,
  Plus,
  Trash2,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface ConditionBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRule?: ConditionalRule;
  onSaveRule: (rule: ConditionalRule) => void;
}

const OPERATOR_LABELS: { op: ConditionOperator; label: string; symbol: string }[] = [
  { op: 'equals', label: 'Is Equal To', symbol: '==' },
  { op: 'not_equals', label: 'Is Not Equal To', symbol: '!=' },
  { op: 'greater_than', label: 'Is Greater Than', symbol: '>' },
  { op: 'less_than', label: 'Is Less Than', symbol: '<' },
  { op: 'greater_or_equal', label: 'Is At Least', symbol: '>=' },
  { op: 'less_or_equal', label: 'Is At Most', symbol: '<=' },
  { op: 'contains', label: 'Contains Text', symbol: 'contains' },
  { op: 'regex_match', label: 'Matches Pattern (Regex)', symbol: 'regex' },
];

export const ConditionBuilderModal: React.FC<ConditionBuilderModalProps> = ({
  isOpen,
  onClose,
  initialRule,
  onSaveRule,
}) => {
  const { document, activeSlideId, runtimeVariables } = useDocumentStore();
  const activeSlide = document.slides.find((s) => s.id === activeSlideId);
  const slideElements = activeSlide?.elements || [];

  // Collect all known variables from store and slide input bindings
  const discoveredVariables = useMemo(() => {
    const set = new Set<string>(['score']);
    Object.keys(runtimeVariables).forEach((k) => {
      if (!k.startsWith('__')) set.add(k);
    });

    slideElements.forEach((el) => {
      if (el.type === 'interactive') {
        const binding = (el as any).variableBinding;
        if (binding) {
          set.add(binding);
          set.add(`${binding}_status`);
          set.add(`${binding}_correct`);
        }
      }
    });

    return Array.from(set);
  }, [runtimeVariables, slideElements]);

  // Determine initial condition mode: 'simple' vs 'compound'
  const isInitiallyCompound = Boolean(
    initialRule?.compound &&
    initialRule.compound.conditions &&
    initialRule.compound.conditions.length > 1
  );

  const [conditionMode, setConditionMode] = useState<'simple' | 'compound'>(
    isInitiallyCompound ? 'compound' : 'simple'
  );

  // Simple condition state
  const [simpleVar, setSimpleVar] = useState<string>(
    initialRule?.variableName ||
      (initialRule?.compound?.conditions[0]?.variableName) ||
      (discoveredVariables[0] || 'score')
  );
  const [simpleOp, setSimpleOp] = useState<ConditionOperator>(
    initialRule?.operator ||
      (initialRule?.compound?.conditions[0]?.operator) ||
      'equals'
  );
  const [simpleTarget, setSimpleTarget] = useState<string>(
    initialRule?.targetValue ||
      (initialRule?.compound?.conditions[0]?.targetValue) ||
      '10'
  );
  const [simpleCaseSensitive, setSimpleCaseSensitive] = useState<boolean>(
    initialRule?.caseSensitive ?? false
  );

  // Compound condition state
  const [combinator, setCombinator] = useState<LogicalCombinator>(
    initialRule?.compound?.combinator || 'AND'
  );
  const [compoundConditions, setCompoundConditions] = useState<SingleCondition[]>(() => {
    if (initialRule?.compound?.conditions && initialRule.compound.conditions.length > 0) {
      return initialRule.compound.conditions;
    }
    return [
      {
        id: `cond_1`,
        variableName: initialRule?.variableName || discoveredVariables[0] || 'score',
        operator: initialRule?.operator || 'greater_or_equal',
        targetValue: initialRule?.targetValue || '10',
        caseSensitive: initialRule?.caseSensitive ?? false,
      },
      {
        id: `cond_2`,
        variableName: discoveredVariables.find((v) => v.endsWith('_status')) || 'ans_status',
        operator: 'equals',
        targetValue: 'passed',
        caseSensitive: false,
      },
    ];
  });

  // Action sets for THEN branch
  const [matchActions, setMatchActions] = useState<SubAction[]>(() => {
    if (initialRule?.onMatchActions && initialRule.onMatchActions.length > 0) {
      return initialRule.onMatchActions;
    }
    if (initialRule?.onMatchAction) {
      return [
        {
          id: `match_${Date.now()}_1`,
          action: initialRule.onMatchAction,
          targetElementId: initialRule.onMatchTargetId || slideElements[0]?.id || '',
          actionPayload: initialRule.onMatchPayload,
        },
      ];
    }
    return [
      {
        id: `match_${Date.now()}_1`,
        action: 'show_element',
        targetElementId: slideElements[0]?.id || '',
      },
    ];
  });

  // Action sets for ELSE branch
  const hasInitialElse = Boolean(
    (initialRule?.onMismatchActions && initialRule.onMismatchActions.length > 0) ||
      initialRule?.onMismatchAction
  );
  const [hasElseBranch, setHasElseBranch] = useState<boolean>(hasInitialElse);
  const [mismatchActions, setMismatchActions] = useState<SubAction[]>(() => {
    if (initialRule?.onMismatchActions && initialRule.onMismatchActions.length > 0) {
      return initialRule.onMismatchActions;
    }
    if (initialRule?.onMismatchAction) {
      return [
        {
          id: `mis_${Date.now()}_1`,
          action: initialRule.onMismatchAction,
          targetElementId: initialRule.onMismatchTargetId || slideElements[1]?.id || slideElements[0]?.id || '',
          actionPayload: initialRule.onMismatchPayload,
        },
      ];
    }
    return [
      {
        id: `mis_${Date.now()}_1`,
        action: 'hide_element',
        targetElementId: slideElements[1]?.id || slideElements[0]?.id || '',
      },
    ];
  });

  // Interactive Live Testing Sandbox State
  const [sandboxOverrides, setSandboxOverrides] = useState<Record<string, string>>({});
  const [testResult, setTestResult] = useState<boolean | null>(null);

  // Initialize sandbox with current runtime variables
  const getActiveTestVariables = () => {
    const vars: string[] = [];
    if (conditionMode === 'simple') {
      if (simpleVar) vars.push(simpleVar);
    } else {
      compoundConditions.forEach((c) => {
        if (c.variableName && !vars.includes(c.variableName)) {
          vars.push(c.variableName);
        }
      });
    }
    return vars;
  };

  const syncSandboxFromSlide = () => {
    const vars = getActiveTestVariables();
    const synced: Record<string, string> = {};
    vars.forEach((v) => {
      synced[v] = runtimeVariables[v] !== undefined ? String(runtimeVariables[v]) : '';
    });
    setSandboxOverrides(synced);
  };

  // Evaluate sandbox live whenever dependencies change
  useEffect(() => {
    const vars = getActiveTestVariables();
    const evalEnv: Record<string, any> = { ...runtimeVariables };
    vars.forEach((v) => {
      if (sandboxOverrides[v] !== undefined) {
        evalEnv[v] = sandboxOverrides[v];
      }
    });

    let res = false;
    if (conditionMode === 'simple') {
      const val = evalEnv[simpleVar] !== undefined ? String(evalEnv[simpleVar]) : '';
      res = evaluateCondition(val, simpleOp, simpleTarget, simpleCaseSensitive);
    } else {
      const comp: CompoundCondition = {
        combinator,
        conditions: compoundConditions,
      };
      res = evaluateCompoundCondition(comp, evalEnv);
    }
    setTestResult(res);
  }, [
    conditionMode,
    simpleVar,
    simpleOp,
    simpleTarget,
    simpleCaseSensitive,
    combinator,
    compoundConditions,
    sandboxOverrides,
    runtimeVariables,
  ]);

  // Movable Dialog coordinates
  const [pos, setPos] = useState({ x: 260, y: 70 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      posX: pos.x,
      posY: pos.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      const maxX = Math.max(10, window.innerWidth - 620);
      const maxY = Math.max(10, window.innerHeight - 680);
      setPos({
        x: Math.min(Math.max(10, dragStartRef.current.posX + dx), maxX),
        y: Math.min(Math.max(10, dragStartRef.current.posY + dy), maxY),
      });
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  if (!isOpen) return null;

  const handleSave = () => {
    let rule: ConditionalRule;

    if (conditionMode === 'simple') {
      rule = {
        variableName: simpleVar.trim(),
        operator: simpleOp,
        targetValue: simpleTarget.trim(),
        caseSensitive: simpleCaseSensitive,
        onMatchActions: matchActions,
        onMatchAction: matchActions[0]?.action || 'show_element',
        onMatchTargetId: matchActions[0]?.targetElementId,
        onMatchPayload: matchActions[0]?.actionPayload,
        ...(hasElseBranch && mismatchActions.length > 0
          ? {
              onMismatchActions: mismatchActions,
              onMismatchAction: mismatchActions[0]?.action || 'hide_element',
              onMismatchTargetId: mismatchActions[0]?.targetElementId,
              onMismatchPayload: mismatchActions[0]?.actionPayload,
            }
          : {}),
      };
    } else {
      rule = {
        compound: {
          combinator,
          conditions: compoundConditions,
        },
        // Fallback backward compatibility fields
        variableName: compoundConditions[0]?.variableName || 'score',
        operator: compoundConditions[0]?.operator || 'equals',
        targetValue: compoundConditions[0]?.targetValue || '10',
        caseSensitive: compoundConditions[0]?.caseSensitive ?? false,
        onMatchActions: matchActions,
        onMatchAction: matchActions[0]?.action || 'show_element',
        onMatchTargetId: matchActions[0]?.targetElementId,
        onMatchPayload: matchActions[0]?.actionPayload,
        ...(hasElseBranch && mismatchActions.length > 0
          ? {
              onMismatchActions: mismatchActions,
              onMismatchAction: mismatchActions[0]?.action || 'hide_element',
              onMismatchTargetId: mismatchActions[0]?.targetElementId,
              onMismatchPayload: mismatchActions[0]?.actionPayload,
            }
          : {}),
      };
    }

    onSaveRule(rule);
    onClose();
  };

  // Plain English Summary representation
  const renderPlainEnglish = () => {
    if (conditionMode === 'simple') {
      const opMeta = OPERATOR_LABELS.find((o) => o.op === simpleOp);
      return (
        <span>
          <strong className="text-amber-950 font-bold">IF</strong> variable{' '}
          <code className="bg-white px-1.5 py-0.5 rounded border border-amber-300 font-mono text-amber-800 font-bold">
            {simpleVar || 'variable'}
          </code>{' '}
          <span className="font-semibold text-slate-700">{opMeta?.label.toLowerCase()}</span>{' '}
          <code className="bg-white px-1.5 py-0.5 rounded border border-amber-300 font-mono text-amber-800 font-bold">
            &ldquo;{simpleTarget}&rdquo;
          </code>
        </span>
      );
    } else {
      return (
        <span>
          <strong className="text-amber-950 font-bold">IF</strong>{' '}
          {compoundConditions.map((c, idx) => {
            const op = OPERATOR_LABELS.find((o) => o.op === c.operator);
            return (
              <span key={c.id}>
                {idx > 0 && (
                  <strong className="text-purple-700 font-bold px-1.5 uppercase">
                    {combinator}
                  </strong>
                )}
                (
                <code className="bg-white px-1 py-0.2 rounded border border-amber-300 font-mono text-amber-800 font-bold">
                  {c.variableName}
                </code>{' '}
                <span className="text-slate-700 font-medium">{op?.symbol}</span>{' '}
                <code className="bg-white px-1 py-0.2 rounded border border-amber-300 font-mono text-amber-800 font-bold">
                  &ldquo;{c.targetValue}&rdquo;
                </code>
                )
              </span>
            );
          })}
        </span>
      );
    }
  };

  const activeVars = getActiveTestVariables();

  return (
    <div
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      className="fixed z-50 w-[580px] bg-white rounded-2xl border border-slate-300 shadow-2xl flex flex-col overflow-hidden select-none animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Header Bar with Drag Handle */}
      <div
        onMouseDown={handleMouseDown}
        className="h-10 bg-slate-900 text-white px-3.5 flex items-center justify-between cursor-move shrink-0"
      >
        <div className="flex items-center gap-2">
          <Split className="size-3.5 text-amber-400" />
          <span className="font-bold text-xs tracking-tight">Conditional Statements &amp; Compound Branching</span>
          <span className="text-[10px] text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-1.5 py-0.2 rounded font-mono font-semibold">
            CvSU Logic Engine
          </span>
        </div>
        <button
          onClick={onClose}
          className="size-6 rounded-md hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="bg-slate-100 border-b border-slate-200 px-3 py-1.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1 bg-slate-200/80 p-0.5 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => setConditionMode('simple')}
            className={cn(
              'px-3 py-1 rounded-md transition cursor-pointer',
              conditionMode === 'simple'
                ? 'bg-white text-emerald-900 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            Simple Condition (1 Variable)
          </button>
          <button
            type="button"
            onClick={() => setConditionMode('compound')}
            className={cn(
              'px-3 py-1 rounded-md transition cursor-pointer flex items-center gap-1.5',
              conditionMode === 'compound'
                ? 'bg-white text-emerald-900 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <span>Compound Condition (AND / OR)</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1 rounded font-mono">
              Advanced
            </span>
          </button>
        </div>

        <span className="text-[11px] text-slate-500 font-medium">
          Zero-Code Visual Rules
        </span>
      </div>

      {/* Main Condition Form Body */}
      <div className="p-4 space-y-3.5 max-h-[500px] overflow-y-auto text-xs bg-slate-50/50">
        {/* Plain-English Statement Banner */}
        <div className="p-3 bg-amber-50/90 border border-amber-200/90 rounded-xl space-y-1 text-slate-800 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-amber-900 tracking-wider flex items-center gap-1">
            <Sparkles className="size-3 text-amber-600" />
            Plain-English Translation
          </span>
          <div className="text-xs leading-relaxed">
            {renderPlainEnglish()}:
            <div className="mt-1 text-[11px] text-emerald-900 font-medium flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-600" />
              <strong>THEN:</strong> Execute {matchActions.length} action(s)
            </div>
            {hasElseBranch && (
              <div className="text-[11px] text-rose-800 font-medium flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-rose-600" />
                <strong>ELSE:</strong> Execute {mismatchActions.length} action(s)
              </div>
            )}
          </div>
        </div>

        {/* Section 1: Condition Logic Configuration */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-emerald-700" />
              1. Condition Rule
            </span>
            {conditionMode === 'compound' && (
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-slate-500 font-semibold">Combinator:</span>
                <div className="flex items-center bg-slate-100 rounded-md p-0.5 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setCombinator('AND')}
                    className={cn(
                      'px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer',
                      combinator === 'AND'
                        ? 'bg-purple-700 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    AND (All Match)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCombinator('OR')}
                    className={cn(
                      'px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer',
                      combinator === 'OR'
                        ? 'bg-purple-700 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    OR (Any Match)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Simple Mode Inputs */}
          {conditionMode === 'simple' && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Variable</label>
                  <input
                    type="text"
                    list="discovered-vars-list"
                    value={simpleVar}
                    onChange={(e) => setSimpleVar(e.target.value)}
                    placeholder="e.g. score, ans_var"
                    className="w-full h-8 bg-slate-50 border border-slate-200 rounded px-2 text-xs font-mono font-medium text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
                  />
                  <datalist id="discovered-vars-list">
                    {discoveredVariables.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Comparison</label>
                  <select
                    value={simpleOp}
                    onChange={(e) => setSimpleOp(e.target.value as ConditionOperator)}
                    className="w-full h-8 bg-slate-50 border border-slate-200 rounded px-2 text-xs font-medium text-slate-800 focus:bg-white focus:border-emerald-600"
                  >
                    {OPERATOR_LABELS.map((o) => (
                      <option key={o.op} value={o.op}>
                        {o.symbol} ({o.label})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Target Value</label>
                  <input
                    type="text"
                    value={simpleTarget}
                    onChange={(e) => setSimpleTarget(e.target.value)}
                    placeholder="e.g. 10, passed"
                    className="w-full h-8 bg-slate-50 border border-slate-200 rounded px-2 text-xs font-mono font-medium text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <input
                  type="checkbox"
                  id="simple_cond_case"
                  checked={simpleCaseSensitive}
                  onChange={(e) => setSimpleCaseSensitive(e.target.checked)}
                  className="accent-emerald-700 cursor-pointer"
                />
                <label htmlFor="simple_cond_case" className="text-[11px] text-slate-600 cursor-pointer">
                  Case sensitive text comparison
                </label>
              </div>
            </div>
          )}

          {/* Compound Mode Clause List */}
          {conditionMode === 'compound' && (
            <div className="space-y-2">
              {compoundConditions.map((cond, idx) => (
                <div
                  key={cond.id}
                  className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <span className="size-4 bg-purple-100 text-purple-900 font-mono rounded flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      <span>Clause #{idx + 1}</span>
                    </span>
                    {compoundConditions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCompoundConditions((prev) => prev.filter((c) => c.id !== cond.id));
                        }}
                        className="text-slate-400 hover:text-rose-600 p-0.5 rounded cursor-pointer"
                        title="Remove clause"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      list="discovered-vars-list"
                      value={cond.variableName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompoundConditions((prev) =>
                          prev.map((c) => (c.id === cond.id ? { ...c, variableName: val } : c))
                        );
                      }}
                      placeholder="Variable name"
                      className="h-7 bg-white border border-slate-200 rounded px-2 text-xs font-mono font-medium text-slate-800"
                    />

                    <select
                      value={cond.operator}
                      onChange={(e) => {
                        const op = e.target.value as ConditionOperator;
                        setCompoundConditions((prev) =>
                          prev.map((c) => (c.id === cond.id ? { ...c, operator: op } : c))
                        );
                      }}
                      className="h-7 bg-white border border-slate-200 rounded px-1.5 text-xs text-slate-800"
                    >
                      {OPERATOR_LABELS.map((o) => (
                        <option key={o.op} value={o.op}>
                          {o.symbol} ({o.label})
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={cond.targetValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompoundConditions((prev) =>
                          prev.map((c) => (c.id === cond.id ? { ...c, targetValue: val } : c))
                        );
                      }}
                      placeholder="Target value"
                      className="h-7 bg-white border border-slate-200 rounded px-2 text-xs font-mono font-medium text-slate-800"
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const newClause: SingleCondition = {
                    id: `cond_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
                    variableName: discoveredVariables[0] || 'score',
                    operator: 'equals',
                    targetValue: 'passed',
                    caseSensitive: false,
                  };
                  setCompoundConditions((prev) => [...prev, newClause]);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-purple-800 font-bold hover:underline cursor-pointer pt-0.5"
              >
                <Plus className="size-3" />
                <span>Add Condition Clause</span>
              </button>
            </div>
          )}
        </div>

        {/* Section 2: THEN Branch (Match Action Set) */}
        <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-200 space-y-2.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-600" />
              2. When Condition Matches (THEN - True)
            </span>
            <button
              type="button"
              onClick={() => {
                const newAct: SubAction = {
                  id: `match_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
                  action: 'show_element',
                  targetElementId: slideElements[0]?.id || '',
                };
                setMatchActions((prev) => [...prev, newAct]);
              }}
              className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-semibold transition cursor-pointer"
            >
              <Plus className="size-3" /> Add Action
            </button>
          </div>

          <div className="space-y-2">
            {matchActions.map((sub, idx) => (
              <div
                key={sub.id}
                className="p-2 bg-white border border-emerald-200/80 rounded-lg flex items-center gap-2"
              >
                <span className="text-[10px] font-mono font-bold text-emerald-800 shrink-0">
                  #{idx + 1}
                </span>

                <select
                  value={sub.action}
                  onChange={(e) => {
                    const act = e.target.value as UniversalActionType;
                    setMatchActions((prev) =>
                      prev.map((a) => (a.id === sub.id ? { ...a, action: act } : a))
                    );
                  }}
                  className="h-7 bg-slate-50 border border-slate-200 rounded px-1.5 text-xs text-slate-800 font-medium flex-1"
                >
                  <optgroup label="Visibility">
                    <option value="show_element">Show Element</option>
                    <option value="hide_element">Hide Element</option>
                    <option value="toggle_visibility">Toggle Visibility</option>
                  </optgroup>
                  <optgroup label="Animation">
                    <option value="play_animation">Play Animation</option>
                  </optgroup>
                  <optgroup label="Navigation">
                    <option value="navigate_slide">Navigate to Next Slide</option>
                  </optgroup>
                  <optgroup label="Variables">
                    <option value="set_variable">Set Variable</option>
                    <option value="increment_variable">Increment Score (+1)</option>
                    <option value="toggle_variable">Toggle Variable</option>
                  </optgroup>
                  <optgroup label="Media">
                    <option value="play_media">Play Media</option>
                    <option value="pause_media">Pause Media</option>
                  </optgroup>
                  <optgroup label="State">
                    <option value="reset_slide">Reset Slide</option>
                  </optgroup>
                </select>

                <select
                  value={sub.targetElementId || ''}
                  onChange={(e) => {
                    const targetId = e.target.value;
                    setMatchActions((prev) =>
                      prev.map((a) => (a.id === sub.id ? { ...a, targetElementId: targetId } : a))
                    );
                  }}
                  className="h-7 bg-slate-50 border border-slate-200 rounded px-1.5 text-xs text-slate-800 flex-1"
                >
                  <option value="">-- Target Element --</option>
                  {slideElements.map((el) => (
                    <option key={el.id} value={el.id}>
                      {el.name} ({el.type})
                    </option>
                  ))}
                </select>

                {matchActions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMatchActions((prev) => prev.filter((a) => a.id !== sub.id));
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                    title="Remove action"
                  >
                    <Trash2 className="size-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: ELSE Branch (Mismatch Action Set - Optional) */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-rose-500" />
              3. Otherwise (ELSE Branch)
            </span>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer font-semibold select-none">
              <input
                type="checkbox"
                checked={hasElseBranch}
                onChange={(e) => setHasElseBranch(e.target.checked)}
                className="accent-rose-600 cursor-pointer"
              />
              <span>Enable Else Action(s)</span>
            </label>
          </div>

          {hasElseBranch && (
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">
                  Executed if condition is NOT met
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newAct: SubAction = {
                      id: `mis_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
                      action: 'show_element',
                      targetElementId: slideElements[1]?.id || slideElements[0]?.id || '',
                    };
                    setMismatchActions((prev) => [...prev, newAct]);
                  }}
                  className="inline-flex items-center gap-1 text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 px-2 py-0.5 rounded font-semibold transition cursor-pointer"
                >
                  <Plus className="size-3" /> Add Else Action
                </button>
              </div>

              {mismatchActions.map((sub, idx) => (
                <div
                  key={sub.id}
                  className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2"
                >
                  <span className="text-[10px] font-mono font-bold text-rose-700 shrink-0">
                    #{idx + 1}
                  </span>

                  <select
                    value={sub.action}
                    onChange={(e) => {
                      const act = e.target.value as UniversalActionType;
                      setMismatchActions((prev) =>
                        prev.map((a) => (a.id === sub.id ? { ...a, action: act } : a))
                      );
                    }}
                    className="h-7 bg-white border border-slate-200 rounded px-1.5 text-xs text-slate-800 font-medium flex-1"
                  >
                    <option value="hide_element">Hide Element</option>
                    <option value="show_element">Show Element (e.g. Hint Card)</option>
                    <option value="toggle_visibility">Toggle Visibility</option>
                    <option value="play_animation">Play Animation (e.g. Shake/Teeter)</option>
                    <option value="reset_slide">Reset Slide Inputs</option>
                  </select>

                  <select
                    value={sub.targetElementId || ''}
                    onChange={(e) => {
                      const targetId = e.target.value;
                      setMismatchActions((prev) =>
                        prev.map((a) => (a.id === sub.id ? { ...a, targetElementId: targetId } : a))
                      );
                    }}
                    className="h-7 bg-white border border-slate-200 rounded px-1.5 text-xs text-slate-800 flex-1"
                  >
                    <option value="">-- Target Element --</option>
                    {slideElements.map((el) => (
                      <option key={el.id} value={el.id}>
                        {el.name} ({el.type})
                      </option>
                    ))}
                  </select>

                  {mismatchActions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMismatchActions((prev) => prev.filter((a) => a.id !== sub.id));
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      title="Remove action"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 4: Live Interactive Testing Sandbox */}
        <div className="bg-slate-100/80 p-3 rounded-xl border border-slate-300/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Play className="size-3 text-amber-600" fill="currentColor" />
              Live Evaluation Sandbox
            </span>
            <button
              type="button"
              onClick={syncSandboxFromSlide}
              className="inline-flex items-center gap-1 text-[10px] text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded font-medium transition cursor-pointer"
              title="Pull current variable values from slide runtime"
            >
              <RefreshCw className="size-2.5" />
              <span>Pull Live Slide Values</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {activeVars.map((v) => (
              <div key={v} className="flex items-center gap-1.5 bg-white p-1 rounded border border-slate-200">
                <span className="text-[10px] font-mono font-bold text-slate-600 truncate max-w-[90px]" title={v}>
                  {v}
                </span>
                <span className="text-slate-400 text-xs">:</span>
                <input
                  type="text"
                  value={sandboxOverrides[v] ?? (runtimeVariables[v] !== undefined ? String(runtimeVariables[v]) : '')}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSandboxOverrides((prev) => ({ ...prev, [v]: val }));
                  }}
                  placeholder="value"
                  className="h-6 flex-1 bg-slate-50 border border-slate-200 rounded px-1.5 text-xs font-mono text-slate-900"
                />
              </div>
            ))}
          </div>

          <div className="pt-1 flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-medium">
              Real-time Condition Result:
            </span>
            <span
              className={cn(
                'text-[10px] font-bold px-2.5 py-0.5 rounded font-mono',
                testResult
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-rose-100 text-rose-800 border border-rose-300'
              )}
            >
              {testResult
                ? '✅ MATCH (TRUE) ➔ THEN branch executes'
                : '❌ MISMATCH (FALSE) ➔ ELSE branch executes (or gated)'}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="h-12 bg-slate-100 border-t border-slate-200 px-3.5 flex items-center justify-between shrink-0">
        <span className="text-[11px] text-slate-500 font-medium">
          CvSU Interactive Logic &bull; Non-programming
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg hover:bg-slate-200/80 text-slate-600 text-xs font-semibold transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-beautiful-sm cursor-pointer border border-emerald-900/60"
          >
            <Check className="size-3.5" />
            <span>Save Condition Rule</span>
          </button>
        </div>
      </div>
    </div>
  );
};
