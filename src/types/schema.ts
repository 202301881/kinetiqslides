/**
 * KinetiQ Slides - Core Document & System Data Contracts
 * Compliant with ISO/IEC 25010 Standards and CvSU-LSHS Educational Requirements
 */

export type DocumentId = string;
export type SlideId = string;
export type ElementId = string;
export type AssetId = string;

// ==========================================
// 1. Presentation Document Manifest & Model
// ==========================================

export interface PresentationManifest {
  formatVersion: '1.0.0';
  id: DocumentId;
  title: string;
  author: string;
  subject?: string;
  createdAt: string;
  updatedAt: string;
  appVersion: string;
  thumbnail?: string; // Path or base64 preview
}

export interface DocumentSettings {
  aspectRatio: '16:9' | '4:3' | 'custom';
  dimensions: { width: number; height: number }; // Defaults: 1920 x 1080
  theme: 'dark' | 'light' | 'system';
  autoSaveIntervalMs: number; // 0 for off, default 30000 (30s)
  locale: string;
}

export interface PresentationDocument {
  manifest: PresentationManifest;
  settings: DocumentSettings;
  slides: Slide[];
  assets: Record<AssetId, AssetMetadata>;
  variables: Record<string, string | number | boolean>; // Dynamic slide state variables for math & logic
}

// ==========================================
// 2. Slide Specifications
// ==========================================

export type SlideTransitionType =
  | 'none'
  | 'fade'
  | 'slide_left'
  | 'slide_right'
  | 'slide_up'
  | 'slide_down'
  | 'zoom'
  | 'flip';

export interface SlideTransition {
  type: SlideTransitionType;
  duration: number; // in seconds, e.g. 0.5
  timingFunction: 'linear' | 'ease' | 'ease-in-out' | 'cubic-bezier';
  bezierCurve?: string; // CSS cubic-bezier string e.g. "0.42, 0, 0.58, 1"
}

export type LayerBlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge';

export type StrokeStyleType = 'solid' | 'dashed' | 'dotted' | 'none';

export interface GradientConfig {
  type: 'linear' | 'radial';
  angle: number; // In degrees e.g. 135
  startColor: string;
  endColor: string;
}

export interface Slide {
  id: SlideId;
  order: number;
  title: string;
  backgroundColor: string;
  backgroundGradient?: GradientConfig;
  backgroundImageAssetId?: AssetId;
  transition: SlideTransition;
  elements: SlideElement[];
  notes: string; // Speaker notes
  hidden?: boolean;
}

// ==========================================
// 3. Slide Element Model (Discriminated Union)
// ==========================================

export interface BaseElement {
  id: ElementId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number; // In degrees
  opacity: number;  // 0.0 to 1.0
  blendMode?: LayerBlendMode;
  zIndex: number;
  isLocked: boolean;
  isHidden: boolean;
  animations: ElementAnimation[];
  interactiveHooks: InteractiveHook[];
}

export interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: 'normal' | 'bold' | '600' | '800';
  fontStyle: 'normal' | 'italic';
  textAlign: 'left' | 'center' | 'right' | 'justify';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  underline?: boolean;
  strikethrough?: boolean;
  textColor: string;
  backgroundColor?: string;
  lineHeight?: number;
  letterSpacing?: number;
}

export type ShapeType =
  // Basic Shapes
  | 'rectangle'
  | 'rounded_rectangle'
  | 'circle'
  | 'triangle'
  | 'right_triangle'
  | 'diamond'
  | 'parallelogram'
  | 'trapezoid'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'cross'
  | 'cylinder'
  | 'cube'
  | 'heart'
  | 'cloud'
  // Block Arrows
  | 'arrow_right'
  | 'arrow_left'
  | 'arrow_up'
  | 'arrow_down'
  | 'arrow_left_right'
  | 'arrow_up_down'
  | 'chevron_arrow'
  | 'arrow_corner'
  // Callouts & Stars
  | 'star'
  | 'star_4'
  | 'star_5'
  | 'star_6'
  | 'star_8'
  | 'speech_bubble'
  | 'oval_callout'
  | 'thought_bubble'
  // Equation Shapes
  | 'plus'
  | 'minus'
  | 'multiply'
  | 'divide'
  | 'equal'
  | 'not_equal'
  | 'greater_equal'
  | 'less_equal';

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: ShapeType;
  fillColor: string;
  fillType?: 'solid' | 'gradient';
  gradient?: GradientConfig;
  strokeColor: string;
  strokeWidth: number;
  strokeStyle?: StrokeStyleType;
  borderRadius?: number; // For rounded rects
}

export interface LineElement extends BaseElement {
  type: 'line';
  strokeColor: string;
  strokeWidth: number;
  lineStyle: 'solid' | 'dashed' | 'dotted';
  arrowStart: boolean;
  arrowEnd: boolean;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  assetId: AssetId;
  objectFit: 'contain' | 'cover' | 'fill';
  borderRadius?: number;
}

export interface MediaElement extends BaseElement {
  type: 'media';
  mediaType: 'video' | 'audio';
  assetId: AssetId;
  autoPlay: boolean;
  loop: boolean;
  showControls: boolean;
}

export interface IconElement extends BaseElement {
  type: 'icon';
  iconName: string; // Identifier
  className?: string; // FontAwesome or SVG class
  iconStyle?: 'solid' | 'regular';
  color: string;
}

export type TableAlignment = 'left' | 'center' | 'right';

export type TableSummaryOperation = 'none' | 'sum' | 'avg' | 'count' | 'min' | 'max';

export interface TableSummaryRow {
  enabled: boolean;
  label: string; // e.g. "Total", "Summary", "Average"
  operations: TableSummaryOperation[]; // Per column summary operation
}

export type TableThemeType =
  | 'cvsu_emerald'
  | 'modern_slate'
  | 'clean_indigo'
  | 'vibrant_crimson'
  | 'minimal_outline'
  | 'custom';

export interface TableElement extends BaseElement {
  type: 'table';
  rows: number;
  cols: number;
  headers: string[];
  data: string[][];
  headerBgColor: string;
  headerTextColor?: string;
  cellBgColor: string;
  cellTextColor?: string;
  borderColor: string;
  borderWidth?: number; // 0, 1, 2 px
  cellPadding?: number; // 4 to 20 px
  zebraStriping?: boolean; // alternating row background
  zebraColor?: string; // e.g. '#f8fafc'
  textAlign?: TableAlignment;
  columnAlignments?: TableAlignment[]; // Per-column alignment
  summaryRow?: TableSummaryRow; // Dynamic formula summary row
  tableTheme?: TableThemeType;
}

export interface ChartElement extends BaseElement {
  type: 'chart';
  chartType: 'bar' | 'line' | 'pie';
  title: string;
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color: string;
  }[];
}

// ==========================================
// 4. Interactive Components (Core Differentiator)
// ==========================================

export type InteractiveKind =
  | 'input_field'
  | 'button'
  | 'draggable'
  | 'drop_zone'
  | 'quiz_card'
  | 'canvas_sketch';

export interface InteractiveBase extends BaseElement {
  type: 'interactive';
  interactiveKind: InteractiveKind;
}

export interface InteractiveInputElement extends InteractiveBase {
  interactiveKind: 'input_field';
  placeholder: string;
  defaultValue: string;
  variableBinding?: string; // Ties input value to state variable
  points?: number; // Formative engagement score points (default: 1)
  validationRule?: {
    type: 'exact' | 'regex' | 'numeric_range';
    expected: string; // The regex pattern or answer
    tolerance?: number;
    flags?: string; // e.g. 'i' for case-insensitive
    shorthand?: string; // Human-friendly shorthand meaning (e.g. "Has letters only")
    patternName?: string; // Title of the preset
  };
  feedbackOnSuccess?: string;
  feedbackOnFailure?: string;
}

export interface RegexPreset {
  id: string;
  name: string;
  shorthand: string; // Human-readable shorthand meaning
  category: 'fundamental' | 'academic_stem' | 'contact_formats' | 'structural';
  pattern: string;
  flags?: string;
  sampleValid: string[];
  sampleInvalid: string[];
  explanation: string;
}

export interface InteractiveButtonElement extends InteractiveBase {
  interactiveKind: 'button';
  label: string;
  variant: 'primary' | 'secondary' | 'accent' | 'success' | 'danger';
  action: {
    type: 'trigger_hook' | 'next_slide' | 'prev_slide' | 'jump_slide' | 'reset_slide';
    targetSlideId?: SlideId;
  };
}

export interface InteractiveDraggableElement extends InteractiveBase {
  interactiveKind: 'draggable';
  content: string; // Text or icon
  dragTag: string; // Used to match with drop zone
  snapBackOnMiss: boolean;
  correctDropZoneId?: ElementId;
}

export interface InteractiveDropZoneElement extends InteractiveBase {
  interactiveKind: 'drop_zone';
  acceptedTags: string[];
  label: string;
  highlightColor: string;
}

export interface InteractiveQuizCardElement extends InteractiveBase {
  interactiveKind: 'quiz_card';
  question: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  explanation?: string;
  points: number;
  showFeedbackImmediately: boolean;
}

export interface InteractiveCanvasSketchElement extends InteractiveBase {
  interactiveKind: 'canvas_sketch';
  brushColor: string;
  brushSize: number;
  allowClear: boolean;
}

export type InteractiveElement =
  | InteractiveInputElement
  | InteractiveButtonElement
  | InteractiveDraggableElement
  | InteractiveDropZoneElement
  | InteractiveQuizCardElement
  | InteractiveCanvasSketchElement;

// ==========================================
// 4b. Scrollable Frame Container Element
// ==========================================

export type ScrollDirection = 'vertical' | 'horizontal' | 'both';

export interface FrameElement extends BaseElement {
  type: 'frame';
  contentWidth: number;   // Virtual inner scrollable width
  contentHeight: number;  // Virtual inner scrollable height
  scrollDirection: ScrollDirection; // 'vertical' | 'horizontal' | 'both'
  backgroundColor?: string;
  backgroundGradient?: GradientConfig;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  showScrollbars?: boolean;
  children: SlideElement[];
  initialScrollX?: number;
  initialScrollY?: number;
}

export type SlideElement =
  | TextElement
  | ShapeElement
  | LineElement
  | ImageElement
  | MediaElement
  | IconElement
  | TableElement
  | ChartElement
  | InteractiveElement
  | FrameElement;

// ==========================================
// 5. Animations & Universal Interactive Event Hooks
// ==========================================

export type AnimationCategory = 'entrance' | 'emphasis' | 'exit';

export type EntrancePreset =
  | 'fade_in'
  | 'slide_in_up'
  | 'slide_in_down'
  | 'slide_in_left'
  | 'slide_in_right'
  | 'zoom_in'
  | 'bounce_in';

export type EmphasisPreset =
  | 'pulse'
  | 'flash'
  | 'shake'
  | 'spin'
  | 'bounce'
  | 'teeter';

export type ExitPreset =
  | 'fade_out'
  | 'slide_out_down'
  | 'slide_out_up'
  | 'slide_out_left'
  | 'slide_out_right'
  | 'zoom_out';

export type AnimationPreset = EntrancePreset | EmphasisPreset | ExitPreset;

export type AnimationTimingMode =
  | 'on_slide_enter'
  | 'on_click'
  | 'with_previous'
  | 'after_previous'
  | 'on_hover'
  | 'hook';

export interface KeyframeStep {
  offset: number; // 0.0 to 1.0
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  rotation?: number;
}

export interface ElementAnimation {
  id: string;
  category?: AnimationCategory;
  preset: AnimationPreset | 'custom_keyframes';
  trigger: AnimationTimingMode;
  duration: number; // Seconds
  delay: number;    // Seconds
  easing: string;   // e.g. 'power2.out', 'back.out', or 'linear'
  bezierCurve?: string; // CSS cubic-bezier string e.g. "0.25, 0.1, 0.25, 1"
  repeat: number;   // 0 for once, -1 for infinite
  keyframes?: KeyframeStep[];
}

/**
 * Universal Event Triggers (Input Events)
 * Covers all valid web control interaction paradigms:
 * - Pointer: Click, Double Click, Hover Enter/Leave, Hold (Long Press)
 * - Keyboard: Key Press (specific keys)
 * - Drag & Drop: Drag Start, Drop on Target
 * - Form Controls: Input Change, Input Submit
 * - Conditionals: Condition / Regex / Value Match
 * - Visibility: When element or slide comes into view
 */
export type UniversalTriggerEvent =
  | 'click'
  | 'double_click'
  | 'hover_enter'
  | 'hover_leave'
  | 'hold'
  | 'key_press'
  | 'drag_start'
  | 'drop'
  | 'input_change'
  | 'input_submit'
  | 'input_pass'
  | 'input_fail'
  | 'condition_match'
  | 'variable_change'
  | 'in_view'
  | 'scroll'
  | 'scroll_bottom';

// Backward compatibility alias
export type HookTriggerEvent = UniversalTriggerEvent;

export interface TriggerConfig {
  key?: string; // For 'key_press' (e.g. 'Enter', 'Space', 'ArrowRight', 'a', etc.)
  holdDurationMs?: number; // Duration in ms for 'hold' (default: 600ms)
  conditionOperator?: 'equals' | 'contains' | 'regex' | 'greater_than' | 'less_than';
  expectedValue?: string;
  caseSensitive?: boolean;
}

/**
 * Universal Output Actions (What happens when triggered)
 * Clean, declarative actions without unnecessary macro bloat.
 */
export type UniversalActionType =
  | 'toggle_visibility'
  | 'show_element'
  | 'hide_element'
  | 'play_animation'
  | 'navigate_slide'
  | 'set_variable'
  | 'increment_variable'
  | 'toggle_variable'
  | 'reset_slide'
  | 'play_media'
  | 'pause_media'
  | 'toggle_media'
  | 'mute_media';

// Backward compatibility alias
export type HookActionType = UniversalActionType;

export interface ActionPayload {
  navigationTarget?: 'next' | 'prev' | 'first' | 'last' | SlideId;
  animationPreset?: AnimationPreset;
  variableName?: string;
  variableValue?: string | number | boolean;
  variableDelta?: number;
  expression?: string;
  message?: string;
}

/**
 * A sub-action inside a multi-action step
 */
export interface SubAction {
  id: string;
  action: UniversalActionType;
  targetElementId?: ElementId;
  actionPayload?: ActionPayload;
}

/**
 * A step in an interactive trigger chain.
 * Can execute multiple actions simultaneously (e.g. show A, hide B, play sound at once),
 * or sequentially with a designated delay.
 */
/**
 * Single condition clause comparing a variable to a target threshold.
 */
export interface SingleCondition {
  id: string;
  variableName: string;
  operator: ConditionOperator;
  targetValue: string;
  caseSensitive?: boolean;
}

export type LogicalCombinator = 'AND' | 'OR';

/**
 * Compound condition grouping multiple SingleConditions with AND / OR boolean logic.
 */
export interface CompoundCondition {
  combinator: LogicalCombinator; // 'AND' (all must be satisfied) or 'OR' (any satisfied)
  conditions: SingleCondition[];
}

/**
 * A step in an interactive trigger chain.
 * Can execute multiple actions simultaneously or sequentially with delay.
 * Supports conditional gating (unless condition is met, this step will not be triggered).
 */
export interface ActionChainStep {
  id: string;
  name?: string;
  executionMode: 'simultaneous' | 'sequence';
  delayMs?: number; // Pre-delay before firing this step
  conditionGate?: CompoundCondition | SingleCondition; // Unless condition is met, step is blocked
  gateFailureAction?: SubAction; // Optional remediation/feedback action if condition gate blocks
  actions: SubAction[];
}

/**
 * Visual Conditional Rule for interactive branching without coded macros
 */
export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'greater_than'
  | 'less_than'
  | 'greater_or_equal'
  | 'less_or_equal'
  | 'contains'
  | 'regex_match';

export interface ConditionalRule {
  id?: string;
  name?: string;
  // Single condition parameters (backward compatible)
  variableName?: string;
  operator?: ConditionOperator;
  targetValue?: string;
  caseSensitive?: boolean;
  // Compound condition parameters (AND / OR)
  compound?: CompoundCondition;
  // Set of actions when condition is satisfied
  onMatchActions?: SubAction[];
  // Set of actions when condition is NOT satisfied (Else)
  onMismatchActions?: SubAction[];
  // Single action legacy compatibility
  onMatchAction?: UniversalActionType;
  onMatchTargetId?: ElementId;
  onMatchPayload?: ActionPayload;
  onMismatchAction?: UniversalActionType;
  onMismatchTargetId?: ElementId;
  onMismatchPayload?: ActionPayload;
}

export type ChainProgressionMode = 'all_at_once' | 'step_by_click';

export interface InteractiveHook {
  id: string;
  name: string;
  trigger: UniversalTriggerEvent;
  event?: UniversalTriggerEvent; // Alias for backwards compatibility
  triggerConfig?: TriggerConfig;
  targetElementId?: ElementId;
  action: UniversalActionType;
  actionPayload?: ActionPayload;
  // Multi-action chaining (allows multiple simultaneous, sequential, or click-by-click actions)
  chainSteps?: ActionChainStep[];
  chainProgressionMode?: ChainProgressionMode; // 'all_at_once' (default) vs 'step_by_click'
  chainLoop?: boolean; // When step_by_click is active, whether to cycle back to Step 1 (default: false)
  // Dedicated conditional logic rule (no code macros)
  conditionalRule?: ConditionalRule;
}

// ==========================================
// 6. Assets & File System Metadata
// ==========================================

export interface AssetMetadata {
  id: AssetId;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  localPath: string; // Relative path inside .kqs archive (e.g. "media/img1.png")
  dataUrl?: string;  // Cached runtime data/object URL (blob:...)
  status?: 'registered' | 'loading' | 'ready' | 'error';
}

// ==========================================
// 7. Presentation Runtime & Engagement Logging
// ==========================================

export interface EngagementLogEntry {
  id: string;
  timestamp: number;
  slideId: SlideId;
  elementId?: ElementId;
  eventType: 'quiz_attempt' | 'input_submission' | 'drag_drop' | 'slide_visit';
  studentResponse?: string;
  isCorrect?: boolean;
  scoreAwarded?: number;
}

export interface EngagementReport {
  presentationId: DocumentId;
  startTime: string;
  endTime: string;
  totalSlidesPresented: number;
  interactionsCount: number;
  quizScoreSum: number;
  totalQuizPoints: number;
  logs: EngagementLogEntry[];
}

// ==========================================
// 8. Dual-Window Presenter/Audience IPC Protocol
// ==========================================

export type PresenterSyncAction =
  | { type: 'NAVIGATE'; slideIndex: number }
  | { type: 'INTERACTION_EVENT'; elementId: ElementId; eventData: unknown }
  | { type: 'RESET_SLIDE'; slideId: SlideId }
  | { type: 'UPDATE_VARIABLE'; key: string; value: string | number | boolean }
  | { type: 'TIMER_STATE'; isRunning: boolean; elapsedSeconds: number };

export interface PresenterSyncPayload {
  source: 'presenter' | 'audience';
  timestamp: number;
  action: PresenterSyncAction;
}

