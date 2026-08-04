export function Checkbox({ checked, onChange, label }) {
  return (
    <button
      type="button"
      className={`checkbox${checked ? ' checked' : ''}`}
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    >
      {checked && (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 8.5L6.2 11.5L13 4.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
}
