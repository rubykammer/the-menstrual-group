import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MovementPlayer } from "@/components/MovementPlayer";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { requireUser } from "@/lib/auth";
import { phases } from "@/lib/cycle";
import { proAccess } from "@/lib/pro";
import { proPhases, sessionMinutes } from "@/lib/pro-content";

export const metadata: Metadata = {
  title: "Your Pro library",
  robots: { index: false, follow: false },
};

/**
 * Pro members only. Checked here on every visit, before any Pro content is
 * rendered; anyone else goes to /pro to subscribe. proxy.ts sends visitors
 * who aren't signed in to sign in first.
 */
export default async function ProLibraryPage() {
  const session = await requireUser("/pro/library");
  const access = await proAccess(session);
  if (access.kind === "none") redirect("/pro");

  return (
    <div className="pb-16">
      <header className="page-width pt-12 sm:pt-16">
        <p className="font-extrabold text-primary-strong">Pro library</p>
        <h1 className="mt-2 max-w-3xl text-4xl sm:text-6xl">
          Move and look after yourself, <span className="text-primary">phase by phase</span>.
        </h1>
        <p className="mt-5 max-w-2xl text-lg">
          A follow-along movement session and a deeper guide for each phase.
          Start with whichever phase you&apos;re in today.
        </p>
        {access.kind === "admin" && (
          <p className="mt-4 max-w-2xl rounded-card bg-mist p-4">
            You&apos;re seeing this as an admin. Members need a Pro subscription.
          </p>
        )}
        <nav aria-label="Phases" className="mt-8 flex flex-wrap gap-2">
          {phases.map((phase) => (
            <Link
              key={phase.id}
              href={`#${phase.id}`}
              className="rounded-full px-4 py-2 font-extrabold transition-transform duration-200 motion-safe:hover:-translate-y-0.5"
              style={{ backgroundColor: phase.tint, color: phase.strong }}
            >
              {phase.name}
            </Link>
          ))}
        </nav>
      </header>

      {proPhases.map(({ phaseId, session: movement, youtube, guide }) => {
        const phase = phases.find((p) => p.id === phaseId)!;
        return (
          <section
            key={phaseId}
            id={phaseId}
            aria-labelledby={`${phaseId}-heading`}
            className="mt-16 scroll-mt-24 py-12 sm:py-16"
            style={{ backgroundColor: phase.tint }}
          >
            <div className="page-width">
              <h2
                id={`${phaseId}-heading`}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-3xl sm:text-4xl"
              >
                <span
                  className="size-5 shrink-0 rounded-full"
                  style={{ backgroundColor: phase.color }}
                  aria-hidden="true"
                />
                {phase.name}
                <span
                  className="rounded-full bg-surface px-3 py-0.5 font-sans text-base font-extrabold"
                  style={{ color: phase.strong }}
                >
                  {phase.days}
                </span>
              </h2>
              <p className="mt-3 max-w-2xl text-lg">{guide.focus}</p>

              <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-12">
                <div>
                  <h3 className="text-2xl">{movement.title}</h3>
                  <p className="mt-1 text-sm font-extrabold" style={{ color: phase.strong }}>
                    {sessionMinutes(movement)} minutes · {movement.intensity}
                  </p>
                  <p className="mt-2 mb-5">{movement.intro}</p>
                  <MovementPlayer
                    session={movement}
                    colors={{
                      color: phase.color,
                      strong: phase.strong,
                      tint: phase.tint,
                      onColor: phase.onColor,
                    }}
                  />
                  {youtube && (
                    <div className="mt-8">
                      <h3 className="text-xl">Want a longer session?</h3>
                      <p className="mt-1 mb-4">A follow-along video we like for this phase.</p>
                      <YouTubeEmbed
                        id={youtube.id}
                        title={youtube.title}
                        creator={youtube.creator}
                        accent={phase.color}
                        onAccent={phase.onColor}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {guide.sections.map((section) => (
                    <div key={section.heading}>
                      <h3 className="text-xl">{section.heading}</h3>
                      <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-muted">
                        {section.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <p className="page-width mt-12 max-w-2xl text-muted">
        This is general guidance, not medical advice. Stop any move that hurts,
        and talk to a doctor if your symptoms worry you or get in the way of
        everyday life.
      </p>
    </div>
  );
}
