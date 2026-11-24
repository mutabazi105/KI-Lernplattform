import React from 'react';

// Benutzeroberfläche für die Anmeldung
// Die Backend-Anbindung erfolgt später über die API.

export default function Login({ onLogin, onRegister }) {

    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const email = formData.get('email');
        const password = formData.get('password');

        onLogin({ email, password });
    };

    return (
        <form onSubmit={handleSubmit}>

            <p>
                UI-Demo – Die Backend-Anbindung erfolgt später.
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

        </form>
    );
}