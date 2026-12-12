"use client";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./useInView";

type Props = {
  text: string;
  speed?: number; // chars per second
  delay?: number; // ms before starting
  prompt?: string;
  promptColor?: string;
  textColor?: string;
  showCaret?: boolean;
  onDone?: () => void;
  className?: string;
};

export function TerminalLine(props: Props) {
  const reduced = usePrefersReducedMotion();
  return (
    <Line
      key={JSON.stringify([props.text, props.speed, props.delay, reduced])}
      {...props}
      reduced={reduced}
    />
  );
}

function Line({
  text, speed = 35, delay = 0, prompt,
  promptColor = "var(--accent)", textColor = "inherit", showCaret = true, onDone, className, reduced,
}: Props & { reduced: boolean }) {
  const [length, setLength] = useState(reduced ? text.length : 0);
  const done = length === text.length;

  useEffect(() => {
    if (done) {
      onDone?.();
      return;
    }
    const timer = setTimeout(() => setLength(length + 1), length === 0 ? delay : 1000 / speed);
    return () => clearTimeout(timer);
  }, [length, speed, delay, onDone, done]);

  return (
    <div className={className}>
      {prompt && (
        <span style={{ color: promptColor }} className="select-none">
          {prompt}
        </span>
      )}
      <span style={{ color: textColor }}>{text.slice(0, length)}</span>
      {showCaret && !done && <span className="caret ml-0.5 align-middle">&nbsp;</span>}
    </div>
  );
}
