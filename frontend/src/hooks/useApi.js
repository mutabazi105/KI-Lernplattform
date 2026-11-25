import { useState, useRef } from 'react';

// Zentraler Hook fuer asynchrone API-Anfragen

export default function useApi() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const pending = useRef(false);

    async function execute(request) {
        if (pending.current) {
            return { success: false, skipped: true };
        }

        pending.current = true;
        setLoading(true);
        setError(null);

        try {
            const data = await request();

            return { success: true, data };
        } catch (err) {
            const message =
                err instanceof TypeError
                    ? 'Keine Verbindung zum Server. Bitte versuche es erneut.'
                    : err?.message || 'Ein unerwarteter Fehler ist aufgetreten.';

            setError(message);

            return { success: false, error: message };
        } finally {
            pending.current = false;
            setLoading(false);
        }
    }

    return {
        loading,
        error,
        execute,
        clearError: () => setError(null)
    };
}
