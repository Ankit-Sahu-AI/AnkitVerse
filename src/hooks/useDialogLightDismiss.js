import { useRef } from 'react';

/**
 * Shared Safari light-dismiss fallback for native <dialog closedby="any">.
 * Checks the inner card element when provided so outer dialog padding counts as outside.
 */
export function useDialogLightDismiss(dialogRef) {
  const pressedOutsideRef = useRef(false);

  const isOutside = (e, dialog) => {
    const content = dialog.firstElementChild || dialog;
    const r = content.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const handlePointerDown = (e) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype && e.target !== dialog) return;
    pressedOutsideRef.current = isOutside(e, dialog);
  };

  const handlePointerUp = (e) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype && e.target !== dialog) {
      pressedOutsideRef.current = false;
      return;
    }
    if (pressedOutsideRef.current && isOutside(e, dialog)) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  return { handlePointerDown, handlePointerUp };
}
