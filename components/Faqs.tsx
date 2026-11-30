import type { Faq } from "@/lib/comparisons";
import { faqPage } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

/** Common questions as open-and-close answers, plus FAQ structured data. */
export function Faqs({ faqs }: { faqs: Faq[] }) {
  return (
    <section aria-labelledby="faq-heading" className="reveal mt-12">
      <JsonLd data={faqPage(faqs)} />
      <h2 id="faq-heading" className="text-2xl sm:text-3xl">
        Common questions
      </h2>
      <div className="mt-4 flex flex-col gap-3">
        {faqs.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-card bg-surface p-5 shadow-soft"
          >
            <summary className="cursor-pointer list-none font-bold marker:hidden">
              <span className="flex items-start justify-between gap-4">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="text-primary-strong transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
