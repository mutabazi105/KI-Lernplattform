import React from "react";
import { themes } from "../data/evolutionStages";
const titles = {
  login: "Anmelden",
  register: "Registrieren",
  dashboard: "Dashboard",
  quiz: "Quiz",
  feedback: "KI-Feedback",
  progress: "Lernfortschritt",
  history: "Lernverlauf",
  profile: "Profil",
  categories: "Themen",
  recommend: "Empfehlungen",
  resume: "Fortsetzen",
};
function Robot({ open, level = 0, intro = false, paused = false, progress = 0 }) {
  const id = intro ? "i" : "r";
  const [hovered, setHovered] = React.useState(false);
  const part = (name, children, extra = "") => (
    <g
      className={"part " + extra}
      role={intro ? undefined : "button"}
      tabIndex={intro ? undefined : 0}
      aria-label={titles[name]}
      onClick={
        intro
          ? undefined
          : (e) => {
              e.stopPropagation();
              open(name);
            }
      }
      onKeyDown={
        intro
          ? undefined
          : (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open(name);
              }
            }
      }
    >
      {!intro && <title>{titles[name]}</title>}
      {children}
    </g>
  );
  const label = (x, y, t, cls = "") =>
    intro ? null : (
      <text x={x} y={y} className={"engrave " + cls}>
        {t}
      </text>
    );
  return (
    <svg
      className={"robot level" + level + (paused || hovered ? " paused" : "")}
      viewBox="-30 0 960 820"
      preserveAspectRatio="xMidYMid meet"
      aria-label="Interaktiver Lernroboter"
      role="group"
      style={{ "--accent": themes[level] }}
    >
      <defs>
        <linearGradient id={id + "metal"} x1="0" y1="0" x2="1" y2=".8">
          <stop stopColor="#a6b3c5" />
          <stop offset=".22" stopColor="#fdfefe" />
          <stop offset=".48" stopColor="#e3ebf4" />
          <stop offset=".72" stopColor="#a1b0c2" />
          <stop offset="1" stopColor="#e4ebf3" />
        </linearGradient>
        <linearGradient id={id + "dark"} x2=".8" y2="1">
          <stop stopColor="#243c57" />
          <stop offset=".5" stopColor="#071b32" />
          <stop offset="1" stopColor="#36546c" />
        </linearGradient>
        <radialGradient id={id + "core"}>
          <stop stopColor="white" />
          <stop offset=".35" stopColor="#a9e8ff" />
          <stop offset="1" stopColor={themes[level]} />
        </radialGradient>
      </defs>
      <style>
        {`.robot .metal{fill:url(#${id}metal)} .robot .dark{fill:url(#${id}dark)} .robot .core{fill:url(#${id}core)}`.replaceAll(
          ".robot",
          intro ? ".flight .robot" : ".arena .robot",
        )}
      </style>
      <g
        className="robot-dance"
        onPointerEnter={() => !intro && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <g className="legs">
          <g className="leg left">
            {part(
              "progress",
              <>
                <path className="dark" d="M325 485H443L438 621 409 641H345L313 613Z" />
                <path className="leg-display" d="M326 525H439L427 610H339Z" />
                {label(383, 548, "LERN-", "white label-progress")}
                {label(383, 567, "FORTSCHRITT", "white label-progress")}
                {label(383, 596, progress + "%", "white large")}
                <circle className="joint" cx="381" cy="630" r="25" />
                <path className="metal" d="M348 646H414L430 746 409 766H341L327 745Z" />
                {level >= 3 && (
                  <path className="accentline" strokeDasharray="5 7" d="M320 650L305 736" />
                )}
                <path
                  className="dark"
                  d="M343 758H411L435 788Q439 802 420 805H310Q294 802 303 786Z"
                />
                {level >= 1 && <path className="accentline" d="M356 675L350 735" />}
                {level === 9 && <path className="gold" d="M343 758H411" />}
                <path className="accentline" d="M319 788H416" />
              </>,
            )}
          </g>
          <g className="leg right">
            {part(
              "history",
              <>
                <path className="dark" d="M457 485H575L587 613 555 641H491L462 621Z" />
                <path className="leg-display" d="M461 525H574L561 610H473Z" />
                {label(517, 560, "LERN-", "white label-history")}
                {label(517, 585, "VERLAUF", "white label-history")}
                <circle className="joint" cx="519" cy="630" r="25" />
                <path className="metal" d="M486 646H552L573 745 559 766H491L470 746Z" />
                {level >= 3 && (
                  <path className="accentline" strokeDasharray="5 7" d="M580 650L595 736" />
                )}
                <path
                  className="dark"
                  d="M489 758H557L597 786Q606 802 590 805H480Q461 802 465 788Z"
                />
                {level >= 1 && <path className="accentline" d="M544 675L550 735" />}
                {level === 9 && <path className="gold" d="M489 758H557" />}
                <path className="accentline" d="M484 788H581" />
              </>,
            )}
          </g>
        </g>
        <g className="torso">
          {level >= 3 && (
            <path
              className="evolution-armor"
              d="M327 248Q450 192 573 248L601 344 568 412H332L299 344Z"
            />
          )}
          <path className="dark" d="M340 347H560L581 464 552 505H348L319 464Z" />
          {part(
            "profile",
            <>
              <path className="metal" d="M358 396H542L557 453 532 471H368L343 453Z" />
              {label(450, 440, "PROFIL")}
            </>,
          )}
          {part(
            "resume",
            <>
              <path className="dark" d="M369 472H531L550 491 532 510H368L350 491Z" />
              {label(450, 497, "FORTSETZEN", "white small")}
            </>,
          )}
          <g className="arm left">
            {level >= 1 && (
              <path
                className="evolution-armor"
                d="M266 240Q298 204 339 233L349 253 322 270 272 263Z"
              />
            )}
            {part(
              "categories",
              <>
                <circle className="joint" cx="304" cy="273" r="49" />
                <path className="metal" d="M270 237Q304 218 345 243L330 347 258 360 230 320Z" />
                {label(285, 310, "THEMEN", "label-topic")}
              </>,
            )}
            <g className="forearm left">
              {part(
                "quiz",
                <>
                  <circle className="joint" cx="280" cy="358" r="24" />
                  <path className="metal" d="M239 354H319L306 454 249 473 215 446Z" />
                  {label(267, 408, "QUIZ", "label-quiz")}
                  <path className="dark" d="M248 466H285L289 490 272 519 235 512 223 490Z" />
                  <path
                    className="metal"
                    d="M232 481L242 510M247 478L256 514M261 478L270 513"
                    strokeWidth="5"
                  />
                </>,
              )}
            </g>
          </g>
          <g className="arm right">
            {level >= 1 && (
              <path
                className="evolution-armor"
                d="M634 240Q602 204 561 233L551 253 578 270 628 263Z"
              />
            )}
            {part(
              "recommend",
              <>
                <circle className="joint" cx="596" cy="273" r="49" />
                <path className="metal" d="M630 237Q596 218 555 243L570 347 642 360 670 320Z" />
                {label(615, 296, "LERN-", "label-tips")}
                {label(615, 318, "TIPPS", "label-tips")}
              </>,
            )}
            <g className="forearm right">
              {part(
                "feedback",
                <>
                  <circle className="joint" cx="620" cy="358" r="24" />
                  <path className="metal" d="M581 354H661L685 446 651 473 594 454Z" />
                  {label(633, 386, "KI-", "label-feedback")}
                  {label(633, 412, "FEED-", "label-feedback")}
                  {label(633, 430, "BACK", "label-feedback")}
                  <path className="dark" d="M615 466H652L677 490 665 512 628 519 611 490Z" />
                  <path
                    className="metal"
                    d="M668 481L658 510M653 478L644 514M639 478L630 513"
                    strokeWidth="5"
                  />
                </>,
              )}
            </g>
          </g>
          {part(
            "dashboard",
            <>
              <path
                className="metal"
                d="M326 246Q370 215 450 239Q530 215 574 246L562 352 531 391H369L338 352Z"
              />
              <path
                className="dark"
                d="M348 258Q399 241 450 256Q501 241 552 258L535 317 450 343 365 317Z"
              />
              <circle className="core" cx="450" cy="291" r="25" />
              <circle className="accentline" cx="450" cy="291" r="34" />
              {label(450, 371, "DASHBOARD", "large")}
            </>,
          )}
          <path className="dark" d="M421 206H479V243H421Z" />
          <g className="head">
            <path
              className="metal"
              d="M303 91Q303 37 367 26Q450 10 533 26Q597 37 597 91L583 175Q573 217 529 228H371Q327 217 317 175Z"
            />
            <path className="dark" d="M320 82Q450 55 580 82L566 164Q450 194 334 164Z" />
            <path className="accentline" d="M345 58Q450 35 555 58" />
            {part(
              "login",
              <>
                <rect x="327" y="83" width="119" height="85" rx="15" fill="transparent" />
                <path className="eye first" d="M347 113Q386 88 425 113" />
                {label(386, 150, "ANMELDEN", "white label-login")}
              </>,
            )}
            {part(
              "register",
              <>
                <rect x="454" y="83" width="119" height="85" rx="15" fill="transparent" />
                <path className="eye wink" d="M475 113Q514 88 553 113" />
                {label(514, 150, "REGISTRIEREN", "white label-register")}
              </>,
            )}
            {level >= 4 && (
              <g className="evolution-face">
                <path
                  d="M438 118L430 140Q450 151 470 140L462 118"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            )}

            {level >= 5 && (
              <g className="evolution-face">
                <path d="M345 94Q382 73 419 94" className="face-detail" />
                <path d="M481 94Q518 73 555 94" className="face-detail" />
              </g>
            )}

            {level >= 6 && (
              <g className="evolution-face">
                <path d="M325 171Q345 203 379 213" className="face-detail" />
                <path d="M575 171Q555 203 521 213" className="face-detail" />
              </g>
            )}

            {level >= 7 && (
              <g className="evolution-face">
                <path d="M342 45Q450 -5 558 45" className="android-crown" />
                <path d="M319 69L304 123 320 170" className="android-crown" />
                <path d="M581 69L596 123 580 170" className="android-crown" />
              </g>
            )}

            {level >= 8 && (
              <g className="evolution-face">
                <path d="M426 178Q450 189 474 178" className="android-mouth" />
                <path d="M434 196Q450 202 466 196" className="face-detail" />
              </g>
            )}
            <path className="smile" d="M424 184Q450 207 476 184" />
            <path className="accentline" d="M365 211H405M495 211H535" />
          </g>
          {level >= 1 && (
            <g className="upgrade">
              <path className="accentline" d="M354 351L375 378H525L546 351" />
              <circle className="core" cx="304" cy="273" r="10" />
              <circle className="core" cx="596" cy="273" r="10" />
            </g>
          )}
          {level >= 2 && (
            <g className="upgrade">
              <path
                className="metal"
                d="M317 249L285 216 250 233 245 253 276 245Z M583 249L615 216 650 233 655 253 624 245Z"
              />
              <path
                className="accentline"
                d="M374 44L399 36M526 44L501 36M365 428H390M510 428H535"
              />
            </g>
          )}
          {level >= 3 && (
            <g className="upgrade">
              <path className="accentline" strokeDasharray="5 7" d="M324 72Q450 -10 576 72" />
              <path className="core" d="M450 265L468 291 450 317 432 291Z" />
            </g>
          )}
          {level === 9 && (
            <g className="upgrade gold">
              <path d="M319 91Q319 44 375 38Q450 21 525 38Q581 44 581 91M345 250L370 238M555 250L530 238" />
              <circle cx="450" cy="291" r="42" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
export default Robot;
