/// <reference types="vite/client" />

declare module "flickity" {
  interface FlickityOptions {
    watchCSS?: boolean;
    contain?: boolean;
    wrapAround?: boolean;
    dragThreshold?: number;
    prevNextButtons?: boolean;
    pageDots?: boolean;
    cellAlign?: string;
    selectedAttraction?: number;
    friction?: number;
    percentPosition?: boolean;
    initialIndex?: number;
  }

  export default class Flickity {
    constructor(element: Element | string, options?: FlickityOptions);
    x: number;
    selectedIndex: number;
    cells: { element: Element }[];
    slides: { target: number }[];
    select(index: number): void;
    destroy(): void;
    on(event: string, cb: (...args: unknown[]) => void): void;
  }
}

declare module "gsap/ScrambleTextPlugin" {
  export const ScrambleTextPlugin: object;
}
