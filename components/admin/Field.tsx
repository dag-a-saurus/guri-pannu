import clsx from "clsx";

export function Field({
  label, htmlFor, error, hint, required, children, className,
}: { label: string; htmlFor: string; error?: string; hint?: React.ReactNode; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label} {required ? <span className="text-red-500">*</span> : <span className="font-normal text-slate-400">(optional)</span>}
      </label>
      {children}
      {error ? <p id={`${htmlFor}-error`} className="field-error" role="alert">{error}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export const inputCls = (err?: string) => clsx("input", err && "input-error");
