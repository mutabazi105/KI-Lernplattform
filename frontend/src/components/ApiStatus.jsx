import React from 'react';

// Einheitliche Anzeige des Anfragezustands

export default function ApiStatus({ loading, error }) {
    return (
        <>
            {loading && (
                <div className="api-loading" role="status">
                    <span className="api-spinner" aria-hidden="true" />
                    Bitte warten ...
                </div>
            )}

            {error && (
                <div className="api-error" role="alert">
                    {error}
                </div>
            )}
        </>
    );
}
