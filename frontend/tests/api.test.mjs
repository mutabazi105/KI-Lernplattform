import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApiClient, ApiError } from "../src/services/api.js";
async function fixture(modern) {
  const prefix = modern ? "/api/auth" : "/auth",
    users = new Map(),
    calls = [];
  const server = http.createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const data = raw ? JSON.parse(raw) : null;
    calls.push({ path: req.url, data });
    let status = 200,
      result = {};
    if (req.url === "/openapi.json")
      result = {
        paths: {
          [prefix + "/register"]: { post: {} },
          [prefix + "/login"]: { post: {} },
          ...(modern ? { "/api/ai/feedback": { post: {} } } : {}),
        },
      };
    else if (req.url === prefix + "/register") {
      if (users.has(data.email)) {
        status = 400;
        result = { detail: "Diese E-Mail-Adresse ist bereits registriert." };
      } else {
        users.set(data.email, data);
        result = { message: "Registriert", email: data.email, username: data.username };
      }
    } else if (req.url === prefix + "/login") {
      if (users.get(data.email)?.password !== data.password) {
        status = 401;
        result = { detail: "Invalid password" };
      } else result = { message: "Login erfolgreich", email: data.email };
    } else if (modern && req.url === "/api/ai/feedback")
      result = { ai_feedback: "Die richtige Lösung verwendet main für den Hauptinhalt." };
    else {
      status = 404;
      result = { detail: "Not Found" };
    }
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(result));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    client: createApiClient({ baseURL: "http://127.0.0.1:" + server.address().port }),
    calls,
    close: () =>
      new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      }),
  };
}
for (const modern of [false, true])
  test(
    "Registrierung und echte Passwortprüfung über " + (modern ? "AI-API" : "bestehende API"),
    async () => {
      const fixtureData = await fixture(modern),
        { client, calls } = fixtureData;
      try {
        await client.register({ name: "Alex", email: "alex@example.com", password: "Test12345" });
        assert.equal(calls[1].data.username, "Alex");
        assert(!("name" in calls[1].data));
        await assert.rejects(
          client.login({ email: "alex@example.com", password: "Falsch" }),
          (error) => error instanceof ApiError && error.status === 401,
        );
        const user = await client.login({ email: "alex@example.com", password: "Test12345" });
        assert.equal(user.email, "alex@example.com");
        await assert.rejects(
          client.register({ name: "Alex", email: "alex@example.com", password: "Test12345" }),
          (error) => error.status === 400,
        );
        assert.equal(calls.filter((call) => call.path === "/openapi.json").length, 1);
        if (modern) {
          const text = await client.feedback({
            question: "Hauptinhalt?",
            correctAnswers: ["main"],
            userAnswers: ["span"],
          });
          assert(text.includes("main"));
          assert.deepEqual(calls.at(-1).data, {
            question_text: "Hauptinhalt?",
            correct_answer: "main",
            user_answer: "span",
          });
        } else
          await assert.rejects(
            client.feedback({ question: "Frage", correctAnswers: ["A"], userAnswers: ["B"] }),
            /keinen KI/,
          );
      } finally {
        await fixtureData.close();
      }
    },
  );
test("Netzfehler und ungültige Antworten führen nicht zu einer Ersatzanmeldung", async () => {
  const offline = createApiClient({
    fetcher: async () => {
      throw new TypeError("offline");
    },
  });
  await assert.rejects(
    offline.login({ email: "a@example.com", password: "Falsch" }),
    /nicht erreichbar/,
  );
  const malformed = createApiClient({
    authPrefix: "/auth",
    fetcher: async () => new Response("<html>", { status: 200 }),
  });
  await assert.rejects(malformed.login({ email: "a@example.com", password: "Falsch" }), /JSON/);
});
test("Abbruch verhindert das Absenden der Zugangsdaten", async () => {
  const data = await fixture(true),
    controller = new AbortController();
  controller.abort();
  try {
    await assert.rejects(
      data.client.login({ email: "a@example.com", password: "NichtSenden" }, controller.signal),
      (error) => error.name === "AbortError",
    );
    assert(!data.calls.some((call) => call.path.endsWith("/login")));
  } finally {
    await data.close();
  }
});

test("Ein laufender Client erkennt den Wechsel von /auth auf /api/auth", async () => {
  let prefix = "/auth";
  const calls = [];
  const client = createApiClient({
    fetcher: async (url, options) => {
      calls.push({ url, body: options.body });
      if (url.endsWith("/openapi.json"))
        return Response.json({
          paths: { [prefix + "/register"]: { post: {} }, [prefix + "/login"]: { post: {} } },
        });
      if (url === "/backend" + prefix + "/register")
        return Response.json({ message: "Registriert" });
      if (url === "/backend" + prefix + "/login")
        return Response.json({ message: "Angemeldet", email: "alex@example.com" });
      return Response.json({ detail: "Not Found" }, { status: 404 });
    },
  });
  await client.register({ name: "Alex", email: "alex@example.com", password: "Test12345" });
  prefix = "/api/auth";
  assert.equal(
    (await client.login({ email: "alex@example.com", password: "Test12345" })).email,
    "alex@example.com",
  );
  assert.equal(calls.filter((call) => call.url.endsWith("/openapi.json")).length, 2);
  assert.equal(calls.filter((call) => call.url.endsWith("/register")).length, 1);
  assert(calls.some((call) => call.url === "/backend/api/auth/login"));
});

test("Ein unbekannter Benutzer führt nicht zum erneuten Absenden an denselben Pfad", async () => {
  let attempts = 0;
  const client = createApiClient({
    fetcher: async (url) => {
      if (url.endsWith("/openapi.json"))
        return Response.json({
          paths: { "/api/auth/register": { post: {} }, "/api/auth/login": { post: {} } },
        });
      attempts++;
      return Response.json({ detail: "User not found" }, { status: 404 });
    },
  });
  await assert.rejects(
    client.login({ email: "alex@example.com", password: "Test12345" }),
    /Benutzer nicht gefunden/,
  );
  assert.equal(attempts, 1);
});

test("Fehlende API-Beschreibung erklärt den notwendigen Backend-Start", async () => {
  const client = createApiClient({
    fetcher: async () => Response.json({ detail: "Not Found" }, { status: 404 }),
  });
  await assert.rejects(
    client.register({ name: "Alex", email: "alex@example.com", password: "Test12345" }),
    /8000\/docs/,
  );
});

test("Login übernimmt den echten Namen und die Benutzer-ID des Team-Backends", async () => {
  const client = createApiClient({
    authPrefix: "/api/auth",
    fetcher: async () =>
      Response.json({
        message: "Login erfolgreich.",
        user_id: 42,
        username: "Hadis",
        email: "hadis@example.com",
      }),
  });
  assert.deepEqual(await client.login({ email: "hadis@example.com", password: "Test12345" }), {
    id: 42,
    name: "Hadis",
    email: "hadis@example.com",
  });
});

test("KI-Anfragen und Quiz-Abgabe erhalten mehr Zeit als normale Leseanfragen", async () => {
  const original = globalThis.setTimeout;
  const timeouts = [];
  globalThis.setTimeout = (callback, delay) => {
    timeouts.push(delay);
    return original(callback, delay);
  };
  try {
    const client = createApiClient({
      authPrefix: "/api/auth",
      fetcher: async () => Response.json({ ai_feedback: "Eine Erklärung vom KI-Dienst." }),
    });
    await client.learning("/api/questions/");
    await client.learning("/api/quiz/submit", { answers: [] });
    await client.feedback({
      question: "Frage",
      correctAnswers: ["A"],
      userAnswers: ["B"],
      isCorrect: false,
    });
    assert.deepEqual(timeouts, [15000, 195000, 195000]);
  } finally {
    globalThis.setTimeout = original;
  }
});
