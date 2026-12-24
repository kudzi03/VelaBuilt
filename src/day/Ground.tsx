import type { ComponentPropsWithoutRef, CSSProperties } from "react";
import { hourVars, type HourKey } from "./light";

interface Props extends ComponentPropsWithoutRef<"section"> {
  hour: HourKey;
  /** Minutes of the day this patch of the page covers. */
  from: number;
  to: number;
  /** Shown to screen readers by the time control in the header. */
  label: string;
}

/** A slice of the day. Everything inside takes its colour and shadows from it. */
export function Ground({ hour, from, to, label, className = "", style, ...rest }: Props) {
  return (
    <section
      {...rest}
      className={`ground ${className}`}
      data-hour={hour}
      data-from={from}
      data-label={label}
      data-chapter={rest.id}
      style={{ ...(hourVars(hour, (from + to) / 2) as CSSProperties), ...style }}
    />
  );
}
