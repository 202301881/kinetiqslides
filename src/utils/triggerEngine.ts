/**
 * KinetiQ Slides - Universal Interactive Trigger & Action Hook Engine
 * Universalized across standard web control event models.
 */

import {
  UniversalTriggerEvent,
  UniversalActionType,
  InteractiveHook,
  ConditionOperator,
  SingleCondition,
  CompoundCondition,
  ConditionalRule,
} from '../types/schema';

export interface TriggerMeta {
  type: UniversalTriggerEvent;
  label: string;
  category: 'pointer' | 'keyboard' | 'form' | 'conditional' | 'view';
  description: string;
}

export interface ActionMeta {
  type: UniversalActionType;
  label: string;
  category: 'visibility' | 'navigation' | 'variable' | 'state';
  description: string;
}

export const UNIVERSAL_TRIGGERS: TriggerMeta[] = [
  // Pointer events
  {
    type: 'click',
    label: 'Single Click / Tap',
    category: 'pointer',
    description: 'Triggered when the element is clicked or tapped.',
  },
  {
    type: 'double_click',
    label: 'Double Click',
    category: 'pointer',
    description: 'Triggered on rapid double-click of the element.',
  },
  {
    type: 'hover_enter',
    label: 'Mouse Enter (Hover)',
    category: 'pointer',
    description: 'Triggered when the mouse cursor enters the element boundary.',
  },
  {
    type: 'hover_leave',
    label: 'Mouse Leave',
    category: 'pointer',
    description: 'Triggered when the mouse cursor leaves the element boundary.',
  },
  {
    type: 'hold',
    label: 'Press & Hold (Long Press)',
    category: 'pointer',
    description: 'Triggered when mouse button is held down continuously.',
  },

  // Keyboard events
  {
    type: 'key_press',
    label: 'Keyboard Key Press',
    category: 'keyboard',
    description: 'Triggered when a specific key is pressed on the keyboard.',
  },

  // Drag & Drop
  {
    type: 'drag_start',
    label: 'Drag Started',
    category: 'pointer',
    description: 'Triggered as soon as dragging begins on this element.',
  },
  {
    type: 'drop',
    label: 'Dropped on Target',
    category: 'pointer',
    description: 'Triggered when element is dropped onto an accepting target.',
  },

  // Form & Inputs
  {
    type: 'input_change',
    label: 'Input Value Changed',
    category: 'form',
    description: 'Triggered whenever characters are typed into an input field.',
  },
  {
    type: 'input_submit',
    label: 'Input Enter / Submitted',
    category: 'form',
    description: 'Triggered when Enter key is pressed in an input field.',
  },
  {
    type: 'input_pass',
    label: 'Regex Matched / Correct Response (Pass)',
    category: 'form',
    description: 'Triggered when student input matches the defined regex criteria.',
  },
  {
    type: 'input_fail',
    label: 'Regex Mismatch / Incorrect Response (Fail)',
    category: 'form',
    description: 'Triggered when student input fails the defined regex criteria.',
  },

  // Conditional Logic
  {
    type: 'condition_match',
    label: 'Value / Regex Match (Condition)',
    category: 'conditional',
    description: 'Triggered when a value satisfies an exact, regex, or numerical comparison.',
  },
  {
    type: 'variable_change',
    label: 'Variable Value Changed',
    category: 'conditional',
    description: 'Triggered whenever a slide runtime variable changes value.',
  },

  // View / Lifecycle
  {
    type: 'in_view',
    label: 'Slide / Element Enters View',
    category: 'view',
    description: 'Triggered immediately when this slide or element appears on screen.',
  },
];

export const UNIVERSAL_ACTIONS: ActionMeta[] = [
  // Visibility
  {
    type: 'toggle_visibility',
    label: 'Toggle Visibility (Show / Hide)',
    category: 'visibility',
    description: 'Inverts target element between hidden and visible.',
  },
  {
    type: 'show_element',
    label: 'Show Element',
    category: 'visibility',
    description: 'Forces target element to become visible on slide.',
  },
  {
    type: 'hide_element',
    label: 'Hide Element',
    category: 'visibility',
    description: 'Forces target element to become hidden on slide.',
  },

  // Navigation
  {
    type: 'navigate_slide',
    label: 'Navigate to Slide',
    category: 'navigation',
    description: 'Jumps to next, previous, first, last, or a specific slide.',
  },

  // Variables
  {
    type: 'set_variable',
    label: 'Set Variable Value',
    category: 'variable',
    description: 'Assigns a value to a slide runtime state variable.',
  },
  {
    type: 'increment_variable',
    label: 'Increment Number Variable',
    category: 'variable',
    description: 'Adds or subtracts a numerical amount from a variable.',
  },
  {
    type: 'toggle_variable',
    label: 'Toggle Boolean Variable',
    category: 'variable',
    description: 'Inverts a true/false variable.',
  },

  // State
  {
    type: 'reset_slide',
    label: 'Reset Slide to Initial State',
    category: 'state',
    description: 'Resets all elements and inputs on current slide to default.',
  },
];

/**
 * Evaluates conditional statements (Exact, Regex, Numeric, Contains, etc.).
 */
export function evaluateCondition(
  actual: string | number | boolean | undefined | null,
  operator?: ConditionOperator | 'equals' | 'contains' | 'regex' | 'greater_than' | 'less_than',
  expected?: string,
  caseSensitive = false
): boolean {
  if (!operator || expected === undefined || expected === null) return true;

  const actualStr = actual === undefined || actual === null ? '' : String(actual);
  const compActual = caseSensitive ? actualStr.trim() : actualStr.trim().toLowerCase();
  const compExpected = caseSensitive ? expected.trim() : expected.trim().toLowerCase();

  switch (operator) {
    case 'equals':
      return compActual === compExpected;

    case 'not_equals':
      return compActual !== compExpected;

    case 'contains':
      return compActual.includes(compExpected);

    case 'regex':
    case 'regex_match':
      try {
        const regex = new RegExp(expected.trim(), caseSensitive ? undefined : 'i');
        return regex.test(actualStr.trim());
      } catch {
        return false;
      }

    case 'greater_than': {
      const numActual = parseFloat(actualStr);
      const numExpected = parseFloat(expected);
      return !isNaN(numActual) && !isNaN(numExpected) && numActual > numExpected;
    }

    case 'less_than': {
      const numActual = parseFloat(actualStr);
      const numExpected = parseFloat(expected);
      return !isNaN(numActual) && !isNaN(numExpected) && numActual < numExpected;
    }

    case 'greater_or_equal': {
      const numActual = parseFloat(actualStr);
      const numExpected = parseFloat(expected);
      return !isNaN(numActual) && !isNaN(numExpected) && numActual >= numExpected;
    }

    case 'less_or_equal': {
      const numActual = parseFloat(actualStr);
      const numExpected = parseFloat(expected);
      return !isNaN(numActual) && !isNaN(numExpected) && numActual <= numExpected;
    }

    default:
      return true;
  }
}

/**
 * Evaluates a single condition clause against runtime variables.
 */
export function evaluateSingleCondition(
  cond: SingleCondition,
  runtimeVariables: Record<string, any>
): boolean {
  const currentVal = runtimeVariables[cond.variableName];
  return evaluateCondition(
    currentVal,
    cond.operator,
    cond.targetValue,
    cond.caseSensitive
  );
}

/**
 * Evaluates a compound condition with AND / OR logical combinations.
 */
export function evaluateCompoundCondition(
  compound: CompoundCondition,
  runtimeVariables: Record<string, any>
): boolean {
  if (!compound.conditions || compound.conditions.length === 0) return true;

  if (compound.combinator === 'OR') {
    return compound.conditions.some((c) => evaluateSingleCondition(c, runtimeVariables));
  } else {
    // Default: 'AND' (all conditions must match)
    return compound.conditions.every((c) => evaluateSingleCondition(c, runtimeVariables));
  }
}

/**
 * Unified evaluation for ConditionalRule supporting both compound conditions
 * and legacy single-variable conditions.
 */
export function evaluateConditionRule(
  rule: ConditionalRule,
  runtimeVariables: Record<string, any>
): boolean {
  if (rule.compound && rule.compound.conditions && rule.compound.conditions.length > 0) {
    return evaluateCompoundCondition(rule.compound, runtimeVariables);
  }

  if (rule.variableName && rule.operator) {
    const currentVal = runtimeVariables[rule.variableName];
    return evaluateCondition(
      currentVal,
      rule.operator,
      rule.targetValue,
      rule.caseSensitive
    );
  }

  return true;
}

/**
 * Evaluates a condition gate on an ActionChainStep.
 * Returns true if gate passes (or if there is no gate), false if gate blocks execution.
 */
export function evaluateConditionGate(
  gate: CompoundCondition | SingleCondition | undefined,
  runtimeVariables: Record<string, any>
): boolean {
  if (!gate) return true;
  if ('combinator' in gate && Array.isArray((gate as CompoundCondition).conditions)) {
    return evaluateCompoundCondition(gate as CompoundCondition, runtimeVariables);
  }
  return evaluateSingleCondition(gate as SingleCondition, runtimeVariables);
}

/**
 * Checks if a hook matches an incoming runtime event.
 */
export function hookMatchesEvent(
  hook: InteractiveHook,
  incomingEvent: UniversalTriggerEvent,
  context?: {
    key?: string;
    value?: string | number | boolean;
    variableName?: string;
  }
): boolean {
  const hookTrigger = hook.trigger || hook.event;

  // Handle 'hover' alias to 'hover_enter'
  const normalizedTrigger = hookTrigger === ('hover' as any) ? 'hover_enter' : hookTrigger;
  const normalizedIncoming = incomingEvent === ('hover' as any) ? 'hover_enter' : incomingEvent;

  if (normalizedTrigger !== normalizedIncoming) {
    return false;
  }

  // Keyboard key check
  if (normalizedTrigger === 'key_press' && hook.triggerConfig?.key) {
    if (!context?.key) return false;
    const expected = hook.triggerConfig.key.toLowerCase();
    const actual = context.key.toLowerCase();
    return expected === actual;
  }

  // Variable change check
  if (normalizedTrigger === 'variable_change') {
    // If hook is configured with a specific condition on variable value
    if (hook.triggerConfig?.conditionOperator && hook.triggerConfig?.expectedValue !== undefined) {
      if (context?.value === undefined) return false;
      return evaluateCondition(
        context.value,
        hook.triggerConfig.conditionOperator,
        hook.triggerConfig.expectedValue,
        hook.triggerConfig.caseSensitive
      );
    }
    return true;
  }

  // Conditional match check
  if (normalizedTrigger === 'condition_match') {
    if (context?.value === undefined) return false;
    return evaluateCondition(
      context.value,
      hook.triggerConfig?.conditionOperator,
      hook.triggerConfig?.expectedValue,
      hook.triggerConfig?.caseSensitive
    );
  }

  return true;
}

