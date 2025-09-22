import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface AccessibilityWrapperProps {
  children: ReactNode;
}

export default function AccessibilityWrapper({ children }: AccessibilityWrapperProps) {
  const observerRef = useRef<MutationObserver | null>(null);

  useEffect(() => {
    // Function to remove problematic aria-hidden attributes
    const removeProblematicAriaHidden = () => {
      const elements = document.querySelectorAll('[aria-hidden="true"]');
      elements.forEach((element) => {
        const hasInteractiveChild = element.querySelector(
          'button, [role="button"], input, select, textarea, [tabindex]:not([tabindex="-1"]), a[href]'
        );
        if (hasInteractiveChild) {
          (element as HTMLElement).removeAttribute('aria-hidden');
        }
      });
    };

    // Initial cleanup
    const initialTimeout = setTimeout(removeProblematicAriaHidden, 100);

    // Set up mutation observer to watch for dynamic changes
    observerRef.current = new MutationObserver((mutations) => {
      let needsCleanup = false;
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'aria-hidden') {
          needsCleanup = true;
        }
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (element.getAttribute('aria-hidden') === 'true') {
                needsCleanup = true;
              }
            }
          });
        }
      });
      
      if (needsCleanup) {
        setTimeout(removeProblematicAriaHidden, 50);
      }
    });

    // Start observing
    observerRef.current.observe(document.body, {
      attributes: true,
      attributeFilter: ['aria-hidden'],
      childList: true,
      subtree: true
    });

    return () => {
      clearTimeout(initialTimeout);
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return (
    <div style={{ width: '100%' }}>
      {children}
    </div>
  );
}
