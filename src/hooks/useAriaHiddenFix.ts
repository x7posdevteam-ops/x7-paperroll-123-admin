import { useEffect, useRef } from 'react';

export const useAriaHiddenFix = () => {
  const intervalRef = useRef<number | null>(null);
  const observerRef = useRef<MutationObserver | null>(null);

  useEffect(() => {
    const removeAriaHidden = () => {
      const hiddenElements = document.querySelectorAll('[aria-hidden="true"]');
      hiddenElements.forEach((element) => {
        const interactiveSelectors = [
          'button',
          '[role="button"]',
          'input',
          'select',
          'textarea',
          'a[href]',
          '[tabindex]:not([tabindex="-1"])',
        ];
        const hasInteractiveChild = interactiveSelectors.some(selector =>
          element.querySelector(selector) !== null
        );
        if (hasInteractiveChild) {
          (element as HTMLElement).removeAttribute('aria-hidden');
          const hiddenChildren = element.querySelectorAll('[aria-hidden="true"]');
          hiddenChildren.forEach(child => {
            (child as HTMLElement).removeAttribute('aria-hidden');
          });
        }
      });
    };

    const initialCleanup = () => {
      removeAriaHidden();
      setTimeout(removeAriaHidden, 100);
      setTimeout(removeAriaHidden, 300);
      setTimeout(removeAriaHidden, 500);
    };

    initialCleanup();
    intervalRef.current = setInterval(removeAriaHidden, 1000);

    observerRef.current = new MutationObserver((mutations) => {
      let needsCleanup = false;
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'aria-hidden') {
          const target = mutation.target as Element;
          if (target.getAttribute('aria-hidden') === 'true') {
            needsCleanup = true;
          }
        }
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (element.getAttribute('aria-hidden') === 'true' ||
                  element.querySelector('[aria-hidden="true"]')) {
                needsCleanup = true;
              }
            }
          });
        }
      });
      if (needsCleanup) {
        setTimeout(removeAriaHidden, 50);
      }
    });

    observerRef.current.observe(document.body, {
      attributes: true,
      attributeFilter: ['aria-hidden'],
      childList: true,
      subtree: true,
      attributeOldValue: true
    });

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);
};