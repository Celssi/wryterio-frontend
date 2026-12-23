import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { exportErrorMessage } from './exportErrorMessage.ts';

describe('exportErrorMessage', () => {
  it('uses API or thrown error text when it is specific', () => {
    assert.equal(
      exportErrorMessage(
        new Error('Rate limit exceeded. Please try again later.'),
        'Export failed'
      ),
      'Rate limit exceeded. Please try again later.'
    );
    assert.equal(
      exportErrorMessage({ error: 'Unauthorized - Authentication required' }, 'Export failed'),
      'Unauthorized - Authentication required'
    );
  });

  it('falls back when the message is generic', () => {
    assert.equal(
      exportErrorMessage(new Error('Export failed'), 'Please try again.'),
      'Please try again.'
    );
    assert.equal(
      exportErrorMessage(new Error('Failed to export book'), 'Please try again.'),
      'Please try again.'
    );
  });
});
