import React from 'react';
export default function Login({ onLogin, onRegister, onForgotPassword, busy }) {

    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const email = formData.get('email');
        const password = formData.get('password');

        onLogin({ email, password });
    };

    return (
        <form onSubmit={handleSubmit} aria-busy={busy}><fieldset disabled={busy} className="auth-fields">

            <p>
                Deine Eingaben werden vom Backend geprüft. Dein Passwort wird nicht im Browser gespeichert. Für die Projektversion verwende bitte Testdaten.
            </p>

            <label>
                E-Mail
                <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                />
            </label>

            <label>
                Passwort
                <input
                    name="password"
                    type="password"
                    minLength={6}
                    required
                    autoComplete="current-password"
                />
            </label>

            <button type="button" className="textbutton" onClick={onForgotPassword}>Passwort vergessen?</button>

            <button type="submit" className="primary">
                Anmelden
            </button>

            <button
                type="button"
                className="textbutton"
                onClick={onRegister}
            >
                Konto erstellen
            </button>

        </fieldset>{busy&&<p role="status">Die Anfrage wird an das Backend gesendet …</p>}</form>
    );
}
