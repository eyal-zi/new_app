import { PERCENT_MAX_FRACTION_DIGITS } from './format.consts';

const pad = (value: number) => String(value).padStart(2, '0');

// dd/MM/yyyy, HH:mm:ss
export const formatDateTime = (date: Date) =>
  `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}, ` +
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

/** Formats a value in percents without trailing zeros, e.g. 49.6 as `49.6%` and 12.345 as `12.35%`. */
export const formatPercent = (percent: number) =>
  `${Number(percent.toFixed(PERCENT_MAX_FRACTION_DIGITS))}%`;

// HH:mm
export const formatTime = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;
