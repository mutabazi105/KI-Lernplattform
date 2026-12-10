import React from "react";

export default function AuthForm({ register = false, onSubmit, onSwitch, busy }) {
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (register && data.password !== data.confirm) {
      form.elements.confirm.setCustomValidity("Die Passwörter stimmen nicht überein.");
      form.reportValidity();
      return;
    }
    onSubmit(
      register
        ? { name: data.name.trim(), email: data.email.trim(), password: data.password }
        : { email: data.email, password: data.password },
    );
  }

  return (
    <form onSubmit={submit} aria-busy={busy}>
      <fieldset disabled={busy} className="auth-fields">
        <p>
          Deine Eingaben werden vom Backend geprüft. Dein Passwort wird nicht im Browser
          gespeichert. Für die Projektversion verwende bitte Testdaten.
        </p>
        {register && (
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
        )}
        <label>
          E-Mail
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Passwort
          <input
            name="password"
            type="password"
            minLength={6}
            required
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        {register && (
          <label>
            Passwort bestätigen
            <input
              name="confirm"
              type="password"
              required
              autoComplete="new-password"
              onInput={(event) => event.target.setCustomValidity("")}
            />
          </label>
        )}
        <button type="submit" className="primary">
          {register ? "Registrieren" : "Anmelden"}
        </button>
        <button type="button" className="textbutton" onClick={onSwitch}>
          {register ? "Bereits registriert? Anmelden" : "Konto erstellen"}
        </button>
      </fieldset>
      {busy && <p role="status">Die Anfrage wird an das Backend gesendet …</p>}
    </form>
  );
}
