import React from 'react';

// Anzeige des Lernfeedbacks
export default function Feedback({ feedback, questions, onQuiz }) {
    return (
        <>
            {feedback ? (
                <div className="result">
                    <b>{feedback.ok ? 'Richtig' : 'Verbesserung möglich'}</b>
                    <p>{questions[feedback.index].why}</p>
                    <small>Beispieltext · LLM noch nicht angebunden.</small>
                </div>
            ) : (
                <p>Beantworte zuerst eine Frage.</p>
            )}
            <button className="primary" onClick={onQuiz}>
                Zum Quiz
            </button>
        </>
    );
}
