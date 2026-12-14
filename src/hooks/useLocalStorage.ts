'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_EVENT = 'shiftly-storage';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const initialValueRef = useRef<T>(initialValue);
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const storedValueRef = useRef<T>(storedValue);
  storedValueRef.current = storedValue;

  const [isLoaded, setIsLoaded] = useState(false);

  const readFromStorage = useCallback(() => {
    try {
      const item = window.localStorage.getItem(key);
      const parsed = item ? (JSON.parse(item) as T) : initialValueRef.current;
      storedValueRef.current = parsed;
      setStoredValue(parsed);
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
    } finally {
      setIsLoaded(true);
    }
  }, [key]);

  useEffect(() => {
    readFromStorage();

    const handleStorageSync = (event: Event) => {
      if (event instanceof StorageEvent && event.key && event.key !== key) {
        return;
      }
      if (
        event instanceof CustomEvent &&
        event.detail?.key &&
        event.detail.key !== key
      ) {
        return;
      }
      readFromStorage();
    };

    window.addEventListener('storage', handleStorageSync);
    window.addEventListener(STORAGE_EVENT, handleStorageSync);

    return () => {
      window.removeEventListener('storage', handleStorageSync);
      window.removeEventListener(STORAGE_EVENT, handleStorageSync);
    };
  }, [key, readFromStorage]);

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValueRef.current) : value;
        storedValueRef.current = valueToStore;
        setStoredValue(valueToStore);

        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
          window.dispatchEvent(
            new CustomEvent(STORAGE_EVENT, { detail: { key } })
          );
        }
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key]
  );

  const removeValue = useCallback(() => {
    try {
      storedValueRef.current = initialValueRef.current;
      setStoredValue(initialValueRef.current);

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
        window.dispatchEvent(
          new CustomEvent(STORAGE_EVENT, { detail: { key } })
        );
      }
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  }, [key]);

  return { value: storedValue, setValue, removeValue, isLoaded };
}