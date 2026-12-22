import Link from "next/link";

export function PagePlaceholder({
  title,
  description,
  note,
  primaryAction,
}: {
  title: string;
  description: string;
  note?: string;
  primaryAction?: { href: string; label: string };
}) {
  return (
    <div className="container-page section-pad">
      <div className="max-w-[760px]">
        <p className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-3 py-1 text-[13px] font-semibold mb-4">
          Step-by-step build (Step 1 foundation)
        </p>
        <h1 className="font-headline text-on-background mb-3">{title}</h1>
        <p className="text-[16px] text-muted leading-[1.7] mb-6">{description}</p>
        {note && (
          <div className="card-surface p-4 bg-surface-subtle text-[14px] text-on-background mb-6">
            <span className="font-semibold">Note: </span>{note}
          </div>
        )}
        {primaryAction && (
          <Link href={primaryAction.href} className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold">
            {primaryAction.label}
          </Link>
        )}
      </div>
    </div>
  );
}
