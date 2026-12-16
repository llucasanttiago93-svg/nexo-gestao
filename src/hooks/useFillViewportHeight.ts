import { useLayoutEffect, useState, type CSSProperties } from "react";

/**
 * Faz o elemento ocupar só o que sobra da tela (do topo dele até o fim da janela, menos `bottomGap`),
 * para a página não rolar e cada parte rolar por dentro. Só a partir de `minWidth`; abaixo disso, altura livre.
 * Use: `const fill = useFillViewportHeight(1280, 32)` e `<div ref={fill.setElement} style={fill.style}>`.
 */
export function useFillViewportHeight(minWidth: number, bottomGap: number) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [height, setHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!element) return;
    const media = window.matchMedia(`(min-width: ${minWidth}px)`);
    const measure = () => {
      if (!media.matches) return setHeight(null);
      const top = element.getBoundingClientRect().top + window.scrollY;
      setHeight(Math.max(Math.floor(window.innerHeight - top - bottomGap), 320));
    };
    measure();
    // O que fica acima (avisos, barra do caixa) pode mudar de tamanho: mede de novo.
    const observer = new ResizeObserver(measure);
    if (element.parentElement) observer.observe(element.parentElement);
    window.addEventListener("resize", measure);
    media.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      media.removeEventListener("change", measure);
    };
  }, [element, minWidth, bottomGap]);

  const style: CSSProperties | undefined = height === null ? undefined : { height };
  return { setElement, style };
}
