import type { Action } from 'svelte/action';

export const focusOnMount: Action<HTMLElement, boolean | undefined> = (node, enabled = true) => {
  if (enabled) {
    queueMicrotask(() => {
      if (node.isConnected) node.focus();
    });
  }
  return {
    update(nextEnabled = true) {
      if (nextEnabled) {
        queueMicrotask(() => {
          if (node.isConnected) node.focus();
        });
      }
    },
  };
};

export const nonPassiveWheel: Action<HTMLElement, (e: WheelEvent) => void> = (node, handler) => {
  let currentHandler = handler;
  const listener = (e: WheelEvent) => currentHandler(e);
  node.addEventListener('wheel', listener, { passive: false });
  return {
    update(nextHandler) {
      currentHandler = nextHandler;
    },
    destroy() {
      node.removeEventListener('wheel', listener);
    },
  };
};
