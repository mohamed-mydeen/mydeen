import { useEffect, useState } from 'react';
import { GRADUATION_CUTOFF_MS, isGraduated } from '../utils/graduation';

export function useGraduationStatus(): boolean {
  const [graduated, setGraduated] = useState(isGraduated);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const refresh = () => {
      if (timer !== undefined) clearTimeout(timer);
      const now = Date.now();
      const completed = isGraduated(now);
      setGraduated(completed);

      if (!completed) {
        // Limit the delay to avoid browser maximum timeout limits and clock changes.
        timer = setTimeout(refresh, Math.min(GRADUATION_CUTOFF_MS - now, 60_000));
      }
    };

    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return graduated;
}
