import React, { useEffect, useState } from 'react';

interface HomeEditableProps {
  value: string;
  maxLength: number;
  editMode: boolean;
  multiline?: boolean;
  placeholder?: string;
  onChange: (next: string) => void;
  className?: string;
}

export const HomeEditable: React.FC<HomeEditableProps> = ({
  value,
  maxLength,
  editMode,
  multiline = false,
  placeholder = 'Click to edit',
  onChange,
  className = '',
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!editMode) {
      setEditing(false);
    }
  }, [editMode]);

  if (!editMode) {
    return <>{value}</>;
  }

  const commit = (raw: string) => {
    setEditing(false);
    onChange(raw.slice(0, maxLength));
  };

  if (editing) {
    const commonClass =
      'bg-[#fffdf0] text-[#111111] border-[1.5px] border-[#F5B800] rounded-lg outline-none shadow-[0_0_0_3px_rgba(250,204,21,0.3)] font-inherit leading-inherit tracking-inherit';

    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={4}
          value={draft}
          maxLength={maxLength}
          onChange={(e) => setDraft(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Escape') {
              setDraft(value);
              setEditing(false);
            }
          }}
          onBlur={() => commit(draft)}
          className={`${commonClass} w-full min-w-[210px] px-2.5 py-2 text-[14px] font-normal resize-y ${className}`}
        />
      );
    }

    return (
      <input
        autoFocus
        type="text"
        value={draft}
        maxLength={maxLength}
        onChange={(e) => setDraft(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') {
            e.preventDefault();
            commit(draft);
          } else if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        onBlur={() => commit(draft)}
        style={{ width: `${Math.max(6, Math.min(34, draft.length + 2))}ch` }}
        className={`${commonClass} px-1.5 py-0.5 max-w-full inline-block align-baseline text-[inherit] ${className}`}
      />
    );
  }

  return (
    <span
      role="textbox"
      tabIndex={0}
      title="Click to edit"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          setEditing(true);
        }
      }}
      className={`hm-editable-target inline-block ${className}`}
    >
      {value || <span className="opacity-50 italic">{placeholder}</span>}
    </span>
  );
};
