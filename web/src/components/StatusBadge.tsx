import { useI18n } from "../i18n";
import type { ProductStatus } from "../types";

const MAP: Record<ProductStatus, { key: string; cls: string }> = {
  uploaded: { key: "status.uploaded", cls: "badge-neutral" },
  analyzing: { key: "status.analyzing", cls: "badge-busy" },
  generated: { key: "status.generated", cls: "badge-ok" },
  selected: { key: "status.selected", cls: "badge-ok" },
  error: { key: "status.error", cls: "badge-danger" },
};

export default function StatusBadge({ status }: { status: ProductStatus }) {
  const { t } = useI18n();
  const s = MAP[status] ?? MAP.uploaded;
  return <span className={`badge ${s.cls}`}>{t(s.key)}</span>;
}
