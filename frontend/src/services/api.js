// Zentrale Konfiguration der Backend-API

const API_BASE_URL = (import.meta.env.VITE_API_URL || '')
    .replace(/\/+$/, '');

// Zentrale Funktion fuer HTTP-Anfragen

export async function apiRequest(endpoint, options = {}) {
    if (!API_BASE_URL) {
        throw new Error('Die Backend-API wurde noch nicht konfiguriert.');
    }

    const response = await fetch(
        `${API_BASE_URL}/${endpoint.replace(/^\/+/, '')}`,
        {
            ...options,
            headers: {
                'Accept': 'application/json',
                ...(options.body ? {
                    'Content-Type': 'application/json'
                } : {}),
                ...options.headers
            }
        }
    );

    const contentType = response.headers.get('content-type') || '';

    const data = response.status === 204
        ? null
        : contentType.includes('application/json')
            ? await response.json()
            : await response.text();

    if (!response.ok) {
        throw new Error(
            data?.detail && typeof data.detail === 'string'
                ? data.detail
                : `API-Fehler: ${response.status}`
        );
    }

    return data;
}
