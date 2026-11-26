import React, { useState, useRef, useEffect } from 'react';

export default function EvolutionIntro({ onComplete, ready = true }) {
    const [requested, setRequested] = useState(false);
    const [fading, setFading] = useState(false);
    const finished = useRef(false);
    const timer = useRef(null);

    const finish = () => setRequested(true);
    useEffect(() => {
        if (!requested || !ready || finished.current) return;
        finished.current = true;
        setFading(true);
        timer.current = setTimeout(onComplete, 600);
    }, [requested, ready, onComplete]);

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
