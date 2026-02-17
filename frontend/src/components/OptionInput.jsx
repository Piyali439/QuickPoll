import { useState } from "react";

export default function OptionInput({ index, value, onChange, onRemove }) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="option-input-wrapper">
      <input
        type="text"
        placeholder={`Option ${index + 1}`}
        value={value}
        onChange={(e) => onChange(e.target.value, index)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={focused ? "input focused" : "input"}
      />

      {index > 1 && (
        <button
          type="button"
          className="remove-btn"
          onClick={() => onRemove(index)}
        >
          ✕
        </button>
      )}
    </div>
  );
}
