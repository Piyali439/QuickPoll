import { useEffect, useState } from "react";

export default function ResultsBar({ votes, percentage }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // small animation delay for smooth transition
    const timer = setTimeout(() => {
      setWidth(percentage);
    }, 50);

    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <div className="results-wrapper">
      <div className="results-bar-bg">
        <div
          className="results-bar-fill"
          style={{ width: `${width}%` }}
        />
        <span className="results-text">
          {votes} votes ({percentage}%)
        </span>
      </div>
    </div>
  );
}
