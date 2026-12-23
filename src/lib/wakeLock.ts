import { useEffect, useState } from 'react';

export type WakeLockStatus = 'idle' | 'active' | 'unsupported';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

interface NativeWakeBridgeWindow extends Window {
  lifecraftDesktop?: {
    setKeepScreenOn?: (enabled: boolean) => Promise<boolean> | void;
  };
  LifeCraftAndroid?: {
    setKeepScreenOn?: (enabled: boolean) => void;
  };
}

let currentSentinel: WakeLockSentinelLike | null = null;

export async function acquireScreenWakeLock(): Promise<WakeLockStatus> {
  let activated = false;

  if (typeof window !== 'undefined') {
    const w = window as NativeWakeBridgeWindow;
    if (w.lifecraftDesktop?.setKeepScreenOn) {
      try {
        await w.lifecraftDesktop.setKeepScreenOn(true);
        activated = true;
      } catch {
        // fallback to Web Wake Lock API
      }
    }
    if (w.LifeCraftAndroid?.setKeepScreenOn) {
      try {
        w.LifeCraftAndroid.setKeepScreenOn(true);
        activated = true;
      } catch {
        // fallback to Web Wake Lock API
      }
    }
  }

  if (typeof navigator !== 'undefined') {
    const nav = navigator as unknown as NavigatorWithWakeLock;
    if (nav.wakeLock?.request) {
      try {
        if (!currentSentinel || currentSentinel.released) {
          currentSentinel = await nav.wakeLock.request('screen');
        }
        activated = true;
      } catch {
        // browser may block if tab is hidden or low-battery mode
      }
    }
  }

  return activated ? 'active' : 'unsupported';
}

export async function releaseScreenWakeLock(): Promise<void> {
  if (typeof window !== 'undefined') {
    const w = window as NativeWakeBridgeWindow;
    try {
      await w.lifecraftDesktop?.setKeepScreenOn?.(false);
    } catch {
      // ignore
    }
    try {
      w.LifeCraftAndroid?.setKeepScreenOn?.(false);
    } catch {
      // ignore
    }
  }

  if (currentSentinel) {
    const sentinel = currentSentinel;
    currentSentinel = null;
    try {
      if (!sentinel.released) {
        await sentinel.release();
      }
    } catch {
      // ignore
    }
  }
}

export function useScreenWakeLock(active: boolean): WakeLockStatus {
  const [status, setStatus] = useState<WakeLockStatus>('idle');

  useEffect(() => {
    if (!active) {
      setStatus('idle');
      void releaseScreenWakeLock();
      return;
    }

    let cancelled = false;

    const syncLock = async () => {
      const next = await acquireScreenWakeLock();
      if (!cancelled) setStatus(next);
    };

    void syncLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void syncLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      void releaseScreenWakeLock();
    };
  }, [active]);

  return status;
}
