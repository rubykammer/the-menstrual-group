import { ButtonLink } from "@/components/ButtonLink";
import { phases } from "@/lib/cycle";
import { proFromLabel } from "@/lib/pro";
import { proPhases, sessionMinutes } from "@/lib/pro-content";

/**
 * The home page's pitch for Pro: what's inside, phase by phase. Only titles
 * and lengths are rendered here; the moves and guides stay in /pro/library.
 */
export function ProTeaser() {
  return (
    <section aria-labelledby="pro-heading" className="page-width mt-12 sm:mt-20">
      <div className="reveal grid items-center gap-8 rounded-card bg-surface p-5 shadow-soft sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <div>
          <p className="inline-block rounded-full bg-peach px-3 py-1 font-extrabold text-primary-strong">
            New: Pro
          </p>
          <h2 id="pro-heading" className="mt-4 text-3xl sm:text-4xl">
            Go further in every phase
          </h2>
          <p className="mt-3 text-lg">
            Members get a follow-along movement session and a deeper guide for
            each part of the cycle: what to eat, how to sleep, what helps your
            mood, and when to see a doctor.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <ButtonLink href="/pro#plans" className="shrink-0 self-start px-8 whitespace-nowrap">
              See plans
            </ButtonLink>
            <p className="font-bold text-muted">{proFromLabel}</p>
          </div>
        </div>

        {/* Phones get the pitch alone; the plans page lists the sessions */}
        <ul className="hidden gap-3 sm:grid sm:grid-cols-2">
          {proPhases.map(({ phaseId, session }) => {
            const phase = phases.find((p) => p.id === phaseId)!;
            return (
              <li
                key={phaseId}
                className="rounded-card border-l-8 p-4"
                style={{ backgroundColor: phase.tint, borderColor: phase.color }}
              >
                <p className="text-sm font-extrabold" style={{ color: phase.strong }}>
                  {phase.name}
                </p>
                <p className="mt-1 font-display text-xl leading-snug">{session.title}</p>
                <p className="mt-1 text-sm">
                  {sessionMinutes(session)} min · {session.intensity} · plus a guide
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
