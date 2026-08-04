"use client";

type AuthSubmitButtonProps = {
  pending: boolean;
  pendingLabel: string;
  label: string;
  className?: string;
};

export function AuthSubmitButton({
  pending,
  pendingLabel,
  label,
  className = "",
}: AuthSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`btn-primary ${className}`.trim()}
    >
      {pending ? (
        <>
          <span className="btn-spinner" aria-hidden />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}
