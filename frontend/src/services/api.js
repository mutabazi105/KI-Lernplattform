
const environment = import.meta.env ?? {};

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function createApiClient({
  baseURL = '/backend',
  fetcher = globalThis.fetch,
  authPrefix = '',
  feedbackPath = ''
} = {}) {
  let routesPromise = null;
  let token = null;

  // Zentrale Funktion für alle HTTP-Anfragen an das Backend.
  async function request(path, { body, signal, timeout = 15000 } = {}) {
    const controller = new AbortController();
    const abort = () => controller.abort();

    if (signal?.aborted) {
      throw new DOMException('Abgebrochen', 'AbortError');
    }

    signal?.addEventListener('abort', abort, { once: true });

    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeout);

    try {
      const response = await fetcher(
        baseURL.replace(/\/$/, '') + path,
        {
          method: body === undefined ? 'GET' : 'POST',
          credentials: 'include',
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            ...(body === undefined
              ? {}
              : { 'Content-Type': 'application/json' }),
            ...(token
              ? { Authorization: 'Bearer ' + token }
              : {})
          },
          ...(body === undefined
            ? {}
            : { body: JSON.stringify(body) })
        }
      );

      const text = await response.text();
      let data;

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new ApiError(
          'Die API liefert keine JSON-Antwort. Bitte den Frontend-Server im Ordner KI-Lernplattform/frontend neu starten und die Backend-Adresse prüfen.',
          response.status
        );
      }

      if (!response.ok) {
        const messages = {
          400: 'Die Anfrage konnte nicht verarbeitet werden.',
          401: 'E-Mail oder Passwort ist nicht korrekt.',
          403: 'Der Zugriff wurde vom Backend abgelehnt.',
          404: 'Dieser API-Endpunkt ist im laufenden Backend nicht verfügbar.',
          422: 'Bitte prüfe die Eingaben. Das Backend hat sie nicht akzeptiert.',
          429: 'Zu viele Anfragen. Bitte versuche es später erneut.'
        };

        const known = {
          'Email already registered': 'Diese E-Mail-Adresse ist bereits registriert.',
          'User not found': 'Benutzer nicht gefunden.',
          'Invalid password': 'Das Passwort ist falsch.'
        };

        const detail =
          typeof data.detail === 'string' ? data.detail : '';

        if (response.status === 404 && path === '/openapi.json') {
          throw new ApiError(
            'Die API-Beschreibung ist nicht erreichbar. Bitte das Backend starten, http://127.0.0.1:8000/docs prüfen und den Frontend-Server nach Konfigurationsänderungen neu starten.',
            404
          );
        }

        const missingRoute =
          response.status === 404 &&
          (!detail || detail === 'Not Found');

        throw new ApiError(
          known[detail] ||
          (missingRoute
            ? 'Der API-Pfad ' + path + ' fehlt. Bitte die laufende Backend-Version und die API-Konfiguration prüfen.'
            : detail && response.status < 500
              ? detail
              : messages[response.status]) ||
          'Der Backend-Dienst ist momentan nicht verfügbar.',
          response.status
        );
      }

      return data;

    } catch (error) {
      if (signal?.aborted) {
        throw new DOMException('Abgebrochen', 'AbortError');
      }

      if (timedOut) {
        throw new ApiError(
          'Die Anfrage dauert zu lange. Bitte versuche es erneut.'
        );
      }

      if (error instanceof ApiError) {
        throw error;
      }

      throw new ApiError(
        'Das Backend ist nicht erreichbar. Bitte starten und http://127.0.0.1:8000/docs prüfen.'
      );

    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }

  // Verfügbare API-Endpunkte automatisch erkennen.
  function routes() {
    if (authPrefix) {
      return Promise.resolve({
        auth: authPrefix.replace(/\/$/, ''),
        feedback: feedbackPath || '/api/ai/feedback'
      });
    }

    if (!routesPromise) {
      routesPromise = request('/openapi.json')
        .then(schema => {
          const paths = schema.paths ?? {};

          const auth = ['/api/auth', '/auth'].find(
            prefix =>
              paths[prefix + '/login']?.post &&
              paths[prefix + '/register']?.post
          );

          if (!auth) {
            throw new ApiError(
              'Das Backend stellt keine unterstützten Anmelde-Endpunkte bereit.'
            );
          }

          return {
            auth,
            feedback:
              feedbackPath ||
              (['/api/ai/feedback', '/ai/feedback'].find(
                path => paths[path]?.post
              ) || null)
          };
        })
        .catch(error => {
          routesPromise = null;
          throw error;
        });
    }

    return routesPromise;
  }

  // Benutzer registrieren oder anmelden.
  async function authenticate(action, body, signal) {
    const route = await routes();

    try {
      return await request(route.auth + '/' + action, {
        body,
        signal
      });

    } catch (error) {
      if (error.status !== 404 || authPrefix || signal?.aborted) {
        throw error;
      }

      // Nach einem Backend-Wechsel einen geänderten Pfad erneut prüfen.
      routesPromise = null;

      let current;

      try {
        current = await routes();
      } catch {
        throw error;
      }

      if (current.auth === route.auth) {
        throw error;
      }

      return request(current.auth + '/' + action, {
        body,
        signal
      });
    }
  }

  return {
    // Einen neuen Benutzer registrieren.
    async register({ name, email, password }, signal) {
      return authenticate(
        'register',
        {
          username: name.trim(),
          email: email.trim(),
          password
        },
        signal
      );
    },

    // Einen bestehenden Benutzer anmelden.
    async login({ email, password }, signal) {
      token = null;

      const data = await authenticate(
        'login',
        {
          email: email.trim(),
          password
        },
        signal
      );

      if (
        !data ||
        (!data.message && !data.email && !data.access_token)
      ) {
        throw new ApiError(
          'Die Anmeldebestätigung des Backends ist unvollständig.'
        );
      }

      if (
        data.email &&
        data.email.toLowerCase() !== email.trim().toLowerCase()
      ) {
        throw new ApiError(
          'Die Anmeldebestätigung passt nicht zur eingegebenen E-Mail.'
        );
      }

      token =
        typeof data.access_token === 'string'
          ? data.access_token
          : null;

      return {
        id: data.user_id,
        name: data.username || email.trim().split('@')[0],
        email: data.email || email.trim().toLowerCase()
      };
    },

    // Alle verfügbaren Kategorien aus der MySQL-Datenbank abrufen.
    async getCategories(signal) {
      return request('/api/categories/', { signal });
    },


    // Fragen und Antwortmöglichkeiten anhand des Kategorie-Schlüssels abrufen.
    async getQuestions(categoryKey, signal) {
      return request(
        `/api/questions/?category_key=${encodeURIComponent(categoryKey)}`,
        { signal }
      );
    },


    // Antworten vom Backend überprüfen und Ergebnisse speichern.
    async submitQuiz(data, signal) {
      return request('/api/quiz/submit', {
        body: data,
        signal
      });
    },

    // KI-Erklärungen nur auf ausdrückliche Anfrage abrufen.
    async feedback({ question, correctAnswers, userAnswers }, signal) {
      const route = await routes();

      if (!route.feedback) {
        throw new ApiError(
          'Dieses Backend bietet noch keinen KI-Feedback-Endpunkt an.'
        );
      }

      const data = await request(route.feedback, {
        body: {
          question_text: question,
          correct_answer: correctAnswers.join('\n'),
          user_answer: userAnswers.join('\n')
        },
        signal,
        timeout: 75000
      });

      if (
        typeof data.ai_feedback !== 'string' ||
        !data.ai_feedback.trim()
      ) {
        throw new ApiError(
          'Der Feedback-Dienst hat keine Erklärung zurückgegeben.'
        );
      }

      return data.ai_feedback;
    },

    // Abrechnungsanfragen an das Backend senden.
    billing(path, body, signal) {
      if (
        typeof path !== 'string' ||
        !path.startsWith('/') ||
        path.startsWith('//')
      ) {
        throw new ApiError(
          'Ungültiger API-Pfad für die Abrechnung.'
        );
      }

      return request(path, { body, signal });
    },

    // Die lokale Sitzung zurücksetzen.
    clearSession() {
      token = null;
    }
  };
}

// API-Client mit den Einstellungen aus der Umgebungsdatei erstellen.
export const api = createApiClient({
  baseURL: environment.VITE_API_BASE || '/backend',
  authPrefix: environment.VITE_AUTH_PREFIX || '',
  feedbackPath: environment.VITE_AI_PATH || ''
});
