/**
 * Escape user input before using it inside a regular expression.
 * This prevents special characters from changing the search pattern.
 */
const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default escapeRegex;
