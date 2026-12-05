import type { PublicError } from "@/lib/web/upload";
import { Icon } from "./Icon";

/** Error panel (brand.md §5): danger tint and hairline, alert icon, what happened and what to do. */
export function ErrorPanel({ error, onRetry, retryLabel = "Try again" }: { error: PublicError; onRetry?: () => void; retryLabel?: string }) {
  return (
    <div className="error-panel" role="alert">
      <Icon name="alert" size={28} accent="var(--danger)" />
      <div>
        <p className="error-title">{error.title}</p>
        <p className="error-message">{error.message}</p>
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            {retryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
