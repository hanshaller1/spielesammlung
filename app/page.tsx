import { LEVELS as kingdomLevels } from "./koenigreich/engine";
import { ReleaseNotesDialog } from "./release-notes-dialog";
import { publicBasePath, sitePath } from "./site-paths";
import { LEVELS as sortingLevels } from "./waren-sortieren/engine";
import { LEVELS as holeLevels } from "./hungriges-loch/engine";

const games: Array<{
  href: string;
  image: string;
  title: string;
  description: string;
  meta: string;
}> = [
  {
    href: sitePath("/hops-und-pieps/index.html"),
    image: `${publicBasePath}/startseite/hops-und-pieps.png`,
    title: "Hops & Pieps",
    description: "Hilf Hops, alle Küken einzusammeln und ins Nest zu bringen.",
    meta: "192 Inseln · 12 Welten · 576 Sterne",
  },
  {
    href: sitePath("/zuckerzauber/index.html"),
    image: `${publicBasePath}/zuckerzauber/icon.webp`,
    title: "Zuckerzauber",
    description: "Backe mit Mila und Kater Momo im Takt durch neun bunte Welten.",
    meta: "45 Rezepte · 9 Spielmodi · 18 Feste",
  },
  {
    href: sitePath("/totenglocke/index.html"),
    image: `${publicBasePath}/totenglocke/zeichen.svg`,
    title: "Totenglocke",
    description: "Pariere im Takt und folge deinem Bruder bis über den letzten Glockenturm.",
    meta: "9 Kapitel · 45 Wächter · 18 Enden",
  },
  {
    href: sitePath("/kranichflug/index.html"),
    image: `${publicBasePath}/kranichflug/siegel.svg`,
    title: "Kranichflug",
    description: "Finde deinen Schwarm und führe ihn durch goldene Ringe bis zur Goldküste.",
    meta: "36 Strecken · 9 Akte · Endlosflug",
  },
  {
    href: sitePath("/fang-den-stern"),
    image: `${publicBasePath}/startseite/fang-den-stern.svg`,
    title: "Fang den Stern!",
    description: "Tippe schnell auf Sterne und löse die Zahlenreihen.",
    meta: "20 Sekunden",
  },
  {
    href: sitePath("/fange-die-tiere"),
    image: `${publicBasePath}/startseite/fange-die-tiere.svg`,
    title: "Fange die Tiere",
    description: "Finde im Tierfeld immer das gesuchte Tier.",
    meta: "40 Sekunden",
  },
  {
    href: sitePath("/zwerge"),
    image: `${publicBasePath}/zwergengold-logo.png`,
    title: "Zwergengold",
    description: "Sammle Gold in zwei Minen und zwei Wäldern. Hinter jedem Tor wartet ein Endgegner.",
    meta: "4 Welten",
  },
  {
    href: sitePath("/schatz-merge"),
    image: `${publicBasePath}/startseite/schatz-merge.svg`,
    title: "Schatz-Merge",
    description: "Lass Schätze fallen und verbinde gleiche Gegenstände.",
    meta: "12 Schatzstufen",
  },
  {
    href: sitePath("/waren-sortieren"),
    image: `${publicBasePath}/startseite/waren-sortieren.svg`,
    title: "Waren sortieren",
    description: "Stelle drei gleiche Waren in ein Fach und räume den Laden auf.",
    meta: `${sortingLevels.length} Level`,
  },
  {
    href: sitePath("/hungriges-loch"),
    image: `${publicBasePath}/startseite/hungriges-loch.svg`,
    title: "Hungriges Loch",
    description: "Verschlucke alles, werde größer und schnapp dir die Ziele.",
    meta: `${holeLevels.length} Level`,
  },
  {
    href: sitePath("/koenigreich"),
    image: `${publicBasePath}/startseite/koenigreich.svg`,
    title: "Königreich",
    description: "Tausche Edelsteine, besiege den Dunklen König und baue dein Reich auf.",
    meta: `${kingdomLevels.length} Level`,
  },
  {
    // Eigenständige HTML-Seite unter public/, deshalb der vollständige Dateipfad.
    href: sitePath("/farbtreffer/index.html"),
    image: `${publicBasePath}/startseite/farbtreffer.svg`,
    title: "Farbtreffer",
    description: "Finde die Kugel im gesuchten Farbton und triff sie mit einem Schuss.",
    meta: "3 Versuche",
  },
  {
    href: sitePath("/tic-tac-toe/index.html"),
    image: `${publicBasePath}/startseite/tic-tac-toe.svg`,
    title: "Tic Tac Toe",
    description: "Setze drei Zeichen in eine Reihe – zu zweit oder gegen den Bot.",
    meta: "1 vs 1 · 1 vs Bot",
  },
  {
    href: sitePath("/bokujin/index.html"),
    image: `${publicBasePath}/startseite/bokujin.svg`,
    title: "Bokujin",
    description: "Führe den Pinsel durch die fünf Elemente und banne die Schatten ins Papier.",
    meta: "7 Stationen",
  },
  {
    href: sitePath("/tuscheklinge-duell/index.html"),
    image: `${publicBasePath}/startseite/tuscheklinge-duell.svg`,
    title: "Tuscheklinge Duell",
    description: "Zwei Klingen, zwei Handys: Ziehe Ketten, entfessle Heldenkünste und besiege dein Gegenüber im 1 gegen 1.",
    meta: "1 vs 1 · online",
  },
];

export default function Home() {
  return (
    <main className="home-shell">
      <section className="home-card" aria-labelledby="home-title">
        <p className="eyebrow">SPIELESAMMLUNG</p>
        <div className="home-title-row">
          <h1 id="home-title">Hanna&apos;s Spiele</h1>
          <small className="home-version">(v0.4.59)</small>
        </div>
        <p className="home-intro">Welches Spiel möchtest du spielen?</p>

        <div className="game-grid">
          {games.map((game) => (
            <a className="game-tile" href={game.href} key={game.href}>
              <div className="game-tile-icon" aria-hidden="true">
                <img src={game.image} alt="" width="150" height="150" />
              </div>
              <div className="game-tile-copy">
                <h2>{game.title}</h2>
                <p>{game.description}</p>
                <span>{game.meta} <b aria-hidden="true">→</b></span>
              </div>
            </a>
          ))}
        </div>

        <footer className="home-footer">
          <ReleaseNotesDialog />
        </footer>
      </section>
    </main>
  );
}
