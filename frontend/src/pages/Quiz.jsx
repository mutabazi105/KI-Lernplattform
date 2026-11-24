import React from 'react';

// Benutzeroberfläche für das Quiz.
// Die Fragen werden später über die Backend-API geladen.

export default function Quiz({
    question,
    index,
    total,
    selected,
    graded,
    onSelect,
    onGrade,
    onNext,
    onClose,
    feedback
}) {
    return (
        <>
            <span className="eyebrow">
                {question.topic} · Frage {index + 1}/{total}
                {' · Mehrfachauswahl möglich'}
            </span>

            <h3>{question.q}</h3>

            <div className="options">
                {question.a.map((answer, i) => (
                    <label
                        key={i}
                        className={
                            'option ' +
                            (graded && question.correct.includes(i)
                                ? 'correct'
                                : '')
                        }
                    >
                        <input
                            type="checkbox"
                            checked={selected.includes(i)}
                            disabled={graded}
                            onChange={() => onSelect(i)}
                        />

                        {answer}
                    </label>
                ))}
            </div>

            {graded ? (
                <>
                    <div className={
                        'result ' + (feedback?.ok ? 'good' : 'bad')
                    }>
                        <b>
                            {feedback?.ok
                                ? 'Richtig!'
                                : 'Noch nicht richtig.'}
                        </b>

                        <p>{question.why}</p>

                        <small>
                            Festes Beispiel-Feedback (kein LLM).
                        </small>
                    </div>

                    <button
                        className="primary"
                        onClick={onNext}
                    >
                        Nächste Frage →
                    </button>
                </>
            ) : (
                <button
                    className="primary"
                    disabled={!selected.length}
                    onClick={onGrade}
                >
                    Antwort überprüfen
                </button>
            )}

            <button
                className="textbutton"
                onClick={onClose}
            >
                Quiz unterbrechen
            </button>
        </>
    );
}