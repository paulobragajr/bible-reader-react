import { useEffect, useState } from 'react'

function readStoredValue<T>(key: string, initialValue: T): T {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? (JSON.parse(stored) as T) : initialValue
  } catch (error: unknown) {
    return error instanceof Error ? initialValue : initialValue
  }
}

function writeStoredValue<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error: unknown) {
    return error instanceof Error ? false : false
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => readStoredValue(key, initialValue))
  useEffect(() => {
    writeStoredValue(key, state)
  }, [key, state])
  return [state, setState]
}
