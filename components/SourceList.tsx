import type { Source } from "@/lib/products";

/** Sources and the general-information note, as on the product guides. */
export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <section aria-labelledby="sources-heading" className="reveal mt-12">
      <h2 id="sources-heading" className="text-xl">
        Sources
      </h2>
      <ul className="mt-3 flex flex-col gap-2 text-muted">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              className="underline hover:text-primary-strong"
              rel="noopener noreferrer"
              target="_blank"
            >
              {source.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">
        This page is general information, not medical advice. If something
        doesn&apos;t feel right, talk to a doctor or nurse.
      </p>
    </section>
  );
}
