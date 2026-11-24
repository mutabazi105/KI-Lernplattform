import React from 'react';

// Auswahl eines Lernbereichs
export default function Categories({ questions, onSelect }) {
    const categories = ['Alle', ...new Set(questions.map(q => q.topic))];

    return (
        <div className="options">
            {categories.map(topic => (
                <button key={topic} onClick={() => onSelect(topic)}>
                    {topic} →
                </button>
            ))}
        </div>
    );
}
