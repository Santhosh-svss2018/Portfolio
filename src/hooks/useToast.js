import { useCallback, useEffect, useRef, useState } from 'react';

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const nextIdRef = useRef(1);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const showToast = useCallback((message, icon = '✓') => {
    const id = nextIdRef.current++;
    setToasts((prev) => [...prev, { id, message, icon, leaving: false }]);

    const hideTimer = setTimeout(() => {
      setToasts((prev) =>
        prev.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast))
      );

      const removeTimer = setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
        timersRef.current.delete(`${id}-remove`);
      }, 300);

      timersRef.current.set(`${id}-remove`, removeTimer);
      timersRef.current.delete(`${id}-hide`);
    }, 3200);

    timersRef.current.set(`${id}-hide`, hideTimer);
  }, []);

  return { toasts, showToast };
}
