const STATUS_STYLES = {
  success: ["border", "border-emerald-200", "bg-emerald-50", "text-emerald-800"],
  error: ["border", "border-red-200", "bg-red-50", "text-red-800"],
  info: ["border", "border-gold-200", "bg-gold-50", "text-gold-900"],
};

/** Live status box used by AJAX forms (role="status" aria-live="polite"). */
export function FormStatus({ status }) {
  const { type, message } = status || {};
  if (!message) {
    return (
      <div className="form-status hidden rounded-xl px-4 py-3 text-sm" role="status" aria-live="polite" />
    );
  }
  return (
    <div
      className={`form-status rounded-xl px-4 py-3 text-sm ${(STATUS_STYLES[type] || []).join(" ")}`}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}

/** Props to spread on an input/select/textarea for error wiring. */
export function fieldA11y(name, errors) {
  const message = errors?.[name];
  return {
    "aria-invalid": message ? "true" : undefined,
    "aria-describedby": message ? `${name}-error` : undefined,
  };
}

/** The visible per-field error paragraph. */
export function FieldError({ name, errors }) {
  const message = errors?.[name];
  return (
    <p
      id={`${name}-error`}
      className={message ? "field-error" : "field-error hidden"}
      data-error-for={name}
    >
      {message || ""}
    </p>
  );
}
