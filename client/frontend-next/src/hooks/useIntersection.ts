// frontend/src/hooks/useIntersection.ts
import { useEffect, useState, useRef } from 'react';

export function useIntersection(options: IntersectionObserverInit) {
  const [isIntersecting, setIntersecting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIntersecting(entry.isIntersecting);
    }, options);

    if (ref.current) observer.observe(ref.current);
    
    return () => observer.disconnect(); 
  }, [options]);

  return { ref, isIntersecting };
}