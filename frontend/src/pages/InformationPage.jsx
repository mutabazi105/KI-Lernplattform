import React from "react";
const headings = {
  about: "Über Lernwerk",
  privacy: "Datenschutz",
  imprint: "Impressum",
  notfound: "Seite nicht gefunden",
};
export default function InformationPage({ page, user, open }) {
  return (
    <article className="information-page">
      <span className="eyebrow">LERNWERK</span>
      <h1>{headings[page]}</h1>
      {page === "about" && (
        <>
          <p>
            Lernwerk ist eine Lernplattform für Programmiersprachen und Webtechnologien mit einem
            interaktiven 3D-Lernbegleiter.
          </p>
          <h3>Entdecken, verstehen, anwenden</h3>
          <p>
            Als Gast liest du kostenlos die Grundlagen zu HTML und PHP. Die sechs Lernbereiche
            bleiben als Übersicht erhalten; weitere Lerninhalte folgen. Nach der Registrierung
            lernst du Schritt für Schritt und prüfst dein Wissen mit passenden Fragen.
          </p>
          <p>
            Zu jeder ausgewerteten Antwort erhältst du eine verständliche Erklärung. Dein Dashboard
            zeigt bearbeitete Themen, bestandene Aufgaben und deinen Lernverlauf.
          </p>
          <h3>Unser nächster Schritt</h3>
          <p>
            Nach der Anmeldung öffnet sich dein persönlicher Lernbereich. Der angeschlossene
            KI-Dienst soll richtige und falsche Antworten erklären. Dein Dashboard hilft dir, deinen
            Lernfortschritt im Blick zu behalten.
          </p>
          <button className="primary" onClick={() => open(user ? "profile" : "login")}>
            {user ? "Zum Profil" : "Jetzt anmelden"}
          </button>
        </>
      )}
      {page === "privacy" && (
        <>
          <p className="access-note">
            Datenschutzhinweise zur lokalen Projektvorschau. Die Angaben für den späteren
            öffentlichen Betrieb werden vor der Veröffentlichung ergänzt.
          </p>
          <h3>Was dieser Prototyp speichert</h3>
          <p>
            Bei der Registrierung werden Anzeigename, E-Mail-Adresse und Passwort an das
            konfigurierte Backend gesendet; bei der Anmeldung E-Mail-Adresse und Passwort.
            Passwörter speichert dieses Frontend nicht. Dein Lernstand wird an den Lernservice
            übertragen. Bewertungen dieser Hauptversion werden derzeit noch lokal im Browser
            gespeichert. Die Anmeldung bleibt nur im Arbeitsspeicher der Seite.
          </p>
          <p>
            Die 3D-Dateien und Schriften werden lokal bereitgestellt. Eine angeforderte KI-Erklärung
            überträgt die Aufgabenstellung, die richtige Antwort und die gewählte Antwort an den
            Feedback-Dienst des Backends. Der Entwicklungsserver und das Backend erhalten technisch
            notwendige Verbindungsdaten. Hosting und Verarbeitung durch den KI-Dienst müssen vom
            Projektteam vor der Veröffentlichung dokumentiert werden.
          </p>
          <h3>Deine Daten entfernen</h3>
          <p>
            Über die Browserfunktion „Websitedaten löschen“ kannst du die lokalen Daten dieser
            Anwendung entfernen. Abmelden beendet die Vorschauanmeldung, löscht aber nicht deinen
            Lernstand oder deine Bewertungen.
          </p>
          <h3>Vor dem öffentlichen Start ergänzen</h3>
          <p>
            Verantwortliche Stelle und Kontakt, Hosting, tatsächliche Backend- und KI-Verarbeitung,
            Speicherdauer und Informationen zu den Betroffenenrechten stehen noch aus.
          </p>
        </>
      )}
      {page === "imprint" && (
        <>
          <p className="access-note">
            Studienprojekt · Noch keine vollständigen Anbieterangaben für einen öffentlichen
            Betrieb.
          </p>
          <h3>Lernwerk – KI-Lernplattform</h3>
          <p>
            Entstanden als gemeinsames Lernprojekt im Rahmen einer Weiterbildung an der Hochschule
            Hannover.
          </p>
          <h3>Anbieter und Kontakt</h3>
          <p>
            Name des verantwortlichen Anbieters, ladungsfähige Anschrift und Kontakt-E-Mail wurden
            noch nicht hinterlegt. Diese Angaben müssen vom Projektteam vor einer öffentlichen
            Veröffentlichung ergänzt werden.
          </p>
        </>
      )}

      {page === "notfound" && (
        <p>Diese Seite gibt es nicht. Über die Navigation gelangst du zu den Themen.</p>
      )}
    </article>
  );
}
