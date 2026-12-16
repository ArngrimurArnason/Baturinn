export default function Navbar() {
  return (
    <nav className="nav" aria-label="Aðalvalmynd">
      <div className="nav__inner container">
        <a href="/" className="wordmark">
          Baturinn
        </a>
        <div className="navlinks">
          <a href="/about">Leiðbeiningar</a>
          <a href="/mobileapp">Appið</a>
          <a href="/halloffame">Hetjurnar</a>
        </div>
      </div>
    </nav>
  );
}
