import { describe, expect, it } from 'vitest';
import { APP_NAME } from '@/lib/app-info';

describe('app-info', () => {
  it('exposes the application name', () => {
    expect(APP_NAME).toBe('Task Teams');
  });
});
