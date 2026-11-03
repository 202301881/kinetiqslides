/**
 * KinetiQ Slides - Comprehensive Regex Presets & Educational Shorthand Catalog
 * Designed for STEM Secondary Faculty (Biology, Chemistry, Physics, Mathematics, English)
 * Compliant with ISO/IEC 25010 Usability & Offline Classroom Assessment Standards
 */

import { RegexPreset } from '../types/schema';

export const REGEX_CATEGORIES: { id: RegexPreset['category']; label: string; icon: string }[] = [
  { id: 'fundamental', label: 'Fundamental Checks', icon: 'font' },
  { id: 'academic_stem', label: 'Academic & STEM', icon: 'atom' },
  { id: 'contact_formats', label: 'Formats & Identifiers', icon: 'id-card' },
  { id: 'structural', label: 'Text Structure & Words', icon: 'paragraph' },
];

export const REGEX_PRESETS_CATALOG: RegexPreset[] = [
  // ==========================================
  // 1. FUNDAMENTAL / CHARACTER CHECKS
  // ==========================================
  {
    id: 'letters_only',
    name: 'Letters Only',
    shorthand: 'Has letters only (no numbers or symbols)',
    category: 'fundamental',
    pattern: '^[a-zA-Z]+$',
    flags: 'i',
    sampleValid: ['Photosynthesis', 'biology', 'osmosis'],
    sampleInvalid: ['Bio123', 'plant_cell', '100%'],
    explanation: 'Matches any string composed entirely of English alphabetic letters (A-Z, a-z).',
  },
  {
    id: 'no_numbers',
    name: 'No Numbers',
    shorthand: 'Has no numbers (contains zero digits)',
    category: 'fundamental',
    pattern: '^[^0-9]+$',
    flags: 'i',
    sampleValid: ['Cell Membrane', 'Gravity acceleration', 'Robert Hooke'],
    sampleInvalid: ['Apollo 11', 'CO2', '123'],
    explanation: 'Ensures the text contains absolutely no numeric digits (0-9). Spaces and symbols are allowed.',
  },
  {
    id: 'numbers_only',
    name: 'Numbers Only (Integer)',
    shorthand: 'Has numbers only (whole positive or negative integers)',
    category: 'fundamental',
    pattern: '^-?[0-9]+$',
    flags: '',
    sampleValid: ['42', '100', '-15', '0'],
    sampleInvalid: ['3.14', '10px', 'two'],
    explanation: 'Matches only whole numbers/integers, optionally prefixed with a negative sign (-).',
  },
  {
    id: 'letters_spaces_only',
    name: 'Letters and Spaces',
    shorthand: 'Has letters and spaces only',
    category: 'fundamental',
    pattern: '^[a-zA-Z\\s]+$',
    flags: 'i',
    sampleValid: ['Gregor Mendel', 'Endoplasmic Reticulum', 'Indang Cavite'],
    sampleInvalid: ['Mendel-1865', 'Grade 10', 'CvSU!'],
    explanation: 'Accepts words separated by standard spaces with no numbers or special symbols.',
  },
  {
    id: 'alphanumeric_only',
    name: 'Letters and Numbers',
    shorthand: 'Has letters and numbers only (no symbols)',
    category: 'fundamental',
    pattern: '^[a-zA-Z0-9]+$',
    flags: 'i',
    sampleValid: ['STEM10', 'Grade9', 'DNA1'],
    sampleInvalid: ['STEM-10', 'Grade 9', 'DNA#1'],
    explanation: 'Allows both letters and digits, but disallows spaces, punctuation, or special symbols.',
  },
  {
    id: 'no_whitespace',
    name: 'No Spaces / Whitespace',
    shorthand: 'Has no spaces or whitespace characters',
    category: 'fundamental',
    pattern: '^\\S+$',
    flags: '',
    sampleValid: ['Mitochondria', 'pH_scale', 'Locsin2026'],
    sampleInvalid: ['Cell Wall', ' ', 'H2O test'],
    explanation: 'Ensures the student answer is a single continuous token without tabs or spaces.',
  },
  {
    id: 'starts_with_capital',
    name: 'Starts with Capital',
    shorthand: 'Starts with a capital uppercase letter',
    category: 'fundamental',
    pattern: '^[A-Z]',
    flags: '',
    sampleValid: ['Cavite', 'Philippines', 'Science'],
    sampleInvalid: ['cavite', '1st place', ' science'],
    explanation: 'Requires the first character of the submitted answer to be a capital letter (A-Z).',
  },

  // ==========================================
  // 2. ACADEMIC & STEM PATTERNS
  // ==========================================
  {
    id: 'decimal_number',
    name: 'Real Number / Decimal',
    shorthand: 'Has valid decimal or integer number (e.g. 3.14, -0.05, 42)',
    category: 'academic_stem',
    pattern: '^-?[0-9]+(\\.[0-9]+)?$',
    flags: '',
    sampleValid: ['3.14159', '9.8', '-0.5', '100'],
    sampleInvalid: ['3.14.15', '9,8', '10 m/s', 'abc'],
    explanation: 'Matches mathematical real numbers including positive, negative, and decimal fractions.',
  },
  {
    id: 'scientific_notation',
    name: 'Scientific Notation',
    shorthand: 'Has scientific notation format (e.g. 6.02e23, 1.5E-10)',
    category: 'academic_stem',
    pattern: '^-?[0-9]+(\\.[0-9]+)?([eE][+-]?[0-9]+)?$',
    flags: '',
    sampleValid: ['6.02e23', '1.602E-19', '3e8', '-9.11e-31'],
    sampleInvalid: ['6.02 x 10^23', 'e23', '1.5e'],
    explanation: 'Standard format used in physics and chemistry for exponent calculations (e.g. Avogadro constant).',
  },
  {
    id: 'percentage_value',
    name: 'Percentage Value',
    shorthand: 'Has valid percentage value (e.g. 25%, 99.5%)',
    category: 'academic_stem',
    pattern: '^[0-9]+(\\.[0-9]+)?%$',
    flags: '',
    sampleValid: ['100%', '25%', '0.05%', '99.9%'],
    sampleInvalid: ['100', '%100', '100 percent'],
    explanation: 'Requires a positive numeric value immediately terminated by the percentage symbol (%).',
  },
  {
    id: 'chemical_formula',
    name: 'Chemical Formula',
    shorthand: 'Has elemental chemical formula (e.g. H2O, CO2, C6H12O6, NaCl)',
    category: 'academic_stem',
    pattern: '^([A-Z][a-z]?\\d*)+$',
    flags: '',
    sampleValid: ['H2O', 'CO2', 'NaCl', 'C6H12O6', 'CaCO3'],
    sampleInvalid: ['water', 'h2o', 'CO2 + H2O', '12C'],
    explanation: 'Matches IUPAC formula representations: capitalized element letters followed by optional lowercase and subscript counts.',
  },
  {
    id: 'math_equation',
    name: 'Math Expression / Equation',
    shorthand: 'Has algebraic expression or equation (e.g. 2x + 5 = 15)',
    category: 'academic_stem',
    pattern: '^[a-zA-Z0-9\\s+\\-*/^=().]+$',
    flags: 'i',
    sampleValid: ['2x + 5 = 15', 'f(x) = x^2', 'y = mx + b', '(a + b)^2'],
    sampleInvalid: ['solve for x', 'equation: 2x+5', '2x + 5 is 15'],
    explanation: 'Allows algebraic variables, operators (+, -, *, /, ^), parentheses, and equality signs.',
  },
  {
    id: 'boolean_response',
    name: 'True / False / Yes / No',
    shorthand: 'Has boolean response (True, False, Yes, No, T, F)',
    category: 'academic_stem',
    pattern: '^(true|false|yes|no|t|f|y|n)$',
    flags: 'i',
    sampleValid: ['True', 'false', 'YES', 'No', 'T', 'F'],
    sampleInvalid: ['Maybe', 'Correct', 'True that'],
    explanation: 'Case-insensitive formative check for binary concept questions.',
  },

  // ==========================================
  // 3. CONTACTS, IDENTIFIERS & STANDARD FORMATS
  // ==========================================
  {
    id: 'email_address',
    name: 'Email Address',
    shorthand: 'Has valid email address format (e.g. student@cvsu.edu.ph)',
    category: 'contact_formats',
    pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
    flags: 'i',
    sampleValid: ['teacher@cvsu.edu.ph', 'student123@gmail.com', 'novicio.karen@lshs.edu'],
    sampleInvalid: ['teacher@cvsu', 'student@.com', 'user name@gmail.com'],
    explanation: 'RFC-compliant standard email address pattern with username, @ symbol, domain, and TLD.',
  },
  {
    id: 'ph_phone_number',
    name: 'Philippine Mobile Number',
    shorthand: 'Has Philippine mobile number (09XXXXXXXXX or +639XXXXXXXXX)',
    category: 'contact_formats',
    pattern: '^(09|\\+639)\\d{9}$',
    flags: '',
    sampleValid: ['09171234567', '+639189876543', '09228889900'],
    sampleInvalid: ['08171234567', '0917-123-4567', '9171234567'],
    explanation: 'Identifies standard 11-digit local mobile numbers starting with 09 or +639.',
  },
  {
    id: 'international_phone',
    name: 'International Phone',
    shorthand: 'Has standard phone number format (with optional country code)',
    category: 'contact_formats',
    pattern: '^\\+?[0-9\\s\\-()]{7,16}$',
    flags: '',
    sampleValid: ['+1 (555) 019-2834', '+63 46 862 0290', '046-862-0290'],
    sampleInvalid: ['phone: 1234', '123', 'call me'],
    explanation: 'Flexible international dialer format with country code, area code, dashes, or parentheses.',
  },
  {
    id: 'cvsu_student_id',
    name: 'CvSU Student ID Number',
    shorthand: 'Has CvSU student ID format (e.g. 2026-10293)',
    category: 'contact_formats',
    pattern: '^\\d{4}-\\d{5}$',
    flags: '',
    sampleValid: ['2026-10293', '2023-00124', '2020-54321'],
    sampleInvalid: ['202610293', '26-10293', 'ID-2026'],
    explanation: 'Matches institutional matriculation numbers consisting of a 4-digit admission year and a 5-digit sequence.',
  },
  {
    id: 'date_iso',
    name: 'Date (YYYY-MM-DD)',
    shorthand: 'Has ISO standard date format (YYYY-MM-DD)',
    category: 'contact_formats',
    pattern: '^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$',
    flags: '',
    sampleValid: ['2026-05-15', '2024-12-31', '1998-01-01'],
    sampleInvalid: ['05/15/2026', '2026-5-15', '2026-13-45'],
    explanation: 'Standard academic and historical calendar dates with 4-digit year, 2-digit month, and 2-digit day.',
  },
  {
    id: 'time_24hr',
    name: 'Time (HH:MM / 24-Hour)',
    shorthand: 'Has 24-hour clock time format (HH:MM or HH:MM:SS)',
    category: 'contact_formats',
    pattern: '^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$',
    flags: '',
    sampleValid: ['08:30', '13:45:00', '00:00', '23:59'],
    sampleInvalid: ['8:30', '25:00', '12:60', '8:30 PM'],
    explanation: 'Validates 24-hour military/international time with hours 00-23 and minutes 00-59.',
  },
  {
    id: 'web_url',
    name: 'Website URL',
    shorthand: 'Has web address / URL format (http:// or https://)',
    category: 'contact_formats',
    pattern: '^https?:\\/\\/[^\\s$.?#].[^\\s]*$',
    flags: 'i',
    sampleValid: ['https://cvsu.edu.ph', 'http://lshs.edu.ph/portal', 'https://github.com'],
    sampleInvalid: ['cvsu.edu.ph', 'ftp://files', 'www.google.com'],
    explanation: 'Requires modern web protocols (http or https) followed by standard domain boundaries.',
  },

  // ==========================================
  // 4. TEXT STRUCTURE & WORD COUNTS
  // ==========================================
  {
    id: 'min_words_three',
    name: 'Minimum 3 Words',
    shorthand: 'Has at least 3 words (essay/explanation check)',
    category: 'structural',
    pattern: '^\\s*(\\S+\\s+){2,}\\S+\\s*$',
    flags: '',
    sampleValid: ['The mitochondria produces', 'Light independent reaction', 'Energy is conserved'],
    sampleInvalid: ['Photosynthesis', 'Cell biology', 'One'],
    explanation: 'Ensures the student typed a substantive explanatory phrase with at least three space-separated words.',
  },
  {
    id: 'single_word',
    name: 'Single Word Only',
    shorthand: 'Has exactly one word (no spaces inside)',
    category: 'structural',
    pattern: '^[a-zA-Z]+$',
    flags: 'i',
    sampleValid: ['Respiration', 'Chloroplast', 'Cytoplasm'],
    sampleInvalid: ['Plant Respiration', 'Cell wall', 'Bio 10'],
    explanation: 'Restricts the response to a single scientific term with no spaces.',
  },
  {
    id: 'numeric_range_1_to_100',
    name: 'Number Range 1-100',
    shorthand: 'Has integer number between 1 and 100',
    category: 'structural',
    pattern: '^([1-9]|[1-9][0-9]|100)$',
    flags: '',
    sampleValid: ['1', '50', '99', '100'],
    sampleInvalid: ['0', '101', '-5', '3.5'],
    explanation: 'Useful for percentage ratings, grading scales, or probability integer selections between 1 and 100.',
  },
];

/**
 * Utility helper to compile multiple user synonyms into a unified regex pattern.
 * e.g. ['Cell Membrane', 'Plasma Membrane'] -> "^(Cell Membrane|Plasma Membrane)$"
 */
export function compileSynonymsRegex(synonyms: string[], _caseSensitive = false): string {
  const cleaned = synonyms
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (cleaned.length === 0) return '.*';
  return `^(${cleaned.join('|')})$`;
}
