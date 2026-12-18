const test = require('node:test');
const assert = require('node:assert/strict');
const { isValidDateKey, validateDailySummary } = require('./dailySummary');

const validSummary = {
  schemaVersion: 1,
  source: 'game_counter',
  dateKey: '20261218',
  timezone: 'Africa/Addis_Ababa',
  generatedAtMs: 1797589800000,
  completedSessions: 4,
  grossSalesEtb: 450,
  prepaidDepositsEtb: 50,
  paymentsReceivedEtb: 300,
  outstandingBalanceEtb: 100,
  refundsEtb: 0,
  matchCount: 12,
  activeSeconds: 3600,
  paymentsByWallet: { Cash: 200, Telebirr: 100 }
};

test('accepts a valid daily summary', () => {
  assert.equal(validateDailySummary(validSummary), null);
});

test('rejects invalid calendar dates', () => {
  assert.equal(isValidDateKey('20260230'), false);
  assert.notEqual(validateDailySummary({ ...validSummary, dateKey: '20260230' }), null);
});

test('rejects negative totals and malformed wallet entries', () => {
  assert.notEqual(validateDailySummary({ ...validSummary, grossSalesEtb: -1 }), null);
  assert.notEqual(validateDailySummary({
    ...validSummary,
    paymentsByWallet: { Cash: '100' }
  }), null);
});
