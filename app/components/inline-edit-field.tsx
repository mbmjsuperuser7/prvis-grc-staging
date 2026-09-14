"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";

export function InlineEditField({
  value,
  options,
  onCommit,
  className = "",
}: {
  value: string;
  options?: string[];
  onCommit?: (value: string) => void;
  className?: string;
}) {
  const [current, setCurrent] = useState(value);
  const [draft, setDraft] = useState(value);
  const [editing, setEditing] = useState(false);
  const commit = () => {
    const next = draft.trim() || current;
    setCurrent(next);
    onCommit?.(next);
    setEditing(false);
  };
  if (editing)
    return (
      <span
        className={`field-editor ${className}`}
        onClick={(event) => event.stopPropagation()}
      >
        {options ? (
          <select
            autoFocus
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setCurrent(event.target.value);
              onCommit?.(event.target.value);
              setEditing(false);
            }}
            onBlur={() => setEditing(false)}
          >
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        ) : (
          <input
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === "Enter") commit();
              if (event.key === "Escape") {
                setDraft(current);
                setEditing(false);
              }
            }}
          />
        )}
      </span>
    );
  return (
    <span
      className={`editable-field ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      <span>{current}</span>
      <button
        type="button"
        aria-label={`Edit ${current}`}
        title="Edit field"
        onClick={() => {
          setDraft(current);
          setEditing(true);
        }}
      >
        <Pencil size={11} />
      </button>
    </span>
  );
}

export function FocusedEditField({
  children,
  onEdit,
  className = "",
}: {
  children: React.ReactNode;
  onEdit: () => void;
  className?: string;
}) {
  return (
    <span
      className={`editable-field focused-edit-field ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      <span>{children}</span>
      <button
        type="button"
        aria-label="Edit field"
        title="Edit field"
        onClick={onEdit}
      >
        <Pencil size={11} />
      </button>
    </span>
  );
}
