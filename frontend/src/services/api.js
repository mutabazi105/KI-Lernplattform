// Zentrale Konfiguration der Backend-API

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
    .trim()
    .replace(/\/+$/, '');

const REQUEST_TIMEOUT = 30000;

// Zentrale Verarbeitung von HTTP-Anfragen

export async function apiRequest(endpoint, options = {}) {
    if (!API_BASE_URL) {
        throw new Error('Die Backend-API wurde noch nicht konfiguriert.');
    }

    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT
    );

    try {
        const response = await fetch(
            `${API_BASE_URL}/${endpoint.replace(/^\/+/, '')}`,
            {
                ...options,
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json',
                    ...(options.body ? {
                        'Content-Type': 'application/json'
                    } : {}),
                    ...options.headers
                }
            }
        );

        const contentType =
            response.headers.get('content-type') || '';

        const data = response.status === 204
            ? null
            : contentType.includes('application/json')
                ? await response.json()
                : await response.text();

        if (!response.ok) {
            const messages = {
                400: 'Ungültige Anfrage.',
                401: 'Bitte melde dich an.',
                403: 'Du hast keine Zugriffsberechtigung.',
                404: 'Die angeforderten Daten wurden nicht gefunden.',
                409: 'Die Daten stehen im Konflikt.',
                422: 'Bitte überprüfe deine Eingaben.',
                429: 'Zu viele Anfragen. Bitte versuche es später erneut.',
                500: 'Ein Serverfehler ist aufgetreten.',
                503: 'Der Server ist momentan nicht verfügbar.'
            };

            throw new Error(
                messages[response.status] ||
                `API-Fehler: ${response.status}`
            );
        }

        return data;

    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error(
                'Die Anfrage dauert zu lange. Bitte versuche es erneut.'
            );
        }

        if (error instanceof TypeError) {
            throw new Error(
                'Keine Verbindung zum Server möglich.'
            );
        }

        throw error;

    } finally {
        clearTimeout(timeout);
    }
}
