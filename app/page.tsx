import "./globals.css";
import "./pagemodules.css";
import BoatOnSea from "../components/BoatOnSea";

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
      <BoatOnSea />
    </main>
  );
}
