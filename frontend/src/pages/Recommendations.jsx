import React from 'react';

// Anzeige personalisierter Lernempfehlungen
export default function Recommendations({ questions, done, onStart }) {
    const index = questions.findIndex((_, i) => !done.includes(i));

    return (
        <>
            <p>
                {index === -1
                    ? 'Alle Demo-Fragen gemeistert.'
                    : 'Übe als Nächstes ' + questions[index].topic + '.'}
            </p>

            <button
                className="primary"
                disabled={index === -1}
                onClick={() => onStart(index)}
            >
                Empfehlung starten
            </button>
        </>
    );
}
