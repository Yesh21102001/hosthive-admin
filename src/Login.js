"use client";

import { useState } from "react";
import { SITE_URL } from "./ui";

export default function Login({ onSignIn, error, busy }) {
  const [visible, setVisible] = useState(false);

  return (
    <main className="login">
      <div className="login__content">
        <div className="brand"><b aria-hidden="true">H</b>HostHive</div>
        <form
          className="login__form"
          aria-labelledby="login-title"
          aria-busy={busy}
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy) onSignIn(event.currentTarget.elements.password.value);
          }}
        >
          <header>
            <h1 id="login-title">Admin sign in</h1>
            <p>Enter your password to access the workspace.</p>
          </header>
          <div className="login__field">
            <label htmlFor="admin-password">Password</label>
            <div className="login__input">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="3" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
              <input
                id="admin-password"
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter password"
                required
                autoFocus
                readOnly={busy}
              />
              <button type="button" onClick={() => setVisible(!visible)}
                aria-label={visible ? "Hide password" : "Show password"}>
                {visible ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="login__error">{error}</p>}
          <button disabled={busy} type="submit" className="button button--primary">
            {busy ? "Signing in..." : "Sign in"}
            {!busy && <span aria-hidden="true">&rarr;</span>}
          </button>
        </form>
        <a href={SITE_URL}><span aria-hidden="true">&larr;</span> Back to website</a>
      </div>
    </main>
  );
}
