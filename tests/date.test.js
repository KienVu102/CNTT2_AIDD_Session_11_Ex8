import assert from 'node:assert/strict';
import {test} from 'node:test';
import {isBookingNotStarted, isValidTimeRange} from '../src/date.js';

test('isBookingNotStarted: ngày tương lai trả true', () => {
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted({date: '2026-12-29', startTime: '08:00'}, current), true);
});

test('isBookingNotStarted: ngày quá khứ trả false', () => {
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted({date: '2026-12-27', startTime: '15:00'}, current), false);
});

test('isBookingNotStarted: cùng ngày nhưng giờ bắt đầu sau giờ hiện tại trả true', () => {
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted({date: '2026-12-28', startTime: '10:01'}, current), true);
});

test('isBookingNotStarted: cùng ngày và đúng giờ hoặc đã qua giờ bắt đầu trả false', () => {
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted({date: '2026-12-28', startTime: '10:00'}, current), false);
  assert.equal(isBookingNotStarted({date: '2026-12-28', startTime: '09:59'}, current), false);
});

test('isValidTimeRange: giờ hợp lệ và kết thúc sau bắt đầu trả true', () => {
  assert.equal(isValidTimeRange('09:00', '10:00'), true);
  assert.equal(isValidTimeRange('00:00', '23:59'), true);
});

test('isValidTimeRange: giờ kết thúc bằng hoặc trước giờ bắt đầu trả false', () => {
  assert.equal(isValidTimeRange('10:00', '10:00'), false);
  assert.equal(isValidTimeRange('11:00', '10:00'), false);
});

test('isValidTimeRange: sai định dạng HH:MM trả false', () => {
  assert.equal(isValidTimeRange('9:00', '10:00'), false);
  assert.equal(isValidTimeRange('09:00', '24:00'), false);
  assert.equal(isValidTimeRange('09:60', '10:00'), false);
  assert.equal(isValidTimeRange('', '10:00'), false);
  assert.equal(isValidTimeRange(null, '10:00'), false);
});
