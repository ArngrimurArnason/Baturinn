'use client'
import { useEffect } from 'react';
import "../globals.css";
import "./about.css";

const STEPS = [
  "Byrjaðu á því að vera í góðu skapi",
  "Náðu þér í Bjór eða drykk að eigin vali (Edrú kings geta tekið þátt)",
  "Leikurinn er einfaldur, smelltu á valmöguleikann sem þú vilt giska á. Spilið snýst við og þú færð skilaboð ef þú valdir rangt. Þá ertu beðinn um að taka sopa",
  "Skrefin eru fjögur: Svart eða Rautt, Hærra eða Lægra, Milli eða utan og að lokum sort",
  "Síðasta og mikilvægasta skrefið er að hafa gaman!",
];

export default function About() {
  useEffect(() => {
    document.body.setAttribute('data-page', 'about');

    return () => {
      document.body.removeAttribute('data-page');
    };
  }, []);

  return (
    <main className="about-container container">
      <h1 className="page-head">Reglurnar eru einfaldar</h1>

      <ol className="steps">
        {STEPS.map((text, i) => (
          <li className="step" key={i}>
            <span className="step-number" aria-hidden="true">{i + 1}</span>
            <p className="step-text">{text}</p>
          </li>
        ))}
      </ol>

      <a href="/game" className="btn about-cta">Hefja leik</a>
    </main>
  );
}
