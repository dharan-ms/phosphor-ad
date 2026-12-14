import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { className?: string };

export function ArrowRight({ className, ...props }: IconProps) {
  return (
    <svg
      className={className ?? "icon-arrow"}
      viewBox="0 0 16 16"
      width="1.05em"
      height="1.05em"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2 8h11M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function ArrowDown({ className, ...props }: IconProps) {
  return (
    <svg
      className={className ?? "icon-arrow"}
      viewBox="0 0 16 16"
      width="1.05em"
      height="1.05em"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M8 2v11M4 9l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function PixelFace({ className, ...props }: IconProps) {
  return (
    <svg
      className={className ?? "pixel-face"}
      viewBox="0 0 8 8"
      width="0.78em"
      height="0.78em"
      aria-hidden="true"
      style={{ imageRendering: "pixelated", margin: "0 0.08em", verticalAlign: "-0.08em" }}
      {...props}
    >
      <rect x="0.5" y="0.5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1" />
      <rect x="2" y="2.5" width="1" height="1" fill="currentColor" />
      <rect x="5" y="2.5" width="1" height="1" fill="currentColor" />
      <rect x="2.5" y="5" width="3" height="1" fill="currentColor" />
    </svg>
  );
}

export function IconX({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    </svg>
  );
}

export function IconPlay({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M8 5v14l11-7L8 5zm13.5 7a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0zM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"
      />
    </svg>
  );
}

export function IconChat({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
      />
    </svg>
  );
}
