const DATE_KEY_PATTERN = /^\d{8}$/;
const MAX_WALLET_COUNT = 50;

function isValidDateKey(dateKey) {
  if (typeof dateKey !== 'string' || !DATE_KEY_PATTERN.test(dateKey)) return false;
  const year = Number(dateKey.slice(0, 4));
  const month = Number(dateKey.slice(4, 6));
  const day = Number(dateKey.slice(6, 8));
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function isNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function validateDailySummary(summary) {
  if (!summary || typeof summary !== 'object' || Array.isArray(summary)) {
    return 'Request body must be an object.';
  }
  if (!isValidDateKey(summary.dateKey)) return 'dateKey must be a valid YYYYMMDD date.';
  if (summary.timezone !== 'Africa/Addis_Ababa') return 'timezone must be Africa/Addis_Ababa.';
  if (summary.schemaVersion !== 1) return 'Unsupported summary schemaVersion.';
  if (summary.source !== 'game_counter') return 'Unsupported summary source.';
  if (!Number.isSafeInteger(summary.generatedAtMs) || summary.generatedAtMs <= 0) {
    return 'generatedAtMs must be a positive integer.';
  }
  for (const key of ['completedSessions', 'grossSalesEtb', 'prepaidDepositsEtb',
    'paymentsReceivedEtb', 'outstandingBalanceEtb', 'refundsEtb', 'matchCount', 'activeSeconds']) {
    if (!isNonNegativeNumber(summary[key])) return `${key} must be a non-negative number.`;
  }
  if (!Number.isInteger(summary.completedSessions) || !Number.isInteger(summary.matchCount) ||
      !Number.isInteger(summary.activeSeconds)) {
    return 'completedSessions, matchCount, and activeSeconds must be integers.';
  }
  if (!summary.paymentsByWallet || typeof summary.paymentsByWallet !== 'object' ||
      Array.isArray(summary.paymentsByWallet)) {
    return 'paymentsByWallet must be an object.';
  }
  const walletEntries = Object.entries(summary.paymentsByWallet);
  if (walletEntries.length > MAX_WALLET_COUNT) return 'Too many payment wallet entries.';
  for (const [walletName, amount] of walletEntries) {
    if (!walletName.trim() || walletName.length > 100 || !isNonNegativeNumber(amount)) {
      return 'paymentsByWallet contains an invalid entry.';
    }
  }
  return null;
}

module.exports = { isValidDateKey, validateDailySummary };
