import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  countWords,
  getWordCountPercent,
  getWordCountStatus,
  isWordCountGoalMet,
  normalizeTargetWordCount,
} from './wordCountUtils.ts';

describe('getWordCountStatus', () => {
  it('is empty when there is no content', () => {
    assert.equal(getWordCountStatus(0, 1000, false), 'empty');
    assert.equal(getWordCountStatus(0, 1000, true), 'empty');
    assert.equal(getWordCountStatus(500, 1000, false), 'empty');
  });

  it('has no target when the target is missing or invalid', () => {
    assert.equal(getWordCountStatus(100, undefined), 'noTarget');
    assert.equal(getWordCountStatus(100, null), 'noTarget');
    assert.equal(getWordCountStatus(100, ''), 'noTarget');
    assert.equal(getWordCountStatus(100, 0), 'noTarget');
    assert.equal(getWordCountStatus(100, 'abc'), 'noTarget');
  });

  it('maps the ratio to target onto statuses at the boundaries', () => {
    assert.equal(getWordCountStatus(79, 100), 'inProgress');
    assert.equal(getWordCountStatus(80, 100), 'nearGoal');
    assert.equal(getWordCountStatus(99, 100), 'nearGoal');
    assert.equal(getWordCountStatus(100, 100), 'goalReached');
    assert.equal(getWordCountStatus(120, 100), 'goalReached');
    assert.equal(getWordCountStatus(121, 100), 'overGoal');
  });

  it('accepts the target as a string', () => {
    assert.equal(getWordCountStatus(1500, '1500'), 'goalReached');
    assert.equal(getWordCountStatus(10, '1500'), 'inProgress');
  });
});

describe('isWordCountGoalMet', () => {
  it('is true only once the target is reached', () => {
    assert.equal(isWordCountGoalMet('goalReached'), true);
    assert.equal(isWordCountGoalMet('overGoal'), true);
    assert.equal(isWordCountGoalMet('nearGoal'), false);
    assert.equal(isWordCountGoalMet('inProgress'), false);
    assert.equal(isWordCountGoalMet('noTarget'), false);
    assert.equal(isWordCountGoalMet('empty'), false);
  });
});

describe('getWordCountPercent', () => {
  it('returns a rounded, uncapped percentage or null without a target', () => {
    assert.equal(getWordCountPercent(50, 200), 25);
    assert.equal(getWordCountPercent(250, '200'), 125);
    assert.equal(getWordCountPercent(50, undefined), null);
  });
});

describe('normalizeTargetWordCount', () => {
  it('parses positive targets only', () => {
    assert.equal(normalizeTargetWordCount('1200'), 1200);
    assert.equal(normalizeTargetWordCount(-5), null);
    assert.equal(normalizeTargetWordCount('0'), null);
  });
});

describe('countWords', () => {
  it('ignores HTML tags and tokens without letters', () => {
    assert.equal(countWords('<p>Hello world</p><p>— 42</p>'), 2);
    assert.equal(countWords(''), 0);
  });
});
