"use client";

export default function EditorField({
  id,
  label,
  hint,
  value,
  onChange,
  onBlur,
  multiline = false,
  rows = 3,
  maxLength,
  placeholder,
  type = "text",
  error,
}) {
  // The counter appears near the limit, not all the time.
  const showCount = maxLength && value.length >= maxLength * 0.8;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");
  const Control = multiline ? "textarea" : "input";

  return (
    <div className="section-editor__field">
      <label className="section-editor__label" htmlFor={id}>
        {label}
      </label>

      {hint && (
        <p id={`${id}-hint`} className="section-editor__hint">
          {hint}
        </p>
      )}

      <Control
        id={id}
        className="section-editor__control"
        {...(multiline ? { rows } : { type })}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />

      {(showCount || error) && (
        <div className="section-editor__field-foot">
          {error ? (
            <p id={`${id}-error`} className="section-editor__error" role="alert">
              {error}
            </p>
          ) : (
            <span />
          )}
          {showCount && (
            <span className="section-editor__count">
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
