import React from 'react';

// Anzeige der bisherigen Lernergebnisse
export default function History({ history, questions }) {
    return (
        <>
            {history.length ? (
                history.slice().reverse().map((entry, i) => (
                    <p className="history" key={i}>
                        {questions[entry.index]?.topic} ·
                        {entry.ok ? ' Richtig' : ' Falsch'} ·
                        {new Date(entry.date).toLocaleDateString('de-DE')}
                    </p>
                ))
            ) : (
                <p>Noch keine Lernergebnisse.</p>
            )}
        </>
    );
}
