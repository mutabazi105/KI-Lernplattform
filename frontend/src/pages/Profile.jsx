import React from 'react';

// Verwaltung des Benutzerprofils
export default function Profile({
    name, paused, onNameChange, onSave,
    onToggleAnimation, onReset, onHome
}) {
    return (
        <>
            <label>
                Anzeigename
                <input
                    value={name}
                    onChange={e => onNameChange(e.target.value)}
                />
            </label>

            <button className="primary" onClick={onSave}>
                Speichern
            </button>

            <button className="textbutton" onClick={onToggleAnimation}>
                {paused ? 'Animation einschalten' : 'Animation ausschalten'}
            </button>

            <button className="textbutton" onClick={onReset}>
                Demo-Fortschritt zurücksetzen
            </button>

            <button className="textbutton" onClick={onHome}>
                Zur Startseite
            </button>
        </>
    );
}
