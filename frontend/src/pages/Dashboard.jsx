import React from 'react';
export default function Dashboard({
    name, progress, completed, total, level, onQuiz, onHistory
}) {
    return (
        <>
            <p>{name ? 'Hallo, ' + name + '!' : 'Dein Lernbegleiter entwickelt sich mit dir.'}</p>

            <div className="metrics">
                <div>
                    <strong>{progress}%</strong> Lernfortschritt
                </div>
                <div>
                    <strong>{completed}/{total}</strong> Gemeisterte Fragen
                </div>
            </div>

            <div className="bar">
                <i style={{ width: progress + '%' }} />
            </div>

            <p>Evolution: <b>{level}</b></p>
            <p>Zehn Demo-Aufgaben: Jede erstmals richtige Antwort bringt 10 % Fortschritt.</p>

            <button className="primary" onClick={onQuiz}>
                Lernen fortsetzen →
            </button>

            <button className="textbutton" onClick={onHistory}>
                Lernverlauf
            </button>
        </>
    );
}
