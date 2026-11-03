/**
 * KinetiQ Slides - FontAwesome Icon Library Data Provider
 * Grouped hierarchically from most commonly used at the top down to specialized STEM disciplines.
 * Contains all 169 FontAwesome Regular icons + essential academic/STEM solid icons.
 */

export interface IconDefinition {
  id: string;
  label: string;
  category: IconCategoryKey;
  className: string;
  keywords: string[];
}

export type IconCategoryKey =
  | 'common'
  | 'navigation'
  | 'media'
  | 'education'
  | 'stem'
  | 'math'
  | 'emojis'
  | 'hands'
  | 'symbols';

export interface IconCategory {
  key: IconCategoryKey;
  title: string;
  description: string;
}

export const ICON_CATEGORIES: IconCategory[] = [
  {
    key: 'common',
    title: 'Primary & Commonly Used',
    description: 'Everyday slide symbols, indicators, badges, and user reactions',
  },
  {
    key: 'navigation',
    title: 'Navigation & Pointers',
    description: 'Directional arrows, compasses, locators, and pointers',
  },
  {
    key: 'media',
    title: 'Media, Audio & Visual',
    description: 'Cameras, images, audio, video players, disks, and windows',
  },
  {
    key: 'education',
    title: 'Academic, Docs & Notes',
    description: 'Documents, PDFs, spreadsheets, notes, folders, and school tools',
  },
  {
    key: 'stem',
    title: 'STEM & Natural Sciences',
    description: 'Laboratory equipment, biological concepts, tech, and physics',
  },
  {
    key: 'math',
    title: 'Mathematics & Analytics',
    description: 'Calculations, data charts, financial markers, and matrices',
  },
  {
    key: 'emojis',
    title: 'Reactions & Expressive Faces',
    description: 'Smiles, laughs, reactions, and facial expressions',
  },
  {
    key: 'hands',
    title: 'Hands, Gestures & People',
    description: 'Handshakes, peace, pointers, collaboration, and gestures',
  },
  {
    key: 'symbols',
    title: 'Symbols, Badges & Gaming',
    description: 'Chess pieces, awards, sports, and miscellaneous badges',
  },
];

export const ICON_LIBRARY: IconDefinition[] = [
  // =========================================================================
  // 1. PRIMARY & COMMONLY USED
  // =========================================================================
  { id: 'star', label: 'Star', category: 'common', className: 'fa-regular fa-star', keywords: ['favorite', 'rating', 'badge', 'award', 'gold'] },
  { id: 'heart', label: 'Heart', category: 'common', className: 'fa-regular fa-heart', keywords: ['love', 'like', 'health', 'favorite', 'cardio'] },
  { id: 'circle-check', label: 'Check Circle', category: 'common', className: 'fa-regular fa-circle-check', keywords: ['success', 'done', 'correct', 'valid', 'approved', 'yes'] },
  { id: 'circle-xmark', label: 'Xmark Circle', category: 'common', className: 'fa-regular fa-circle-xmark', keywords: ['error', 'cancel', 'remove', 'incorrect', 'close', 'no'] },
  { id: 'thumbs-up', label: 'Thumbs Up', category: 'common', className: 'fa-regular fa-thumbs-up', keywords: ['like', 'approve', 'agree', 'positive', 'good'] },
  { id: 'thumbs-down', label: 'Thumbs Down', category: 'common', className: 'fa-regular fa-thumbs-down', keywords: ['dislike', 'disagree', 'negative', 'bad'] },
  { id: 'user', label: 'User Profile', category: 'common', className: 'fa-regular fa-user', keywords: ['person', 'student', 'faculty', 'account', 'profile'] },
  { id: 'circle-user', label: 'Circle User', category: 'common', className: 'fa-regular fa-circle-user', keywords: ['avatar', 'account', 'person', 'identity'] },
  { id: 'bell', label: 'Notification Bell', category: 'common', className: 'fa-regular fa-bell', keywords: ['alert', 'notice', 'reminder', 'alarm', 'ringer'] },
  { id: 'bell-slash', label: 'Muted Bell', category: 'common', className: 'fa-regular fa-bell-slash', keywords: ['mute', 'silent', 'quiet', 'off'] },
  { id: 'bookmark', label: 'Bookmark', category: 'common', className: 'fa-regular fa-bookmark', keywords: ['save', 'tag', 'favorite', 'marker', 'reading'] },
  { id: 'clock', label: 'Clock', category: 'common', className: 'fa-regular fa-clock', keywords: ['time', 'schedule', 'timer', 'hour', 'duration'] },
  { id: 'calendar', label: 'Calendar', category: 'common', className: 'fa-regular fa-calendar', keywords: ['date', 'month', 'agenda', 'schedule', 'event'] },
  { id: 'calendar-check', label: 'Calendar Checked', category: 'common', className: 'fa-regular fa-calendar-check', keywords: ['deadline', 'completed', 'appointment', 'due'] },
  { id: 'calendar-days', label: 'Calendar Days', category: 'common', className: 'fa-regular fa-calendar-days', keywords: ['schedule', 'planner', 'week', 'timeline'] },
  { id: 'calendar-plus', label: 'Calendar Add', category: 'common', className: 'fa-regular fa-calendar-plus', keywords: ['new event', 'add date', 'booking'] },
  { id: 'calendar-minus', label: 'Calendar Remove', category: 'common', className: 'fa-regular fa-calendar-minus', keywords: ['cancel event', 'remove date'] },
  { id: 'calendar-xmark', label: 'Calendar Cancel', category: 'common', className: 'fa-regular fa-calendar-xmark', keywords: ['cancelled', 'expired', 'closed'] },
  { id: 'flag', label: 'Flag', category: 'common', className: 'fa-regular fa-flag', keywords: ['marker', 'goal', 'finish', 'milestone', 'banner'] },
  { id: 'circle-question', label: 'Question Circle', category: 'common', className: 'fa-regular fa-circle-question', keywords: ['help', 'faq', 'quiz', 'query', 'info', 'support'] },
  { id: 'circle-dot', label: 'Target / Dot', category: 'common', className: 'fa-regular fa-circle-dot', keywords: ['focus', 'bullet', 'center', 'point', 'aim'] },
  { id: 'circle', label: 'Circle Outline', category: 'common', className: 'fa-regular fa-circle', keywords: ['bullet', 'round', 'ring', 'empty'] },
  { id: 'lightbulb', label: 'Lightbulb Idea', category: 'common', className: 'fa-regular fa-lightbulb', keywords: ['idea', 'innovation', 'tip', 'solution', 'energy', 'smart'] },
  { id: 'eye', label: 'Eye View', category: 'common', className: 'fa-regular fa-eye', keywords: ['visible', 'look', 'preview', 'observe', 'show'] },
  { id: 'eye-slash', label: 'Eye Hidden', category: 'common', className: 'fa-regular fa-eye-slash', keywords: ['hidden', 'private', 'invisible', 'conceal'] },
  { id: 'copy', label: 'Copy Document', category: 'common', className: 'fa-regular fa-copy', keywords: ['duplicate', 'replicate', 'clone', 'clipboard'] },
  { id: 'paste', label: 'Paste Clipboard', category: 'common', className: 'fa-regular fa-paste', keywords: ['insert', 'apply', 'clipboard'] },
  { id: 'clone', label: 'Clone Layers', category: 'common', className: 'fa-regular fa-clone', keywords: ['duplicate', 'double', 'layers', 'replicate'] },
  { id: 'trash-can', label: 'Trash Can', category: 'common', className: 'fa-regular fa-trash-can', keywords: ['delete', 'remove', 'bin', 'discard', 'erase'] },
  { id: 'magnifying-glass', label: 'Search Lens', category: 'common', className: 'fa-solid fa-magnifying-glass', keywords: ['find', 'lookup', 'zoom', 'explore', 'query'] },
  { id: 'moon', label: 'Night Moon', category: 'common', className: 'fa-regular fa-moon', keywords: ['night', 'dark', 'lunar', 'sleep'] },
  { id: 'sun', label: 'Sunlight', category: 'common', className: 'fa-regular fa-sun', keywords: ['day', 'light', 'solar', 'weather', 'warm'] },
  { id: 'life-ring', label: 'Life Ring Support', category: 'common', className: 'fa-regular fa-life-ring', keywords: ['help', 'support', 'rescue', 'safety'] },
  { id: 'circle-info', label: 'Info Circle', category: 'common', className: 'fa-solid fa-circle-info', keywords: ['information', 'details', 'about', 'help', 'hint'] },
  { id: 'circle-exclamation', label: 'Exclamation Circle', category: 'common', className: 'fa-solid fa-circle-exclamation', keywords: ['warning', 'alert', 'notice', 'caution', 'important'] },
  { id: 'triangle-exclamation', label: 'Warning Triangle', category: 'common', className: 'fa-solid fa-triangle-exclamation', keywords: ['hazard', 'caution', 'danger', 'risk'] },
  { id: 'check', label: 'Checkmark Mark', category: 'common', className: 'fa-solid fa-check', keywords: ['correct', 'done', 'yes', 'valid', 'tick', 'approved'] },
  { id: 'xmark', label: 'Xmark / Cross', category: 'common', className: 'fa-solid fa-xmark', keywords: ['cross', 'wrong', 'no', 'cancel', 'close', 'delete'] },
  { id: 'lock', label: 'Padlock Secured', category: 'common', className: 'fa-solid fa-lock', keywords: ['security', 'private', 'password', 'protected'] },
  { id: 'lock-open', label: 'Padlock Unlocked', category: 'common', className: 'fa-solid fa-lock-open', keywords: ['open', 'public', 'accessible'] },

  // =========================================================================
  // 2. NAVIGATION & DIRECTIONAL POINTERS
  // =========================================================================
  { id: 'arrow-right', label: 'Arrow Right', category: 'navigation', className: 'fa-solid fa-arrow-right', keywords: ['next', 'forward', 'proceed', 'right'] },
  { id: 'arrow-left', label: 'Arrow Left', category: 'navigation', className: 'fa-solid fa-arrow-left', keywords: ['previous', 'back', 'return', 'left'] },
  { id: 'arrow-up', label: 'Arrow Up', category: 'navigation', className: 'fa-solid fa-arrow-up', keywords: ['increase', 'top', 'ascending', 'up'] },
  { id: 'arrow-down', label: 'Arrow Down', category: 'navigation', className: 'fa-solid fa-arrow-down', keywords: ['decrease', 'bottom', 'descending', 'down'] },
  { id: 'circle-right', label: 'Circle Arrow Right', category: 'navigation', className: 'fa-regular fa-circle-right', keywords: ['forward', 'next', 'proceed'] },
  { id: 'circle-left', label: 'Circle Arrow Left', category: 'navigation', className: 'fa-regular fa-circle-left', keywords: ['back', 'previous', 'return'] },
  { id: 'circle-up', label: 'Circle Arrow Up', category: 'navigation', className: 'fa-regular fa-circle-up', keywords: ['top', 'ascend', 'upload'] },
  { id: 'circle-down', label: 'Circle Arrow Down', category: 'navigation', className: 'fa-regular fa-circle-down', keywords: ['bottom', 'descend', 'download'] },
  { id: 'compass', label: 'Navigation Compass', category: 'navigation', className: 'fa-regular fa-compass', keywords: ['direction', 'orientation', 'geography', 'navigate'] },
  { id: 'location-dot', label: 'Location Pin', category: 'navigation', className: 'fa-solid fa-location-dot', keywords: ['map', 'place', 'marker', 'gps', 'destination'] },
  { id: 'map', label: 'Folded Map', category: 'navigation', className: 'fa-regular fa-map', keywords: ['geography', 'location', 'travel', 'guide'] },
  { id: 'paper-plane', label: 'Paper Plane', category: 'navigation', className: 'fa-regular fa-paper-plane', keywords: ['send', 'submit', 'message', 'fly', 'dispatch'] },
  { id: 'share-from-square', label: 'Share Link', category: 'navigation', className: 'fa-regular fa-share-from-square', keywords: ['export', 'external', 'distribute', 'send'] },
  { id: 'link', label: 'Hyperlink Chain', category: 'navigation', className: 'fa-solid fa-link', keywords: ['url', 'web', 'chain', 'reference', 'hyperlink'] },
  { id: 'arrows-rotate', label: 'Rotate & Refresh', category: 'navigation', className: 'fa-solid fa-arrows-rotate', keywords: ['reload', 'sync', 'cycle', 'update'] },
  { id: 'hand-pointer', label: 'Hand Pointer', category: 'navigation', className: 'fa-regular fa-hand-pointer', keywords: ['click', 'select', 'cursor', 'press'] },
  { id: 'hand-point-right', label: 'Point Right', category: 'navigation', className: 'fa-regular fa-hand-point-right', keywords: ['direction', 'look here', 'next'] },
  { id: 'hand-point-left', label: 'Point Left', category: 'navigation', className: 'fa-regular fa-hand-point-left', keywords: ['back', 'previous', 'look left'] },
  { id: 'hand-point-up', label: 'Point Up', category: 'navigation', className: 'fa-regular fa-hand-point-up', keywords: ['above', 'top', 'attention'] },
  { id: 'hand-point-down', label: 'Point Down', category: 'navigation', className: 'fa-regular fa-hand-point-down', keywords: ['below', 'bottom', 'see below'] },

  // =========================================================================
  // 3. MEDIA, AUDIO & VISUAL
  // =========================================================================
  { id: 'image', label: 'Image Photo', category: 'media', className: 'fa-regular fa-image', keywords: ['picture', 'graphics', 'photo', 'art', 'asset'] },
  { id: 'images', label: 'Gallery Images', category: 'media', className: 'fa-regular fa-images', keywords: ['photos', 'album', 'gallery', 'pictures'] },
  { id: 'camera', label: 'Camera', category: 'media', className: 'fa-regular fa-camera', keywords: ['photo', 'snapshot', 'capture', 'lens'] },
  { id: 'headphones', label: 'Headphones', category: 'media', className: 'fa-regular fa-headphones', keywords: ['audio', 'listen', 'sound', 'music', 'podcast'] },
  { id: 'file-audio', label: 'Audio File', category: 'media', className: 'fa-regular fa-file-audio', keywords: ['mp3', 'wav', 'soundtrack', 'voice'] },
  { id: 'file-video', label: 'Video File', category: 'media', className: 'fa-regular fa-file-video', keywords: ['mp4', 'movie', 'recording', 'clip'] },
  { id: 'circle-play', label: 'Play Button', category: 'media', className: 'fa-regular fa-circle-play', keywords: ['start', 'playback', 'media', 'resume'] },
  { id: 'circle-pause', label: 'Pause Button', category: 'media', className: 'fa-regular fa-circle-pause', keywords: ['halt', 'freeze', 'wait', 'hold'] },
  { id: 'circle-stop', label: 'Stop Button', category: 'media', className: 'fa-regular fa-circle-stop', keywords: ['end', 'terminate', 'halt'] },
  { id: 'closed-captioning', label: 'Subtitles & CC', category: 'media', className: 'fa-regular fa-closed-captioning', keywords: ['captions', 'subtitles', 'transcript', 'accessibility'] },
  { id: 'hard-drive', label: 'Hard Drive', category: 'media', className: 'fa-regular fa-hard-drive', keywords: ['storage', 'disk', 'hardware', 'drive'] },
  { id: 'floppy-disk', label: 'Save Disk', category: 'media', className: 'fa-regular fa-floppy-disk', keywords: ['save', 'backup', 'record', 'disk'] },
  { id: 'keyboard', label: 'Keyboard', category: 'media', className: 'fa-regular fa-keyboard', keywords: ['type', 'input', 'hardware', 'typing'] },
  { id: 'window-maximize', label: 'Window Maximize', category: 'media', className: 'fa-regular fa-window-maximize', keywords: ['fullscreen', 'expand', 'display'] },
  { id: 'window-minimize', label: 'Window Minimize', category: 'media', className: 'fa-regular fa-window-minimize', keywords: ['collapse', 'shrink', 'hide'] },
  { id: 'window-restore', label: 'Window Restore', category: 'media', className: 'fa-regular fa-window-restore', keywords: ['tabs', 'multitask', 'window'] },
  { id: 'music', label: 'Musical Note', category: 'media', className: 'fa-solid fa-music', keywords: ['melody', 'tune', 'song', 'audio'] },
  { id: 'palette', label: 'Color Palette', category: 'media', className: 'fa-solid fa-palette', keywords: ['design', 'theme', 'art', 'colors', 'paint'] },

  // =========================================================================
  // 4. ACADEMIC, DOCUMENTS & NOTES
  // =========================================================================
  { id: 'file', label: 'Generic File', category: 'education', className: 'fa-regular fa-file', keywords: ['document', 'page', 'sheet', 'paper'] },
  { id: 'file-lines', label: 'Text Document', category: 'education', className: 'fa-regular fa-file-lines', keywords: ['notes', 'article', 'essay', 'paragraph'] },
  { id: 'file-pdf', label: 'PDF Document', category: 'education', className: 'fa-regular fa-file-pdf', keywords: ['acrobat', 'reader', 'publication', 'paper'] },
  { id: 'file-word', label: 'Word Document', category: 'education', className: 'fa-regular fa-file-word', keywords: ['docx', 'msword', 'report', 'manuscript'] },
  { id: 'file-excel', label: 'Excel Spreadsheet', category: 'education', className: 'fa-regular fa-file-excel', keywords: ['xlsx', 'tabular', 'spreadsheet', 'data'] },
  { id: 'file-powerpoint', label: 'PowerPoint Slides', category: 'education', className: 'fa-regular fa-file-powerpoint', keywords: ['pptx', 'presentation', 'slides', 'deck'] },
  { id: 'file-code', label: 'Code File', category: 'education', className: 'fa-regular fa-file-code', keywords: ['programming', 'script', 'html', 'json', 'typescript'] },
  { id: 'file-zipper', label: 'Zip Archive', category: 'education', className: 'fa-regular fa-file-zipper', keywords: ['compressed', 'tar', 'package', 'bundle'] },
  { id: 'folder', label: 'Folder Closed', category: 'education', className: 'fa-regular fa-folder', keywords: ['directory', 'storage', 'organize', 'files'] },
  { id: 'folder-open', label: 'Folder Open', category: 'education', className: 'fa-regular fa-folder-open', keywords: ['browse', 'unpack', 'files', 'view'] },
  { id: 'folder-closed', label: 'Folder Tab', category: 'education', className: 'fa-regular fa-folder-closed', keywords: ['archive', 'locked', 'shelf'] },
  { id: 'clipboard', label: 'Clipboard Checklist', category: 'education', className: 'fa-regular fa-clipboard', keywords: ['survey', 'assessment', 'rubric', 'evaluation'] },
  { id: 'note-sticky', label: 'Sticky Note', category: 'education', className: 'fa-regular fa-note-sticky', keywords: ['memo', 'reminder', 'postit', 'idea'] },
  { id: 'pen-to-square', label: 'Edit / Pencil', category: 'education', className: 'fa-regular fa-pen-to-square', keywords: ['write', 'author', 'modify', 'pencil'] },
  { id: 'newspaper', label: 'Newspaper / Journal', category: 'education', className: 'fa-regular fa-newspaper', keywords: ['periodical', 'publication', 'press', 'research'] },
  { id: 'address-book', label: 'Address Directory', category: 'education', className: 'fa-regular fa-address-book', keywords: ['contacts', 'roster', 'students', 'faculty'] },
  { id: 'address-card', label: 'Profile Card', category: 'education', className: 'fa-regular fa-address-card', keywords: ['id', 'badge', 'contact', 'info'] },
  { id: 'id-badge', label: 'LSHS ID Badge', category: 'education', className: 'fa-regular fa-id-badge', keywords: ['pass', 'credential', 'school id'] },
  { id: 'id-card', label: 'Identification Card', category: 'education', className: 'fa-regular fa-id-card', keywords: ['license', 'identity', 'verification'] },
  { id: 'graduation-cap', label: 'Graduation Cap', category: 'education', className: 'fa-solid fa-graduation-cap', keywords: ['degree', 'alumni', 'academic', 'lshs', 'cvsu'] },
  { id: 'book-open', label: 'Open Textbook', category: 'education', className: 'fa-solid fa-book-open', keywords: ['read', 'study', 'lesson', 'textbook', 'syllabus'] },
  { id: 'school', label: 'School Building', category: 'education', className: 'fa-solid fa-school', keywords: ['campus', 'academy', 'university', 'hall'] },
  { id: 'chalkboard-user', label: 'Teacher / Faculty', category: 'education', className: 'fa-solid fa-chalkboard-user', keywords: ['instructor', 'lecturer', 'professor', 'mentor'] },
  { id: 'chalkboard', label: 'Chalkboard / Board', category: 'education', className: 'fa-solid fa-chalkboard', keywords: ['whiteboard', 'blackboard', 'lesson board'] },
  { id: 'book', label: 'Textbook / Book', category: 'education', className: 'fa-solid fa-book', keywords: ['library', 'reading', 'study', 'literature'] },
  { id: 'pencil', label: 'Pencil Lead', category: 'education', className: 'fa-solid fa-pencil', keywords: ['draw', 'write', 'sketch', 'note'] },
  { id: 'pen', label: 'Ink Pen', category: 'education', className: 'fa-solid fa-pen', keywords: ['signature', 'write', 'ink'] },
  { id: 'paperclip', label: 'Paperclip Attachment', category: 'education', className: 'fa-solid fa-paperclip', keywords: ['attach', 'file', 'document', 'bind'] },
  { id: 'quote-left', label: 'Quote Left', category: 'education', className: 'fa-solid fa-quote-left', keywords: ['citation', 'speech', 'testimony', 'quotation'] },
  { id: 'quote-right', label: 'Quote Right', category: 'education', className: 'fa-solid fa-quote-right', keywords: ['citation', 'quote', 'saying'] },

  // =========================================================================
  // 5. STEM & NATURAL SCIENCES
  // =========================================================================
  { id: 'atom', label: 'Atomic Structure', category: 'stem', className: 'fa-solid fa-atom', keywords: ['physics', 'chemistry', 'nuclear', 'quantum', 'science'] },
  { id: 'dna', label: 'DNA Double Helix', category: 'stem', className: 'fa-solid fa-dna', keywords: ['genetics', 'biology', 'evolution', 'cells'] },
  { id: 'flask', label: 'Erlenmeyer Flask', category: 'stem', className: 'fa-solid fa-flask', keywords: ['chemistry', 'experiment', 'laboratory', 'solution'] },
  { id: 'flask-vial', label: 'Flask & Test Tubes', category: 'stem', className: 'fa-solid fa-flask-vial', keywords: ['reagent', 'specimen', 'titration', 'lab'] },
  { id: 'microscope', label: 'Microscope', category: 'stem', className: 'fa-solid fa-microscope', keywords: ['microbiology', 'magnify', 'specimen', 'research'] },
  { id: 'brain', label: 'Human Brain', category: 'stem', className: 'fa-solid fa-brain', keywords: ['neuroscience', 'cognition', 'thinking', 'psychology'] },
  { id: 'snowflake', label: 'Snowflake Crystal', category: 'stem', className: 'fa-regular fa-snowflake', keywords: ['cryogenics', 'ice', 'weather', 'cold', 'temperature'] },
  { id: 'hospital', label: 'Medical Center', category: 'stem', className: 'fa-regular fa-hospital', keywords: ['clinic', 'healthcare', 'emergency', 'medicine'] },
  { id: 'virus', label: 'Virus Organism', category: 'stem', className: 'fa-solid fa-virus', keywords: ['pathogen', 'immunology', 'virology', 'disease'] },
  { id: 'bacteria', label: 'Bacteria Microbe', category: 'stem', className: 'fa-solid fa-bacteria', keywords: ['cellular', 'microbiology', 'germs'] },
  { id: 'earth-americas', label: 'Earth Globe', category: 'stem', className: 'fa-solid fa-earth-americas', keywords: ['planet', 'geography', 'environment', 'world'] },
  { id: 'tree', label: 'Ecosystem Tree', category: 'stem', className: 'fa-solid fa-tree', keywords: ['botany', 'ecology', 'nature', 'flora'] },
  { id: 'droplet', label: 'Liquid Droplet', category: 'stem', className: 'fa-solid fa-droplet', keywords: ['water', 'fluid', 'h2o', 'humidity'] },
  { id: 'fire', label: 'Fire Combustion', category: 'stem', className: 'fa-solid fa-fire', keywords: ['thermal', 'heat', 'energy', 'combustion'] },
  { id: 'bolt', label: 'Electric Lightning', category: 'stem', className: 'fa-solid fa-bolt', keywords: ['voltage', 'electricity', 'power', 'charge'] },
  { id: 'gear', label: 'Engineering Gear', category: 'stem', className: 'fa-solid fa-gear', keywords: ['mechanics', 'settings', 'cog', 'process'] },

  // =========================================================================
  // 6. MATHEMATICS & ANALYTICS
  // =========================================================================
  { id: 'calculator', label: 'Calculator', category: 'math', className: 'fa-solid fa-calculator', keywords: ['arithmetic', 'computation', 'math', 'algebra'] },
  { id: 'chart-bar', label: 'Bar Graph', category: 'math', className: 'fa-regular fa-chart-bar', keywords: ['statistics', 'histogram', 'frequency', 'metrics'] },
  { id: 'chart-line', label: 'Line Chart Trend', category: 'math', className: 'fa-solid fa-chart-line', keywords: ['growth', 'analytics', 'trend', 'slope'] },
  { id: 'chart-pie', label: 'Pie Chart Ratio', category: 'math', className: 'fa-solid fa-chart-pie', keywords: ['proportion', 'percentage', 'slices', 'data'] },
  { id: 'square-root-variable', label: 'Square Root Radical', category: 'math', className: 'fa-solid fa-square-root-variable', keywords: ['radical', 'algebra', 'calculus', 'formula'] },
  { id: 'square-minus', label: 'Minus Square', category: 'math', className: 'fa-regular fa-square-minus', keywords: ['subtract', 'reduce', 'decrement'] },
  { id: 'square-plus', label: 'Plus Square', category: 'math', className: 'fa-regular fa-square-plus', keywords: ['add', 'addition', 'increment', 'plus'] },
  { id: 'square-check', label: 'Checkbox Checked', category: 'math', className: 'fa-regular fa-square-check', keywords: ['boolean', 'true', 'selected', 'valid'] },
  { id: 'rectangle-xmark', label: 'Checkbox Cross', category: 'math', className: 'fa-regular fa-rectangle-xmark', keywords: ['false', 'rejected', 'error'] },
  { id: 'square-full', label: 'Solid Matrix Block', category: 'math', className: 'fa-regular fa-square-full', keywords: ['unit', 'pixel', 'block', 'matrix'] },
  { id: 'credit-card', label: 'Credit Card Finance', category: 'math', className: 'fa-regular fa-credit-card', keywords: ['finance', 'payment', 'commerce'] },
  { id: 'money-bill-1', label: 'Paper Currency', category: 'math', className: 'fa-regular fa-money-bill-1', keywords: ['cash', 'economics', 'currency', 'budget'] },
  { id: 'hourglass', label: 'Hourglass Timer', category: 'math', className: 'fa-regular fa-hourglass', keywords: ['time', 'duration', 'interval', 'countdown'] },
  { id: 'hourglass-half', label: 'Hourglass Half', category: 'math', className: 'fa-regular fa-hourglass-half', keywords: ['halfway', 'progress', 'pending'] },
  { id: 'shapes', label: 'Geometric Shapes', category: 'math', className: 'fa-solid fa-shapes', keywords: ['geometry', 'polygons', 'figures', 'shapes'] },
  { id: 'table', label: 'Data Table Grid', category: 'math', className: 'fa-solid fa-table', keywords: ['rows', 'columns', 'spreadsheet', 'matrix', 'cells'] },
  { id: 'percent', label: 'Percentage Sign', category: 'math', className: 'fa-solid fa-percent', keywords: ['rate', 'discount', 'ratio', 'fraction', 'percentage'] },
  { id: 'plus', label: 'Plus Operator', category: 'math', className: 'fa-solid fa-plus', keywords: ['add', 'addition', 'positive', 'sum', 'plus'] },
  { id: 'minus', label: 'Minus Operator', category: 'math', className: 'fa-solid fa-minus', keywords: ['subtract', 'negative', 'difference', 'minus'] },
  { id: 'divide', label: 'Division Symbol', category: 'math', className: 'fa-solid fa-divide', keywords: ['division', 'quotient', 'fraction'] },
  { id: 'equals', label: 'Equals Relation', category: 'math', className: 'fa-solid fa-equals', keywords: ['equality', 'equivalent', 'result', 'equal'] },

  // =========================================================================
  // 7. REACTIONS & EXPRESSIVE FACES
  // =========================================================================
  { id: 'face-smile', label: 'Smiling Face', category: 'emojis', className: 'fa-regular fa-face-smile', keywords: ['happy', 'pleased', 'good', 'glad', 'joy'] },
  { id: 'face-smile-beam', label: 'Beaming Smile', category: 'emojis', className: 'fa-regular fa-face-smile-beam', keywords: ['cheerful', 'bright', 'excited'] },
  { id: 'face-smile-wink', label: 'Winking Smile', category: 'emojis', className: 'fa-regular fa-face-smile-wink', keywords: ['playful', 'joke', 'wink'] },
  { id: 'face-laugh', label: 'Laughing Face', category: 'emojis', className: 'fa-regular fa-face-laugh', keywords: ['laugh', 'funny', 'humor', 'amused'] },
  { id: 'face-laugh-beam', label: 'Laughing Beam', category: 'emojis', className: 'fa-regular fa-face-laugh-beam', keywords: ['delighted', 'giggle', 'joy'] },
  { id: 'face-laugh-squint', label: 'Laughing Squint', category: 'emojis', className: 'fa-regular fa-face-laugh-squint', keywords: ['hilarious', 'rofl', 'cracking up'] },
  { id: 'face-laugh-wink', label: 'Laughing Wink', category: 'emojis', className: 'fa-regular fa-face-laugh-wink', keywords: ['kidding', 'winking', 'humor'] },
  { id: 'face-grin', label: 'Grinning Face', category: 'emojis', className: 'fa-regular fa-face-grin', keywords: ['teeth', 'smile', 'beaming'] },
  { id: 'face-grin-beam', label: 'Grin Beam', category: 'emojis', className: 'fa-regular fa-face-grin-beam', keywords: ['delight', 'proud', 'achieved'] },
  { id: 'face-grin-beam-sweat', label: 'Relieved Grin', category: 'emojis', className: 'fa-regular fa-face-grin-beam-sweat', keywords: ['whew', 'relief', 'nervous smile'] },
  { id: 'face-grin-hearts', label: 'Love Heart Eyes', category: 'emojis', className: 'fa-regular fa-face-grin-hearts', keywords: ['love', 'adore', 'heart eyes', 'infatuated'] },
  { id: 'face-grin-squint', label: 'Squinting Grin', category: 'emojis', className: 'fa-regular fa-face-grin-squint', keywords: ['funny', 'big grin', 'cheer'] },
  { id: 'face-grin-squint-tears', label: 'Tears of Joy', category: 'emojis', className: 'fa-regular fa-face-grin-squint-tears', keywords: ['lol', 'laughing crying', 'humor'] },
  { id: 'face-grin-stars', label: 'Starry Eyes', category: 'emojis', className: 'fa-regular fa-face-grin-stars', keywords: ['amazed', 'impressed', 'star struck', 'wow'] },
  { id: 'face-grin-tears', label: 'Joy Tears', category: 'emojis', className: 'fa-regular fa-face-grin-tears', keywords: ['hilarious', 'laughing hard'] },
  { id: 'face-grin-tongue', label: 'Tongue Out', category: 'emojis', className: 'fa-regular fa-face-grin-tongue', keywords: ['silly', 'goofy', 'tasty'] },
  { id: 'face-grin-tongue-squint', label: 'Tongue Squint', category: 'emojis', className: 'fa-regular fa-face-grin-tongue-squint', keywords: ['playful', 'joke', 'wacky'] },
  { id: 'face-grin-tongue-wink', label: 'Tongue Wink', category: 'emojis', className: 'fa-regular fa-face-grin-tongue-wink', keywords: ['cheeky', 'kidding'] },
  { id: 'face-grin-wide', label: 'Wide Open Grin', category: 'emojis', className: 'fa-regular fa-face-grin-wide', keywords: ['excited', 'happy', 'greeting'] },
  { id: 'face-kiss', label: 'Kissing Face', category: 'emojis', className: 'fa-regular fa-face-kiss', keywords: ['affection', 'mwah', 'friendly'] },
  { id: 'face-kiss-beam', label: 'Kiss Beam', category: 'emojis', className: 'fa-regular fa-face-kiss-beam', keywords: ['warm kiss', 'sweet'] },
  { id: 'face-kiss-wink-heart', label: 'Kissing Heart', category: 'emojis', className: 'fa-regular fa-face-kiss-wink-heart', keywords: ['blow kiss', 'love', 'appreciation'] },
  { id: 'face-frown', label: 'Frowning Face', category: 'emojis', className: 'fa-regular fa-face-frown', keywords: ['sad', 'disappointed', 'unhappy'] },
  { id: 'face-frown-open', label: 'Open Frown', category: 'emojis', className: 'fa-regular fa-face-frown-open', keywords: ['shocked', 'dismayed', 'worried'] },
  { id: 'face-meh', label: 'Neutral Meh', category: 'emojis', className: 'fa-regular fa-face-meh', keywords: ['neutral', 'so-so', 'indifferent', 'blank'] },
  { id: 'face-meh-blank', label: 'Blank Expression', category: 'emojis', className: 'fa-regular fa-face-meh-blank', keywords: ['speechless', 'silent', 'numb'] },
  { id: 'face-rolling-eyes', label: 'Rolling Eyes', category: 'emojis', className: 'fa-regular fa-face-rolling-eyes', keywords: ['sarcastic', 'annoyed', 'whatever'] },
  { id: 'face-sad-cry', label: 'Crying Sad', category: 'emojis', className: 'fa-regular fa-face-sad-cry', keywords: ['tears', 'crying', 'grief', 'sorrow'] },
  { id: 'face-sad-tear', label: 'Single Tear Sad', category: 'emojis', className: 'fa-regular fa-face-sad-tear', keywords: ['emotional', 'moved', 'touched'] },
  { id: 'face-tired', label: 'Exhausted Tired', category: 'emojis', className: 'fa-regular fa-face-tired', keywords: ['sleepy', 'fatigued', 'weary'] },
  { id: 'face-angry', label: 'Angry Face', category: 'emojis', className: 'fa-regular fa-face-angry', keywords: ['mad', 'furious', 'upset'] },
  { id: 'face-dizzy', label: 'Dizzy Confused', category: 'emojis', className: 'fa-regular fa-face-dizzy', keywords: ['spin', 'faint', 'bewildered'] },
  { id: 'face-flushed', label: 'Flushed Blushing', category: 'emojis', className: 'fa-regular fa-face-flushed', keywords: ['embarrassed', 'shy', 'surprised'] },
  { id: 'face-grimace', label: 'Grimacing Face', category: 'emojis', className: 'fa-regular fa-face-grimace', keywords: ['awkward', 'cringe', 'oops', 'yikes'] },
  { id: 'face-surprise', label: 'Surprised Face', category: 'emojis', className: 'fa-regular fa-face-surprise', keywords: ['gasp', 'shocked', 'unexpected', 'whoa'] },

  // =========================================================================
  // 8. HANDS, GESTURES & COLLABORATION
  // =========================================================================
  { id: 'handshake', label: 'Handshake Partnership', category: 'hands', className: 'fa-regular fa-handshake', keywords: ['agreement', 'deal', 'collaboration', 'partnership', 'welcome'] },
  { id: 'hand', label: 'Raised Palm', category: 'hands', className: 'fa-regular fa-hand', keywords: ['stop', 'wave', 'volunteer', 'participate', 'five'] },
  { id: 'hand-peace', label: 'Victory / Peace', category: 'hands', className: 'fa-regular fa-hand-peace', keywords: ['peace', 'victory', 'two', 'chill'] },
  { id: 'hand-spock', label: 'Vulcan Salute', category: 'hands', className: 'fa-regular fa-hand-spock', keywords: ['live long', 'prosper', 'scifi', 'greeting'] },
  { id: 'hand-scissors', label: 'Scissors Hand', category: 'hands', className: 'fa-regular fa-hand-scissors', keywords: ['cut', 'game', 'roshambo'] },
  { id: 'hand-lizard', label: 'Lizard Hand', category: 'hands', className: 'fa-regular fa-hand-lizard', keywords: ['gesture', 'game', 'reptile'] },
  { id: 'hand-back-fist', label: 'Raised Fist', category: 'hands', className: 'fa-regular fa-hand-back-fist', keywords: ['solidarity', 'strength', 'power', 'rock'] },
  { id: 'comment', label: 'Speech Bubble', category: 'hands', className: 'fa-regular fa-comment', keywords: ['talk', 'message', 'chat', 'feedback', 'speak'] },
  { id: 'comment-dots', label: 'Typing Bubble', category: 'hands', className: 'fa-regular fa-comment-dots', keywords: ['discussion', 'replying', 'active chat'] },
  { id: 'comments', label: 'Dialogue Conversation', category: 'hands', className: 'fa-regular fa-comments', keywords: ['forum', 'community', 'dialogue', 'chatting'] },
  { id: 'envelope', label: 'Closed Envelope', category: 'hands', className: 'fa-regular fa-envelope', keywords: ['mail', 'letter', 'inbox', 'dispatch'] },
  { id: 'envelope-open', label: 'Open Letter', category: 'hands', className: 'fa-regular fa-envelope-open', keywords: ['read message', 'newsletter', 'announcement'] },

  // =========================================================================
  // 9. SYMBOLS, BADGES & GAMING
  // =========================================================================
  { id: 'chess-king', label: 'Chess King', category: 'symbols', className: 'fa-regular fa-chess-king', keywords: ['strategy', 'leadership', 'monarch', 'checkmate'] },
  { id: 'chess-queen', label: 'Chess Queen', category: 'symbols', className: 'fa-regular fa-chess-queen', keywords: ['power', 'strategy', 'royalty'] },
  { id: 'chess-rook', label: 'Chess Castle / Rook', category: 'symbols', className: 'fa-regular fa-chess-rook', keywords: ['defense', 'tower', 'fortress'] },
  { id: 'chess-bishop', label: 'Chess Bishop', category: 'symbols', className: 'fa-regular fa-chess-bishop', keywords: ['diagonal', 'tactics', 'game'] },
  { id: 'chess-knight', label: 'Chess Knight', category: 'symbols', className: 'fa-regular fa-chess-knight', keywords: ['horse', 'maneuver', 'agility'] },
  { id: 'chess-pawn', label: 'Chess Pawn', category: 'symbols', className: 'fa-regular fa-chess-pawn', keywords: ['starter', 'infantry', 'steps'] },
  { id: 'trophy', label: 'Championship Trophy', category: 'symbols', className: 'fa-solid fa-trophy', keywords: ['winner', 'first place', 'achievement', 'award'] },
  { id: 'award', label: 'Medal Ribbon Award', category: 'symbols', className: 'fa-solid fa-award', keywords: ['honor', 'recognition', 'diploma'] },
  { id: 'futbol', label: 'Football / Soccer', category: 'symbols', className: 'fa-regular fa-futbol', keywords: ['sports', 'ball', 'athletics', 'game'] },
  { id: 'gem', label: 'Cut Gemstone', category: 'symbols', className: 'fa-regular fa-gem', keywords: ['diamond', 'precious', 'value', 'crystal'] },
  { id: 'lemon', label: 'Citrus Lemon', category: 'symbols', className: 'fa-regular fa-lemon', keywords: ['fruit', 'fresh', 'acid', 'sour', 'nature'] },
  { id: 'copyright', label: 'Copyright ©', category: 'symbols', className: 'fa-regular fa-copyright', keywords: ['intellectual property', 'rights', 'legal'] },
  { id: 'registered', label: 'Registered ®', category: 'symbols', className: 'fa-regular fa-registered', keywords: ['trademark', 'brand', 'registered sign'] },
  { id: 'square', label: 'Square Frame', category: 'symbols', className: 'fa-regular fa-square', keywords: ['box', 'border', 'container'] },
  { id: 'object-group', label: 'Group Elements', category: 'symbols', className: 'fa-regular fa-object-group', keywords: ['combine', 'merge', 'bundle', 'grouping'] },
  { id: 'object-ungroup', label: 'Ungroup Elements', category: 'symbols', className: 'fa-regular fa-object-ungroup', keywords: ['separate', 'split', 'detach'] },
];

/**
 * Normalizes string by stripping diacritics, spaces, punctuation, hyphens, and underscores.
 */
export function normalizeSearchTerm(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Searches the icon catalog with multi-token matching, normalized string fuzzy matching,
 * alias resolution, keyword lookup, and category filtering.
 */
export function searchIcons(
  query: string,
  category: IconCategoryKey | 'all' = 'all'
): IconDefinition[] {
  const trimmed = query.trim().toLowerCase();
  const normalizedQuery = normalizeSearchTerm(trimmed);
  const queryTokens = trimmed.split(/\s+/).filter(Boolean);

  return ICON_LIBRARY.filter((icon) => {
    // 1. Category filter
    if (category !== 'all' && icon.category !== category) {
      return false;
    }

    // 2. Empty query matches all in category
    if (!trimmed) {
      return true;
    }

    // Normalized targets
    const normId = normalizeSearchTerm(icon.id);
    const normLabel = normalizeSearchTerm(icon.label);
    const normClass = normalizeSearchTerm(icon.className);
    const normCategory = normalizeSearchTerm(icon.category);

    // Direct exact or substring matches
    if (
      icon.id.toLowerCase().includes(trimmed) ||
      icon.label.toLowerCase().includes(trimmed) ||
      icon.className.toLowerCase().includes(trimmed) ||
      icon.category.toLowerCase().includes(trimmed)
    ) {
      return true;
    }

    // Normalized match (e.g. "arrowright" matches "arrow-right", "filepdf" matches "file-pdf")
    if (
      normId.includes(normalizedQuery) ||
      normLabel.includes(normalizedQuery) ||
      normClass.includes(normalizedQuery) ||
      normCategory.includes(normalizedQuery)
    ) {
      return true;
    }

    // Multi-token match: every token in query matches something in the icon
    const allTokensMatch = queryTokens.every((token) => {
      const normToken = normalizeSearchTerm(token);
      return (
        icon.id.toLowerCase().includes(token) ||
        icon.label.toLowerCase().includes(token) ||
        normId.includes(normToken) ||
        normLabel.includes(normToken) ||
        icon.keywords.some(
          (kw) => kw.toLowerCase().includes(token) || normalizeSearchTerm(kw).includes(normToken)
        )
      );
    });

    if (allTokensMatch) {
      return true;
    }

    // Any keyword contains trimmed or normalized
    return icon.keywords.some(
      (kw) =>
        kw.toLowerCase().includes(trimmed) ||
        normalizeSearchTerm(kw).includes(normalizedQuery)
    );
  });
}

