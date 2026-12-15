'use client'
import { supabase } from "../../lib/supabase";
import { useState, useEffect } from "react";
import Card from "../../components/Card";
import { generateDeck } from "../../utils/deck";
import { getRankValue } from "../../utils/deck";
import './game.css';
import "../globals.css";





export default function Game() {

  // Player name to save to supabase
  const [playerName, setPlayerName] = useState("")

  // Show the input for the name
  const [showNameInput, setShowNameInput] = useState(false);

  // How many sips he took
  const [failedAttempts, setFailedAttempts] = useState(0);

  // Card animation
  const [isAnimating, setIsAnimating] = useState(false);

  // Messages to users
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const [deck, setDeck] = useState([])
  const [revealedCards, setRevealedCards] = useState([]);
  const [currentRound, setCurrentRound] = useState(1);

  // Set the deck
  useEffect(() => {
    const newDeck = generateDeck();
    setDeck(newDeck);
  }, [])

  // save player do database using state
  async function savePlayer(){
  if (!playerName.trim()) {
    setModalMessage("Sláðu inn nafn");
    setShowModal(true);
    return;
  }

  if (playerName.trim().length > 20) {
    setModalMessage("Nafn má ekki vera lengra en 20 stafir");
    setShowModal(true);
    return;
  }
  
  const { data: existing } = await supabase
    .from('Leaderboard')
    .select('rounds')
    .eq('name', playerName)
    .single()

  if (existing && failedAttempts >= existing.rounds) {
    // Existing score is better, don't update
    setShowNameInput(false);
    setModalMessage("Fyrri einkunn þín er betri");
    setShowModal(true);
    return;
  }

  // Only reaches here if no existing score, or new score is better
  const { error } = await supabase
    .from('Leaderboard')
    .upsert([
      { 
        name: playerName,
        rounds: failedAttempts,
        created_at: new Date().toISOString()
      }
    ], { onConflict: 'name' })

  if (error) {
    setModalMessage("Villa við skráningu, reyndu aftur");
    setShowModal(true);
  } else {
    setShowNameInput(false);
    setPlayerName("");
    setFailedAttempts(0);
    resetGame();
    setModalMessage("Skráning tókst");
    setShowModal(true);
  }
}

  function resetGame() {
    setFailedAttempts(0);
    setDeck(generateDeck());
    setCurrentRound(1);
    setRevealedCards([]);
    setShowModal(false);
    setShowNameInput(false);
    setPlayerName("");
  }

  // handle the empty deck
  function checkDeckEmpty() {
  if (deck.length === 0) {
    setModalMessage("Kláraðu drykkinn");
    setShowModal(true);
    return true;
  }
  return false;
}

   function handleGuess(color) {
    if (checkDeckEmpty() || isAnimating) return;
  
    setIsAnimating(true); 
    const topCard = deck[0]
    const cardIsRed = topCard.suit === 'H' || topCard.suit === 'D';
    let isCorrect = false;

    if(color == "red" && cardIsRed){
      isCorrect = true;
    } 
    else if(color == "black" && !cardIsRed){
      isCorrect = true;
    }
    


    setTimeout(() => {
      if (isCorrect) {
        setCurrentRound(currentRound + 1);
      } else {
        setModalMessage("Taktu sopa");
        setFailedAttempts(failedAttempts + 1);
        setShowModal(true);
        setCurrentRound(1);
        setRevealedCards([]);
      }
      setIsAnimating(false);
    }, 600);

    const flippedCard = { ...topCard, faceUp: true };

    setRevealedCards([...revealedCards, flippedCard]);
    setDeck(deck.slice(1));

  }

  function handleHigherGuess() {
    if (checkDeckEmpty() || isAnimating) return;
  
    setIsAnimating(true); 
    
    const topCard = deck[0];
    const prevCard = revealedCards[0];

    const topValue = getRankValue(topCard.rank);
    const prevValue = getRankValue(prevCard.rank);

    const flippedCard = { ...topCard, faceUp: true };
      setRevealedCards([...revealedCards, flippedCard]);
      setDeck(deck.slice(1))

    setTimeout(() => {
      if(topValue > prevValue){
        setCurrentRound(currentRound + 1);
      } else {
        setModalMessage("Taktu sopa");
        setFailedAttempts(failedAttempts + 1);
        setShowModal(true);
        setCurrentRound(1);
        setRevealedCards([]);
      }
      setIsAnimating(false);
    }, 600);
  }

  function handleLowerGuess() {
    if (checkDeckEmpty() || isAnimating) return;
  
    setIsAnimating(true); 

    const topCard = deck[0];
    const prevCard = revealedCards[0];

    const minValue = getRankValue(topCard.rank);
    const prevValue = getRankValue(prevCard.rank);

    const flippedCard = { ...topCard, faceUp: true };
      setRevealedCards([...revealedCards, flippedCard]);
      setDeck(deck.slice(1))

    
    setTimeout(() => {
      if(minValue < prevValue){
        setCurrentRound(currentRound + 1);
      } else {
        setModalMessage("Taktu sopa");
        setFailedAttempts(failedAttempts + 1);
        setShowModal(true);
        setCurrentRound(1);
        setRevealedCards([]);
      }
      setIsAnimating(false);
    }, 600);
  }

  function handleInbetween() {
    if (checkDeckEmpty() || isAnimating) return;
  
    setIsAnimating(true); 

    const topCard = deck[0];
    const colorCard = revealedCards[0];
    const hiloCard = revealedCards[1];

    const topValue = getRankValue(topCard.rank);
    const colorValue = getRankValue(colorCard.rank);
    const hiloValue = getRankValue(hiloCard.rank);

    const minValue = Math.min(colorValue, hiloValue);
    const maxValue = Math.max(colorValue, hiloValue);

    const flippedCard = { ...topCard, faceUp: true };
      setRevealedCards([...revealedCards, flippedCard]);
      setDeck(deck.slice(1))

    setTimeout(() => {
      if(topValue > minValue && topValue < maxValue){
        setCurrentRound(currentRound + 1);
      } else {
        setModalMessage("Taktu sopa");
        setFailedAttempts(failedAttempts + 1);
        setShowModal(true);
        setCurrentRound(1);
        setRevealedCards([]);
      }
      setIsAnimating(false);
    }, 600);

  }

  function handleOutside() {
    if (checkDeckEmpty() || isAnimating) return;
  
    setIsAnimating(true); 

    const topCard = deck[0];
    const colorCard = revealedCards[0];
    const hiloCard = revealedCards[1];

    const topValue = getRankValue(topCard.rank);
    const colorValue = getRankValue(colorCard.rank);
    const hiloValue = getRankValue(hiloCard.rank);

    const minValue = Math.min(colorValue, hiloValue);
    const maxValue = Math.max(colorValue, hiloValue);

    const flippedCard = { ...topCard, faceUp: true };
      setRevealedCards([...revealedCards, flippedCard]);
      setDeck(deck.slice(1))

    setTimeout(() => {
      if(topValue < minValue || topValue > maxValue){
        setCurrentRound(currentRound + 1);
      } else {
        setModalMessage("Taktu sopa");
        setFailedAttempts(failedAttempts + 1);
        setShowModal(true);
        setCurrentRound(1);
        setRevealedCards([]);
      }
      setIsAnimating(false);
    }, 600);
  }

  function suitGuess(suit){
    if (checkDeckEmpty() || isAnimating) return;
  
    setIsAnimating(true); 

    const topCard = deck[0];

    const flippedCard = { ...topCard, faceUp: true };
      setRevealedCards([...revealedCards, flippedCard]);
      setDeck(deck.slice(1))
    
    if(topCard.suit == suit){
      setTimeout(() => {
        setModalMessage("Þú vannst");
        setShowModal(true);
        setCurrentRound(1);
        setRevealedCards([]);
        setIsAnimating(false);
      }, 1500);
    }
    else{
      setTimeout(() => {
        setModalMessage("Taktu sopa");
        setFailedAttempts(failedAttempts + 1);
        setShowModal(true);
        setCurrentRound(1);
        setRevealedCards([]);
        setIsAnimating(false);
      }, 1500);
    }
  }


  return (
    <main className="game">
    <header className="game-nav container">
      <a href="/" className="wordmark">Baturinn</a>
      <p className="sips" aria-live="polite">
        <span className="sips__n">{failedAttempts}</span>
        {failedAttempts === 1 ? " sopi" : " sopar"}
      </p>
    </header>

    <div className="game-container container">
      <h1 className="header-game">Heppni eða tölfræðin?</h1>

      <ol className="rounds-track">
        {ROUNDS.map((name, i) => (
          <li
            key={name}
            className={i + 1 < currentRound ? "is-done" : i + 1 === currentRound ? "is-current" : ""}
            aria-current={i + 1 === currentRound ? "step" : undefined}
          >
            <span className="rounds-track__n">{i + 1}</span>
            {name}
          </li>
        ))}
      </ol>

      <div className="card-container">
      {/* Deck */}
      <div className="cards-row">
        {deck.length > 0 ? (
          <Card
            rank={deck[0].rank}
            suit={deck[0].suit}
            faceUp={false}
          />
        ) : (
          <Card faceUp={false} />
        )}
        <p className="deck-count">{deck.length} spil eftir</p>
      </div>

      {/* Revealed cards, one well per round */}
      <div className="placeholder">
        {[0, 1, 2, 3].map((slot) => {
          const card = revealedCards[slot];
          return card ? (
            <Card
              key={card.id}
              rank={card.rank}
              suit={card.suit}
              faceUp={card.faceUp}
            />
          ) : (
            <div key={`slot-${slot}`} className="slot" aria-hidden="true">
              <span>{slot + 1}</span>
            </div>
          );
        })}
      </div>
      </div>

      {/* Buttons */}
      {currentRound === 1 && (
        <div className="button-group">
          <button className="choice choice--red" onClick={() => handleGuess("red")} disabled={isAnimating}>Rauður</button>
          <button className="choice" onClick={() => handleGuess("black")} disabled={isAnimating}>Svartur</button>
        </div>
      )}

      {currentRound === 2 && (
        <div className="button-group">
          <button className="choice" onClick={() => handleHigherGuess()} disabled={isAnimating}>Hærra</button>
          <button className="choice" onClick={() => handleLowerGuess()} disabled={isAnimating}>Lægra</button>
        </div>
      )}

      {currentRound === 3 && (
        <div className="button-group">
          <button className="choice" onClick={() => handleInbetween()} disabled={isAnimating}>Milli</button>
          <button className="choice" onClick={() => handleOutside()} disabled={isAnimating}>Utan</button>
        </div>
      )}

      {currentRound === 4 && (
        <div className="button-group button-group--suits">
          {SUITS.map((s) => (
            <button
              key={s.code}
              className={`choice choice--suit${s.red ? " choice--red" : ""}`}
              onClick={() => suitGuess(s.code)}
              disabled={isAnimating}
              aria-label={s.name}
            >
              <SuitIcon code={s.code} />
              <span className="choice__label">{s.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>

    <div className="sea game-sea" aria-hidden="true">
        <div className="sea__layer sea__layer--back" />
        <div className="sea__layer" />
      </div>

      {showModal && (
        <>
          {modalMessage.includes("vannst") ? (
            <div className="modal-overlay">
              <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-msg">
                <p id="modal-msg" className="modal__msg">{modalMessage}</p>
                <div className="button-group">
                  <button className="btn" autoFocus onClick={() => {
                    setShowModal(false);
                    setShowNameInput(true);
                  }}>
                    Skráðu þig á hetjulistann
                  </button>
                  <button className="btn btn--quiet" onClick={resetGame}>
                    Byrja aftur
                  </button>
                </div>
              </div>
            </div>
          ) : modalMessage.includes("betri") ||  modalMessage.includes("Kláraðu") ? (
            <div className="modal-overlay">
              <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-msg">
                <p id="modal-msg" className="modal__msg">{modalMessage}</p>
                <button className="btn" autoFocus onClick={() => {
                  setShowModal(false);
                  resetGame();
                }}>
                  Byrja aftur
                </button>
              </div>
            </div>
          ) : (
            <div className="modal-overlay">
              <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-msg">
                <p id="modal-msg" className="modal__msg">{modalMessage}</p>
                <button className="btn" autoFocus onClick={() => setShowModal(false)}>
                  Halda áfram
                </button>
              </div>
            </div>
          )}
        </>
      )}

    {/* Second modal - name input (separate!) */}
    {showNameInput && (
      <div className="modal-overlay">
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="name-label">
          <label id="name-label" htmlFor="player-name" className="modal__msg">Sláðu inn nafnið þitt</label>

          <input
            id="player-name"
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Nafn"
            maxLength={20}
            autoFocus
          />
          <small>{playerName.length}/20</small>

          <div className="button-group">
            <button
              className="btn"
              onClick={savePlayer}
              disabled={!playerName.trim()}
            >
              Vista
            </button>

            <button className="btn btn--quiet" onClick={() => {
              setShowNameInput(false);
              setPlayerName("");
              resetGame();
            }}>
              Hætta við
            </button>
          </div>
        </div>
      </div>
    )}

    </main>
  );
}

const ROUNDS = ["Svart eða rautt", "Hærra eða lægra", "Milli eða utan", "Sort"];

const SUITS = [
  { code: "C", name: "Lauf", red: false },
  { code: "S", name: "Spaði", red: false },
  { code: "H", name: "Hjarta", red: true },
  { code: "D", name: "Tígull", red: true },
];

function SuitIcon({ code }) {
  return (
    <svg className="suit" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="currentColor">
      {code === "H" && (
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.8 1.3 5.3 3.2 1.5-1.9 3.1-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
      )}
      {code === "D" && <path d="M12 2l7.5 10L12 22 4.5 12z" />}
      {code === "S" && (
        <path d="M12 2s-8 6.2-8 11.2C4 16 6 18 8.4 18c1.3 0 2.5-.6 3.1-1.5-.3 2.2-1.3 3.7-2.8 4.5h6.6c-1.5-.8-2.5-2.3-2.8-4.5.6.9 1.8 1.5 3.1 1.5C18 18 20 16 20 13.2 20 8.2 12 2 12 2z" />
      )}
      {code === "C" && (
        <>
          <circle cx="12" cy="7" r="4.2" />
          <circle cx="6.8" cy="13.4" r="4.2" />
          <circle cx="17.2" cy="13.4" r="4.2" />
          <path d="M10.9 13h2.2l1.6 9H9.3z" />
        </>
      )}
    </svg>
  );
}
