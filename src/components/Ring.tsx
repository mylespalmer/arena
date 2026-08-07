import './Ring.css';

/** 12px dashed ring spinner — travelling dash pattern loops invisibly */
export function Ring({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`ring${className ? ` ${className}` : ''}`}
      viewBox="0 0 12 12"
      width="12"
      height="12"
      aria-hidden="true"
    >
      <circle className="ring__stroke" cx="6" cy="6" r="5.5" />
    </svg>
  );
}
