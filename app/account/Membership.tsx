import Link from "next/link";
import { cancelSubscription, resumeSubscription } from "@/app/pro/actions";
import { formatDate, proPrice, type ProAccess } from "@/lib/pro";

const outlineButton =
  "rounded-full border-2 border-primary-strong px-5 py-2 font-extrabold text-primary-strong hover:bg-primary-strong hover:text-on-primary";

/** The Pro part of /account: what they have, and cancelling or resuming it. */
export function Membership({ access }: { access: ProAccess }) {
  if (access.kind === "admin") {
    return (
      <p>
        Admins get Pro for free, so you can see what members see.{" "}
        <Link href="/pro/library" className="font-bold text-primary-strong underline">
          Open the Pro library
        </Link>
      </p>
    );
  }

  if (access.kind === "none") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p>
          <span className="font-bold">Free member.</span> Pro adds movement
          sessions and deeper advice for each phase, for {proPrice.label}.
        </p>
        <Link
          href="/pro"
          className="rounded-full bg-primary-strong px-5 py-2 font-extrabold text-on-primary hover:bg-primary-hover"
        >
          See Pro
        </Link>
      </div>
    );
  }

  const { membership } = access;
  const until = membership.periodEnd ? formatDate(membership.periodEnd) : null;

  return (
    <div className="space-y-4">
      <p>
        <span className="font-bold">Pro member.</span>{" "}
        {membership.cancelAtPeriodEnd
          ? `Cancelled: Pro stays until ${until}, and you won't be charged again.`
          : `Renews on ${until} for ${proPrice.label.replace(" a month", "")}.`}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/pro/library"
          className="rounded-full bg-primary-strong px-5 py-2 font-extrabold text-on-primary hover:bg-primary-hover"
        >
          Open the Pro library
        </Link>
        <form action={membership.cancelAtPeriodEnd ? resumeSubscription : cancelSubscription}>
          <button type="submit" className={outlineButton}>
            {membership.cancelAtPeriodEnd ? "Keep Pro" : "Cancel Pro"}
          </button>
        </form>
      </div>
    </div>
  );
}
