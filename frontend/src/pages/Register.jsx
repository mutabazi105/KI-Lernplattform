import React from 'react';

// Benutzeroberfläche für die Registrierung
// Die Backend-Anbindung erfolgt später über die API.

export default function Register({ onRegister, onLogin }) {

    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const name = formData.get('name').trim();
        const email = formData.get('email').trim();
        const password = formData.get('password');
        const confirm = formData.get('confirm');

        // Überprüfung der Passwortbestätigung
        if (password !== confirm) {
            event.currentTarget.elements.confirm.setCustomValidity(
                'Die Passwörter stimmen nicht überein.'
            );

            event.currentTarget.reportValidity();
            return;
        }

        onRegister({ name, email, password });
    };

    return (
        <form onSubmit={handleSubmit}>

            <p>
                UI-Demo – Die Backend-Anbindung erfolgt später.
            </p>

            <label>
                Name
                <input
                    name="name"
                    required
                    autoComplete="name"
                />
            </label>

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
                    autoComplete="new-password"
                />
            </label>

            <label>
                Passwort bestätigen
                <input
                    name="confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                    onInput={(event) =>
                        event.target.setCustomValidity('')
                    }
                />
            </label>

            <button type="submit" className="primary">
                Registrieren
            </button>

            <button
                type="button"
                className="textbutton"
                onClick={onLogin}
            >
                Bereits registriert? Anmelden
            </button>

        </form>
    );
}