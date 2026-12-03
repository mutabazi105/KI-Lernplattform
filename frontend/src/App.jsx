
import React, {
  Suspense,
  useEffect,
  useState,
  useCallback,
  useRef
} from 'react';

import './style.css';
import './portal.css';
import './subscription.css';
import './topics.css';

import { courses } from './data/courses';
import { questions } from './data/questions';
import { learningAreas } from './data/learningAreas';
import { loadProgress, saveProgress } from './data/portalStore';
import { pagePaths, pageForPath, publicPages } from './data/pageRoutes';
import { hasLearningAccess, subscriptionLabel } from './data/subscription';

import { api } from './services/api';
import { billing, liveBilling } from './services/billing';

import Robot from './components/Robot';
import Brand from './components/Brand';
import EvolutionIntro from './components/EvolutionIntro';
import Dialog from './components/Dialog';
import Reviews from './components/Reviews';

import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import InformationPage from './pages/InformationPage';
import Subscription from './pages/Subscription';

import LearningArea from './pages/LearningArea';

const LearningWorld = React.lazy(
  () => import('./components/LearningWorld')
);

const titles = {
  login: 'Anmelden',
  register: 'Registrieren',
  about: 'Über Lernwerk',
  privacy: 'Datenschutz',
  imprint: 'Impressum',
  topic: 'Thema entdecken'
};

const validProgress = value => ({
  done: Array.isArray(value.done)
    ? value.done.filter(
        index => Number.isInteger(index) && questions[index]
      )
    : [],

  history: Array.isArray(value.history)
    ? value.history.filter(
        item =>
          item &&
          questions[item.index] &&
          typeof item.ok === 'boolean'
      )
    : []
});

export default function App() {
  // Benutzer und Lernfortschritt
  const [user, setUser] = useState(null);

  const [progress, setProgress] = useState(
    () => validProgress({})
  );

  // Navigation und Lernbereich
  const [view, setView] = useState(
    () => pageForPath(window.location.pathname)
  );

  const [page, setPage] = useState(null);

  const [topic, setTopic] = useState(courses[0].id);
  const [step, setStep] = useState(0);

  const [selected, setSelected] = useState([]);
  const [graded, setGraded] = useState(false);

  // Startseite und Animationen
  const [entered, setEntered] = useState(
    () => window.location.pathname !== '/'
  );

  const [evolution, setEvolution] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [celebration, setCelebration] = useState(0);

  // Fehlermeldungen und Anmeldung
  const [error, setError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [busy, setBusy] = useState(false);

  const authRequest = useRef(null);


  // Kategorien und Fragen aus der Datenbank
  const [dbCategories, setDbCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState('');

  const [dbQuestions, setDbQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState('');


  const [attemptId, setAttemptId] = useState(null);
  const [questionResult, setQuestionResult] = useState(null);

  // Mitgliedschaft
  const [subscription, setSubscription] = useState({
    status: 'guest'
  });

  const [now, setNow] = useState(Date.now);

  // Aktueller Kurs
  const course =
    courses.find(item => item.id === topic) || courses[0];


  // Ausgewählte Kategorie aus der Datenbank finden.
  const activeCategory = dbCategories.find(
    category => category.category_key === topic
  );



  // Fragen aller Kategorien aus MySQL aufbereiten.
  const pool = dbQuestions.map(q => ({
    ...q,
    index: q.question_id,
    q: q.question_text,
    a: q.answer_options.map(answer => answer.answer_text),
    answerIds: q.answer_options.map(answer => answer.answer_id),
    level:
      q.difficulty === 'easy'
        ? 1
        : q.difficulty === 'medium'
          ? 2
          : 3
  }));


  const question = pool[step] || pool[0];


  // Alle Kategorien aus der Datenbank laden.
  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setCategoriesLoading(true);
      setCategoriesError('');

      try {
        const data = await api.getCategories(controller.signal);
        setDbCategories(data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setCategoriesError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    return () => controller.abort();
  }, []);


  // Fragen der ausgewählten Kategorie aus MySQL laden.
  useEffect(() => {
    if (!user || !activeCategory) {
      setDbQuestions([]);
      return;
    }

    const controller = new AbortController();

    async function loadQuestions() {
      setQuestionsLoading(true);
      setQuestionsError('');
      setDbQuestions([]);

      try {
        const data = await api.getQuestions(
          activeCategory.category_key,
          controller.signal
        );

        setDbQuestions(data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setQuestionsError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setQuestionsLoading(false);
        }
      }
    }

    loadQuestions();

    return () => controller.abort();
  }, [activeCategory, user]);


  // Authentifizierungsanfrage beim Verlassen abbrechen
  useEffect(() => {
    return () => authRequest.current?.abort();
  }, []);

  // Anmeldung abbrechen
  const cancelAuth = () => {
    authRequest.current?.abort();
    authRequest.current = null;
    setBusy(false);
  };

  // Navigation
  const navigate = useCallback((next, anchor) => {
    const path =
      (pagePaths[next] || '/') +
      (anchor ? '#thema-' + anchor : '');

    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }

    setPage(null);
    setView(next);
    setEntered(true);
    setEvolution(false);
  }, []);

  // Browser-Zurück-Button
  useEffect(() => {
    const back = () => {
      authRequest.current?.abort();
      authRequest.current = null;

      setBusy(false);
      setPage(null);
      setView(pageForPath(window.location.pathname));
      setEntered(true);
      setEvolution(false);
    };

    window.addEventListener('popstate', back);

    return () => {
      window.removeEventListener('popstate', back);
    };
  }, []);

  // Uhrzeit aktualisieren
  useEffect(() => {
    const timer = setInterval(
      () => setNow(Date.now()),
      30000
    );

    return () => clearInterval(timer);
  }, []);

  // Mitgliedschaft aktualisieren
  const subscriptionOwner = useRef(user?.email);
  subscriptionOwner.current = user?.email;

  const refreshSubscription = useCallback(async () => {
    if (!user) {
      setSubscription({ status: 'guest' });
      return;
    }

    setSubscription({ status: 'loading' });

    try {
      const data = await billing.status(user.email);

      if (subscriptionOwner.current === user.email) {
        setSubscription(data);
        setNow(Date.now());
      }
    } catch (error) {
      if (subscriptionOwner.current === user.email) {
        setSubscription({
          status: 'unavailable',
          error: error.message
        });
      }
    }
  }, [user?.email]);

  useEffect(() => {
    let current = true;

    if (!user) {
      setSubscription({ status: 'guest' });
      return;
    }

    setSubscription({ status: 'loading' });

    billing.status(user.email)
      .then(data => {
        if (current) {
          setSubscription(data);
        }
      })
      .catch(error => {
        if (current) {
          setSubscription({
            status: 'unavailable',
            error: error.message
          });
        }
      });

    return () => {
      current = false;
    };
  }, [user?.email]);

  const access = hasLearningAccess(subscription, now);

  const area = learningAreas.find(
    item => view === 'area:' + item.id
  );

  const onReady = useCallback(() => {
    setReady(true);
  }, []);

  const percent = Math.round(
    progress.done.length / questions.length * 100
  );

  // Seitentitel aktualisieren
  useEffect(() => {
    const label =
      learningAreas.find(
        item => view === 'area:' + item.id
      )?.name ||
      {
        about: 'Über uns',
        privacy: 'Datenschutz',
        imprint: 'Impressum',
        plans: 'Preise und Mitgliedschaft',
        cancel: 'Kündigung',
        profile: 'Profil',
        dashboard: 'Dashboard'
      }[view];

    document.title = label
      ? label + ' | Lernwerk'
      : 'Lernwerk – Programmieren lernen mit KI';
  }, [view]);

  // Lernfortschritt lokal speichern
  useEffect(() => {
    if (user) {
      try {
        saveProgress(user.email, progress);
        setStorageError('');
      } catch {
        setStorageError(
          'Dein Lernfortschritt kann in diesem Browser gerade nicht gespeichert werden.'
        );
      }
    }
  }, [user, progress]);

  // Seite nach Navigation nach oben scrollen
  useEffect(() => {
    document.querySelector('.portal')?.scrollTo(0, 0);

    const timer = setTimeout(() => {
      const id = window.location.hash.slice(1);

      if (id) {
        document.getElementById(id)?.scrollIntoView();
      } else {
        document.querySelector('.public-page h1')?.focus();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [view]);

  // Startseite öffnen
  const welcome = () => {
    cancelAuth();
    navigate('home');
    setEvolution(false);

    document.querySelector('.portal')?.scrollTo(0, 0);
  };

  // Dialog schließen
  const close = () => {
    cancelAuth();
    setPage(null);
    setError('');
  };

  // Seiten öffnen
  function open(id) {
    cancelAuth();
    setError('');

    if (publicPages.includes(id) || id === 'home') {
      navigate(id);
      return;
    }

    if (id.startsWith('topic:')) {
      const topicId = id.slice(6);

      const area = learningAreas.find(
        item => item.topics.includes(topicId)
      );

      if (area) {
        navigate('area:' + area.id, topicId);

        setTimeout(() => {
          document
            .getElementById('thema-' + topicId)
            ?.scrollIntoView();
        }, 150);
      }

      return;
    }

    if (id === 'profile' || id === 'dashboard') {
      if (!user) {
        setPage('login');
        return;
      }

      navigate(id);
      return;
    }

    setPage(id);
  }

  // Anmeldung und Registrierung
  async function authenticate(data, register = false) {
    if (authRequest.current) return;

    const controller = new AbortController();

    authRequest.current = controller;
    setBusy(true);
    setError('');

    let registered = false;

    try {
      if (register) {
        await api.register(data, controller.signal);
        registered = true;
      }

      const account = await api.login(
        data,
        controller.signal
      );

      if (
        controller.signal.aborted ||
        authRequest.current !== controller
      ) {
        return;
      }

      if (register) {
        account.name = data.name;
      }

      setProgress(
        validProgress(loadProgress(account.email))
      );

      setUser(account);
      navigate('profile');
      setSelected([]);
      setGraded(false);
      setStep(0);
    } catch (error) {
      if (
        error.name !== 'AbortError' &&
        authRequest.current === controller
      ) {
        if (registered) {
          setPage('login');
        }

        setError(
          (registered
            ? 'Registrierung erfolgreich. Bitte erneut anmelden: '
            : '') + error.message
        );
      }
    } finally {
      if (authRequest.current === controller) {
        authRequest.current = null;
        setBusy(false);
      }
    }
  }

  // Abmelden
  function logout() {
    cancelAuth();
    api.clearSession();

    setUser(null);
    setProgress({ done: [], history: [] });
    setSelected([]);
    setGraded(false);
    setAttemptId(null);
    setQuestionResult(null);

    navigate('home');
  }

  // Thema wechseln
  function chooseTopic(id) {
    setTopic(id);
    setStep(0);
    setSelected([]);
    setGraded(false);
    setAttemptId(null);
    setQuestionResult(null);
    setError('');
  }

  // Frage wechseln
  function chooseStep(index) {
    setStep(index);
    setSelected([]);
    setGraded(false);
    setQuestionResult(null);
  }

  // Antworten über FastAPI und MySQL prüfen.
  async function grade() {
    if (
      !user ||
      !access ||
      graded ||
      !selected.length ||
      !question ||
      !activeCategory
    ) {
      return;
    }

    try {
      const result = await api.submitQuiz({
        user_id: user.id,
        category_id: activeCategory.category_id,
        attempt_id: attemptId,
        answers: [
          {
            question_id: question.question_id,
            selected_answer_ids: selected.map(
              index => question.answerIds[index]
            )
          }
        ]
      });

      setAttemptId(result.attempt_id);
      setQuestionResult(result);
      setGraded(true);

      if (result.is_correct) {
        setCelebration(value => value + 1);
        setPaused(false);
      }
    } catch (error) {
      setError(error.message);
    }
  }

  // Header
  const header = (
    <header className="workspace-header">
      <Brand onClick={welcome} />

      <nav aria-label="Seiten und Konto">
        <span className="user-badge">
          {user ? user.name : 'Gast'}
        </span>

        <button
          className="textbutton"
          onClick={() => open('home')}
        >
          Themen
        </button>

        <button
          className="textbutton"
          onClick={() => open('about')}
        >
          Über uns
        </button>

        <button
          className="textbutton"
          onClick={() => open('plans')}
          aria-current={view === 'plans' ? 'page' : undefined}
        >
          Preise & Abo
        </button>

        {user ? (
          <>
            <button
              className="textbutton"
              onClick={() => open('profile')}
            >
              Profil
            </button>

            <button
              className="textbutton"
              onClick={() => open('dashboard')}
            >
              Dashboard
            </button>

            <button
              className="textbutton"
              onClick={logout}
            >
              Abmelden
            </button>
          </>
        ) : (
          <button
            className="textbutton"
            onClick={() => open('login')}
          >
            Anmelden
          </button>
        )}
      </nav>
    </header>
  );

  // Footer
  const footer = (
    <footer className="legal-footer">
      <span>
        © {new Date().getFullYear()} Lernwerk ·
        Programmieren lernen mit KI
      </span>

      <nav aria-label="Informationen und Verträge">
        {[
          ['about', 'Über uns'],
          ['plans', 'Preise'],
          ['privacy', 'Datenschutz'],
          ['imprint', 'Impressum'],
          ['cancel', 'Verträge hier kündigen']
        ].map(([id, label]) => (
          <a
            key={id}
            href={pagePaths[id]}
            onClick={event => {
              event.preventDefault();
              open(id);
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </footer>
  );

  // Hauptansicht
  return (
    <main
      className="portal"
      style={{ '--accent': '#176d8f' }}
    >
      {/* Startseite */}
      <div
        hidden={view !== 'home'}
        inert={!entered || evolution ? '' : undefined}
      >
        <section
          className="world-stage"
          aria-label="Lernwelt mit sechs Themen und Lernbegleiter"
        >
          <Suspense fallback={null}>
            <LearningWorld
              open={open}
              onWelcome={welcome}
              user={user}
              courses={courses}
              onLogout={logout}
              level={Math.min(9, Math.floor(percent / 10))}
              progress={percent}
              paused={paused}
              active={entered && !evolution && view === 'home'}
              onReady={onReady}
              celebration={celebration}
              onPause={() => setPaused(value => !value)}
            />
          </Suspense>
        </section>

        <Reviews user={user} />
        {footer}
      </div>

      {/* Benutzerbereich */}
      {user && ['profile', 'dashboard'].includes(view) && (
        <div className="workspace">
          {header}

          <div className="preview-notice">
            {subscriptionLabel(subscription, now)}
            {' · '}
            {!liveBilling
              ? 'Testmonat als lokale Projektvorschau. '
              : ''}
            Lernfortschritt und Bewertungen bleiben vorerst lokal.
          </div>

          {storageError && (
            <p role="alert">{storageError}</p>
          )}

          {view === 'profile' ? (

        <>
           {categoriesLoading ? (
    <p role="status">
      Themen werden geladen ...
    </p>
  ) : categoriesError ? (
    <p className="form-error" role="alert">
      {categoriesError}
    </p>
  ) : !activeCategory ? (
    <p className="form-error" role="alert">
      Dieses Thema wurde nicht in der Datenbank gefunden.
    </p>
  ) : questionsLoading ? (
    <p role="status">
      Fragen werden geladen ...
    </p>
  ) : questionsError ? (
    <p className="form-error" role="alert">
      {questionsError}
    </p>
  ) : !question ? (
    <p role="status">
      Für dieses Thema sind noch keine Fragen verfügbar.
    </p>
  ) : (
    <Profile
      access={access}
      accessStatus={subscriptionLabel(subscription, now)}
      onSubscription={() => open('plans')}
      user={user}
      courses={courses}
      course={course}
      pool={pool}
      step={step}
      question={question}
      done={progress.done}
      selected={selected}
      graded={graded}
      questionResult={questionResult}
      onTopic={chooseTopic}
      onStep={chooseStep}
      onSelect={index =>
        setSelected(previous =>
          previous.includes(index)
            ? previous.filter(value => value !== index)
            : [...previous, index]
        )
      }
      onGrade={grade}
      onNext={() => chooseStep(step + 1)}
      onDashboard={() => open('dashboard')}
    />
  )}

  {footer}
</>

          ) : (
            <>
              <Dashboard
                name={user.name}
                courses={courses}
                questions={questions}
                done={progress.done}
                history={progress.history}
                onLearn={id => {
                  chooseTopic(id);
                  navigate('profile');
                }}
              />

              {footer}
            </>
          )}
        </div>
      )}

      {/* Öffentliche Seiten */}
      {publicPages.includes(view) && (
        <div className="workspace public-page">
          {header}

          {area ? (
            <LearningArea
              area={area}
              courses={courses}
              user={user}
              onLearn={id => {
                chooseTopic(id);
                user
                  ? navigate('profile')
                  : open('login');
              }}
            />
          ) : view === 'plans' || view === 'cancel' ? (
            <Subscription
              key={view}
              cancellation={view === 'cancel'}
              user={user}
              subscription={subscription}
              now={now}
              onOpen={open}
              onRefresh={refreshSubscription}
            />
          ) : (
            <InformationPage
              page={view}
              user={user}
              open={open}
            />
          )}

          {footer}
        </div>
      )}

      {/* Nicht angemeldete Benutzer */}
      {!user && ['profile', 'dashboard'].includes(view) && (
        <div className="workspace">
          {header}

          <article className="information-page">
            <h1>Dein persönlicher Lernbereich</h1>

            <p>
              Bitte melde dich an, um deinen Zugang und
              Lernfortschritt zu öffnen.
            </p>

            <button
              className="primary"
              onClick={() => open('login')}
            >
              Anmelden
            </button>
          </article>

          {footer}
        </div>
      )}

      {/* Einführung */}
      {evolution ? (
        <EvolutionIntro
          ready={ready}
          onComplete={() => setEvolution(false)}
        />
      ) : (
        !entered && (
          <button
            className="intro"
            onClick={() => {
              setEntered(true);
              setEvolution(
                !window.matchMedia(
                  '(prefers-reduced-motion: reduce)'
                ).matches
              );
            }}
            aria-label="Lernwerk öffnen"
          >
            <div className="space">
              <div className="orbit one" />
              <div className="orbit two" />

              <div className="flight">
                <Robot intro />
              </div>
            </div>

            <div className="welcome">
              <span>
                LERNWERK · PROGRAMMIEREN LERNEN MIT KI
              </span>

              <h1>
                Dein Einstieg.
                <br />
                Dein nächstes Level.
              </h1>

              <p>
                Sechs Lernbereiche entdecken und Schritt
                für Schritt lernen.
              </p>

              <b>Lernwelt öffnen</b>
            </div>
          </button>
        )
      )}

      {/* Login- und Registrierungsdialog */}
      {page && (
        <Dialog
          title={titles[page]}
          onClose={close}
        >
          <span className="eyebrow">LERNWERK</span>

          <h2>
            {page === 'topic'
              ? course.name
              : titles[page]}
          </h2>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {page === 'login' && (
            <Login
              busy={busy}
              onLogin={data => authenticate(data)}
              onRegister={() => open('register')}
            />
          )}

          {page === 'register' && (
            <Register
              busy={busy}
              onRegister={data => authenticate(data, true)}
              onLogin={() => open('login')}
            />
          )}
        </Dialog>
      )}
    </main>
  );
}
