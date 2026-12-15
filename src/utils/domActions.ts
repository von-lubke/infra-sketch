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

export interface GestureLikeEvent extends Event {
  scale: number;
  clientX: number;
  clientY: number;
}

export interface PinchGestureHandlers {
  onStart?: (e: GestureLikeEvent) => void;
  onChange?: (e: GestureLikeEvent) => void;
  onEnd?: (e: GestureLikeEvent) => void;
}

/**
 * Listens for Safari macOS trackpad gesturestart/gesturechange/gestureend events with passive: false
 * so pinching on the canvas zooms the diagram instead of zooming the browser page.
 */
export const nonPassivePinchGesture: Action<HTMLElement, PinchGestureHandlers> = (
  node,
  handlers
) => {
  let current = handlers;
  const onStart = (e: Event) => current.onStart?.(e as GestureLikeEvent);
  const onChange = (e: Event) => current.onChange?.(e as GestureLikeEvent);
  const onEnd = (e: Event) => current.onEnd?.(e as GestureLikeEvent);
  node.addEventListener('gesturestart', onStart, { passive: false });
  node.addEventListener('gesturechange', onChange, { passive: false });
  node.addEventListener('gestureend', onEnd, { passive: false });
  return {
    update(next) {
      current = next;
    },
    destroy() {
      node.removeEventListener('gesturestart', onStart);
      node.removeEventListener('gesturechange', onChange);
      node.removeEventListener('gestureend', onEnd);
    },
  };
};
