import "./globals.css";
import "./pagemodules.css";

export default function Home() {
  return (
    <main className="homepage">
      <div className="homepage__sky halftone" aria-hidden="true" />
      <div className="text-content container">
        <h1 className="header">
          <a href="/game">Smelltu á bátinn til að hefja leik</a>
        </h1>
        <p className="subtitle">Skemmtilegasta drykkjuspil landsins, ef þú þorir</p>
        <a href="/game" className="btn">Hefja leik</a>
      </div>
      <div className="wave-container sea" aria-hidden="true">
        <div className="sea__layer sea__layer--back" />
        <div className="sea__layer" />
      </div>
      <a href="/game" className="boat-link" aria-label="Hefja leik">
        <img src="/sailing-boat.png" alt="" width={512} height={512} />
      </a>
    </main>
  );
}
