// SwipeRow.tsx
// A Bootstrap row that becomes a swipeable slideshow with dots on phones.
// On wider screens it is a normal grid (see "Phones" in App.css).

import { Children, useRef, useState, type ReactNode } from "react";

type SwipeRowProps = {
  children: ReactNode;
  label: string; // what the slides are, e.g. "project"
  className?: string;
};

function SwipeRow({ children, label, className = "" }: SwipeRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = Children.count(children);

  // each slide is as wide as the row, so this gives the slide number
  const onScroll = () => {
    const row = rowRef.current;
    if (row) setActive(Math.round(row.scrollLeft / row.clientWidth));
  };

  const goTo = (i: number) => {
    const row = rowRef.current;
    row?.scrollTo({ left: i * row.clientWidth });
  };

  return (
    <>
      <div ref={rowRef} className={`row g-4 swipe-row ${className}`} onScroll={onScroll}>
        {children}
      </div>

      {count > 1 && (
        <div className="swipe-dots">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              className={i === active ? "is-active" : ""}
              aria-label={`Show ${label} ${i + 1} of ${count}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default SwipeRow;
