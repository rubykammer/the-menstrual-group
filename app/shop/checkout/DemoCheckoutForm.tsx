"use client";

import { useActionState, useId } from "react";
import { payDemo, type PayState } from "../actions";

const initial: PayState = { status: "idle", message: "" };

const input =
  "mt-1 w-full rounded-xl border-2 border-line bg-background px-4 py-2.5 outline-none transition-colors duration-200 focus:border-primary-strong aria-invalid:border-accent-strong";

function Field({
  label,
  name,
  error,
  className = "",
  defaultValue,
  ...props
}: {
  label: string;
  name: string;
  error?: string;
  className?: string;
  defaultValue?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <label htmlFor={id} className={`block font-bold ${className}`}>
      {label}
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        defaultValue={defaultValue}
        className={input}
        {...props}
      />
    </label>
  );
}

/** Spaces every four digits as you type, like real card forms. */
function formatCard(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits;
}

export function DemoCheckoutForm({ items, total }: { items: string; total: string }) {
  const [state, action, pending] = useActionState(payDemo, initial);
  const errorFor = (field: string) =>
    state.status === "error" && state.field === field ? state.message : undefined;
  // Address fields share one message
  const addressError = errorFor("address");

  return (
    <form action={action} className="space-y-8 rounded-card bg-surface p-6 shadow-soft sm:p-8">
      <input type="hidden" name="items" value={items} />

      <div className="rounded-2xl bg-honey p-4 text-sm">
        <p className="font-extrabold">This is a demo checkout.</p>
        <p className="mt-1">
          No money is taken and nothing is saved. Please don&apos;t enter real
          card details: use the test card{" "}
          <strong className="whitespace-nowrap">4242 4242 4242 4242</strong>,
          any future date and any 3 digits. Try{" "}
          <span className="whitespace-nowrap">4000 0000 0000 0002</span> to see
          a decline.
        </p>
      </div>

      <fieldset className="space-y-4">
        <legend className="font-display text-2xl">Contact</legend>
        <Field
          label="Email"
          name="email"
          defaultValue={state.values?.email}
          type="email"
          autoComplete="email"
          required
          error={errorFor("email")}
        />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-2xl">Delivery</legend>
        <Field
          label="Full name"
          name="name"
          defaultValue={state.values?.name}
          autoComplete="name"
          required
          error={errorFor("name")}
        />
        <Field
          label="Address"
          name="address"
          defaultValue={state.values?.address}
          autoComplete="street-address"
          required
          error={addressError}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Town or city"
            name="city"
          defaultValue={state.values?.city}
            autoComplete="address-level2"
            required
            error={addressError}
          />
          <Field
            label="Postcode"
            name="postcode"
          defaultValue={state.values?.postcode}
            autoComplete="postal-code"
            required
            error={addressError}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-2xl">Payment</legend>
        <Field
          label="Card number"
          name="card"
          defaultValue={state.values?.card}
          inputMode="numeric"
          // Off on purpose: we don't want browsers offering a saved real card
          autoComplete="off"
          placeholder="4242 4242 4242 4242"
          required
          error={errorFor("card")}
          onChange={(event) => {
            event.currentTarget.value = formatCard(event.currentTarget.value);
          }}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Expiry"
            name="expiry"
          defaultValue={state.values?.expiry}
            inputMode="numeric"
            autoComplete="off"
            placeholder="MM / YY"
            required
            error={errorFor("expiry")}
            onChange={(event) => {
              event.currentTarget.value = formatExpiry(event.currentTarget.value);
            }}
          />
          <Field
            label="Security code"
            name="cvc"
          defaultValue={state.values?.cvc}
            inputMode="numeric"
            autoComplete="off"
            placeholder="123"
            maxLength={4}
            required
            error={errorFor("cvc")}
          />
        </div>
      </fieldset>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-2xl bg-phase-menstrual-tint px-4 py-3 font-bold text-phase-menstrual-strong"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full cursor-pointer rounded-full bg-primary-strong px-6 py-3.5 text-lg font-extrabold text-on-primary transition-colors duration-200 hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Processing…" : `Pay ${total}`}
      </button>
    </form>
  );
}
