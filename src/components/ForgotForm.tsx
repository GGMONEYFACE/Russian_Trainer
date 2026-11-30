"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/app/actions/auth";
import { emptyFormState } from "@/lib/form-state";

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, emptyFormState);
  const text = state.error || state.message;
  const success = Boolean(state.message) && !state.error;

  return (
    <div className="login-container">
      <form className="login-form" action={action}>
        <div className={`login-error${text ? " visible" : ""}${success ? " success" : ""}`} role="alert">
          {text}
        </div>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            required
          />
        </div>
        <button type="submit" className="login-button" disabled={pending}>
          {pending ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <p className="login-links">
        <Link href="/login">Back to sign in</Link>
      </p>
    </div>
  );
}
