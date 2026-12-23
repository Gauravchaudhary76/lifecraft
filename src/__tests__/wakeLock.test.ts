import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { acquireScreenWakeLock, releaseScreenWakeLock } from '../lib/wakeLock';

describe('Screen Wake Lock Controller', () => {
  const originalWakeLock = Object.getOwnPropertyDescriptor(navigator, 'wakeLock');

  beforeEach(() => {
    delete (window as unknown as Record<string, unknown>).lifecraftDesktop;
    delete (window as unknown as Record<string, unknown>).LifeCraftAndroid;
  });

  afterEach(async () => {
    await releaseScreenWakeLock();
    if (originalWakeLock) {
      Object.defineProperty(navigator, 'wakeLock', originalWakeLock);
    } else {
      delete (navigator as unknown as Record<string, unknown>).wakeLock;
    }
  });

  it('acquires and releases navigator.wakeLock when supported', async () => {
    const releaseMock = vi.fn().mockResolvedValue(undefined);
    const requestMock = vi.fn().mockResolvedValue({ release: releaseMock, released: false });
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: requestMock },
    });

    const status = await acquireScreenWakeLock();
    expect(status).toBe('active');
    expect(requestMock).toHaveBeenCalledWith('screen');

    await releaseScreenWakeLock();
    expect(releaseMock).toHaveBeenCalledTimes(1);
  });

  it('invokes native Electron and Android wake-lock bridges when present', async () => {
    const electronSpy = vi.fn().mockResolvedValue(true);
    const androidSpy = vi.fn();
    (window as unknown as Record<string, unknown>).lifecraftDesktop = {
      setKeepScreenOn: electronSpy,
    };
    (window as unknown as Record<string, unknown>).LifeCraftAndroid = {
      setKeepScreenOn: androidSpy,
    };
    delete (navigator as unknown as Record<string, unknown>).wakeLock;

    const status = await acquireScreenWakeLock();
    expect(status).toBe('active');
    expect(electronSpy).toHaveBeenCalledWith(true);
    expect(androidSpy).toHaveBeenCalledWith(true);

    await releaseScreenWakeLock();
    expect(electronSpy).toHaveBeenCalledWith(false);
    expect(androidSpy).toHaveBeenCalledWith(false);
  });
});
