import type { Attachment } from 'svelte/attachments';

export const focusOnMount: Attachment<HTMLElement> = (node) => {
  queueMicrotask(() => {
    if (node.isConnected) node.focus();
  });
};

export function nonPassiveWheel(handler: (e: WheelEvent) => void): Attachment<HTMLElement> {
  return (node) => {
    const listener = (e: WheelEvent) => handler(e);
    node.addEventListener('wheel', listener, { passive: false });
    return () => {
      node.removeEventListener('wheel', listener);
    };
  };
}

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
export function nonPassivePinchGesture(handlers: PinchGestureHandlers): Attachment<HTMLElement> {
  return (node) => {
    const onStart = (e: Event) => handlers.onStart?.(e as GestureLikeEvent);
    const onChange = (e: Event) => handlers.onChange?.(e as GestureLikeEvent);
    const onEnd = (e: Event) => handlers.onEnd?.(e as GestureLikeEvent);
    node.addEventListener('gesturestart', onStart, { passive: false });
    node.addEventListener('gesturechange', onChange, { passive: false });
    node.addEventListener('gestureend', onEnd, { passive: false });
    return () => {
      node.removeEventListener('gesturestart', onStart);
      node.removeEventListener('gesturechange', onChange);
      node.removeEventListener('gestureend', onEnd);
    };
  };
}
