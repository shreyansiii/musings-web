type Props = {
  variant?: "inline" | "stacked";
  className?: string; // pass the title font + size here
};

export default function Wordmark({ variant = "inline", className = "" }: Props) {
  return (
    <span className={`mzw mzw--${variant} ${className}`}>
      <span className="mzw-q" aria-hidden="true">&ldquo;</span>
      <span className="mzw-m">MUSINGS</span>
      <span className="mzw-b">BY SHREYANSI</span>
      <span className="mzw-e" aria-hidden="true">!</span>
    </span>
  );
}