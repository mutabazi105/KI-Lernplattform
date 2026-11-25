import React, { useState, useRef, useEffect } from 'react';

// Vollbild-Animation beim Betreten der Lernplattform

export default function EvolutionIntro({ onComplete }) {
    const [fading, setFading] = useState(false);
    const finished = useRef(false);
    const timer = useRef(null);

    function finish() {
        if (finished.current) return;

        finished.current = true;
        setFading(true);

        timer.current = setTimeout(() => {
            onComplete();
        }, 600);
    }

    useEffect(() => {
        return () => clearTimeout(timer.current);
    }, []);

    return (
        <div className={`evolution-intro ${fading ? 'fade-out' : ''}`}>

            <video
                className="evolution-video"
                src={`${import.meta.env.BASE_URL}videos/robot-evolution.mp4`}
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={finish}
                onError={finish}
            />

            <button
                className="evolution-skip"
                onClick={finish}
                aria-label="Intro überspringen"
            >
                Überspringen →
            </button>

        </div>
    );
}
