import { useState, useEffect, useRef, useCallback } from 'react';

interface TimerState {
  elapsedSecs: number;
  isRunning: boolean;
}

export function useWorkoutTimer() {
  const [state, setState] = useState<TimerState>({ elapsedSecs: 0, isRunning: false });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedElapsedRef = useRef<number>(0);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
    pausedElapsedRef.current = state.elapsedSecs;
    setState((s) => ({ ...s, isRunning: true }));
  }, [state.elapsedSecs]);

  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    pausedElapsedRef.current = state.elapsedSecs;
    setState((s) => ({ ...s, isRunning: false }));
  }, [state.elapsedSecs]);

  const resume = useCallback(() => {
    startTimeRef.current = Date.now();
    setState((s) => ({ ...s, isRunning: true }));
  }, []);

  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = 0;
    pausedElapsedRef.current = 0;
    setState({ elapsedSecs: 0, isRunning: false });
  }, []);

  const setTime = useCallback((secs: number) => {
    pausedElapsedRef.current = secs;
    setState((s) => ({ ...s, elapsedSecs: secs }));
  }, []);

  useEffect(() => {
    if (state.isRunning) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const delta = Math.floor((now - startTimeRef.current) / 1000);
        setState((s) => ({ ...s, elapsedSecs: pausedElapsedRef.current + delta }));
      }, 1000);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [state.isRunning]);

  return {
    elapsedSecs: state.elapsedSecs,
    isRunning: state.isRunning,
    start,
    pause,
    resume,
    reset,
    setTime,
    formattedTime: formatTime(state.elapsedSecs),
  };
}

export function formatTime(totalSecs: number): string {
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}
