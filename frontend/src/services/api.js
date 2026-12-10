const environment = import.meta.env ?? {};
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function responseError(status, path, data) {
  const messages = {
    400: "Die Anfrage konnte nicht verarbeitet werden.",
    401: "E-Mail oder Passwort ist nicht korrekt.",
    403: "Der Zugriff wurde vom Backend abgelehnt.",
    404: "Dieser API-Endpunkt ist im laufenden Backend nicht verfügbar.",
    422: "Bitte prüfe die Eingaben. Das Backend hat sie nicht akzeptiert.",
    429: "Zu viele Anfragen. Bitte versuche es später erneut.",
  };
  const known = {
    "Email already registered": "Diese E-Mail-Adresse ist bereits registriert.",
    "User not found": "Benutzer nicht gefunden.",
    "Invalid password": "Das Passwort ist falsch.",
  };
  const detail = typeof data.detail === "string" ? data.detail : "";
  if (status === 404 && path === "/openapi.json")
    return "Die API-Beschreibung ist nicht erreichbar. Bitte das Backend starten, http://127.0.0.1:8000/docs prüfen und den Frontend-Server nach Konfigurationsänderungen neu starten.";
  if (known[detail]) return known[detail];
  if (status === 404 && (!detail || detail === "Not Found"))
    return (
      "Der API-Pfad " +
      path +
      " fehlt. Bitte die laufende Backend-Version und die API-Konfiguration prüfen."
    );
  if (detail && status < 500) return detail;
  return messages[status] || "Der Backend-Dienst ist momentan nicht verfügbar.";
}

export function createApiClient({
  baseURL = "/backend",
  fetcher = globalThis.fetch,
  authPrefix = "",
  feedbackPath = "",
} = {}) {
  let routesPromise = null,
    token = null;
  async function request(path, { body, signal, timeout = 15000 } = {}) {
    const controller = new AbortController(),
      abort = () => controller.abort();
    if (signal?.aborted) throw new DOMException("Abgebrochen", "AbortError");
    signal?.addEventListener("abort", abort, { once: true });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeout);
    try {
      const hasBody = body !== undefined;
      const headers = { Accept: "application/json" };
      if (hasBody) headers["Content-Type"] = "application/json";
      if (token) headers.Authorization = "Bearer " + token;
      const response = await fetcher(baseURL.replace(/\/$/, "") + path, {
        method: hasBody ? "POST" : "GET",
        credentials: "include",
        signal: controller.signal,
        headers,
        body: hasBody ? JSON.stringify(body) : undefined,
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new ApiError(
          "Die API liefert keine JSON-Antwort. Bitte den Frontend-Server im Ordner KI-Lernplattform/frontend neu starten und die Backend-Adresse prüfen.",
          response.status,
        );
      }
      if (!response.ok)
        throw new ApiError(responseError(response.status, path, data), response.status);
      return data;
    } catch (error) {
      if (signal?.aborted) throw new DOMException("Abgebrochen", "AbortError");
      if (timedOut) throw new ApiError("Die Anfrage dauert zu lange. Bitte versuche es erneut.");
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        "Das Backend ist nicht erreichbar. Bitte starten und http://127.0.0.1:8000/docs prüfen.",
      );
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
    }
  }
  function routes() {
    if (authPrefix)
      return Promise.resolve({
        auth: authPrefix.replace(/\/$/, ""),
        feedback: feedbackPath || "/api/ai/feedback",
      });
    if (!routesPromise)
      routesPromise = request("/openapi.json")
        .then((schema) => {
          const paths = schema.paths ?? {};
          const auth = ["/api/auth", "/auth"].find(
            (prefix) => paths[prefix + "/login"]?.post && paths[prefix + "/register"]?.post,
          );
          if (!auth)
            throw new ApiError("Das Backend stellt keine unterstützten Anmelde-Endpunkte bereit.");
          return {
            auth,
            feedback:
              feedbackPath ||
              ["/api/ai/feedback", "/ai/feedback"].find((path) => paths[path]?.post) ||
              null,
          };
        })
        .catch((error) => {
          routesPromise = null;
          throw error;
        });
    return routesPromise;
  }
  async function authenticate(action, body, signal) {
    const route = await routes();
    try {
      return await request(route.auth + "/" + action, { body, signal });
    } catch (error) {
      if (error.status !== 404 || authPrefix || signal?.aborted) throw error;
      // Nach einem Backend-Wechsel nur einen nachweislich geänderten Pfad erneut aufrufen.
      routesPromise = null;
      let current;
      try {
        current = await routes();
      } catch {
        throw error;
      }
      if (current.auth === route.auth) throw error;
      return request(current.auth + "/" + action, { body, signal });
    }
  }
  return {
    learning(path, body, signal) {
      if (!/^\/api\/(categories\/|questions\/|quiz\/submit|quiz\/history\/\d+)$/.test(path))
        throw new ApiError("Ungültiger Lern-API-Pfad.");
      return request(path, {
        body,
        signal,
        timeout: path === "/api/quiz/submit" ? 195000 : 15000,
      });
    },
    async register({ name, email, password }, signal) {
      return authenticate(
        "register",
        { username: name.trim(), email: email.trim(), password },
        signal,
      );
    },
    async login({ email, password }, signal) {
      token = null;
      email = email.trim();
      const data = await authenticate("login", { email, password }, signal);
      if (!data || (!data.message && !data.email && !data.access_token))
        throw new ApiError("Die Anmeldebestätigung des Backends ist unvollständig.");
      if (data.email && data.email.toLowerCase() !== email.toLowerCase())
        throw new ApiError("Die Anmeldebestätigung passt nicht zur eingegebenen E-Mail.");
      token = typeof data.access_token === "string" ? data.access_token : null;
      const user = {
        name: data.username || email.split("@")[0],
        email: data.email || email.toLowerCase(),
      };
      const id = data.user_id ?? data.id;
      if (Number.isInteger(id)) user.id = id;
      return user;
    },
    async feedback({ question, correctAnswers, userAnswers, isCorrect }, signal) {
      if (!Array.isArray(correctAnswers) || !correctAnswers.length)
        throw new ApiError(
          "Die geprüfte Lösung fehlt. Eine KI-Erklärung kann noch nicht angefordert werden.",
        );
      const route = await routes();
      if (!route.feedback)
        throw new ApiError("Dieses Backend bietet noch keinen KI-Feedback-Endpunkt an.");
      const context =
        typeof isCorrect === "boolean"
          ? "Backend-Bewertung: Die Antwort ist " +
            (isCorrect
              ? "richtig. Bestätige und erkläre, warum sie richtig ist."
              : "falsch. Erkläre den Fehler und den richtigen Lösungsweg.") +
            "\n\n"
          : "";
      const data = await request(route.feedback, {
        body: {
          question_text: context + question,
          correct_answer: correctAnswers.join("\n"),
          user_answer: userAnswers.join("\n"),
          ...(typeof isCorrect === "boolean" ? { is_correct: isCorrect } : {}),
        },
        signal,
        timeout: 195000,
      });
      if (typeof data.ai_feedback !== "string" || !data.ai_feedback.trim())
        throw new ApiError("Der Feedback-Dienst hat keine Erklärung zurückgegeben.");
      if (
        [
          "Bitte überprüfe die richtige Antwort in deinen Lernmaterialien.",
          "Kein Feedback generiert.",
        ].includes(data.ai_feedback.trim())
      )
        throw new ApiError(
          "Der KI-Dienst konnte keine Erklärung erzeugen. Bitte versuche es später erneut.",
        );
      return data.ai_feedback;
    },
    clearSession() {
      token = null;
    },
  };
}
export const api = createApiClient({
  baseURL: environment.VITE_API_BASE || "/backend",
  authPrefix: environment.VITE_AUTH_PREFIX || "",
  feedbackPath: environment.VITE_AI_PATH || "",
});
