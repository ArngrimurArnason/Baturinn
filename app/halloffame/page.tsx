'use client'
import { supabase } from '../../lib/supabase'
import { useState, useEffect } from 'react'
import "../globals.css";
import "./hof.css";

export default function HallofFame() {

  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)

   useEffect(() => {
    fetchLeaderboard()
  }, [])

  async function fetchLeaderboard(){
    const { data, error } = await supabase
    .from('Leaderboard')
    .select('name, rounds, created_at')
    .order('rounds', { ascending: true })  // Best scores first


  if (error) {
    console.error('Error fetching:', error)
  } else {
    setLeaderboard(data)
    setLoading(false)
  }
  }
  return (
    <main className="halloffame-container container">
      <div className="hof-head">
        <h1 className="page-head">Sigurvegarar bátsins</h1>
        <p className="hof-note">Raðað eftir fæstum sopum</p>
      </div>

      {loading ? (
        <p className="hof-state" role="status">Hleð…</p>
      ) : leaderboard.length === 0 ? (
        <p className="hof-state">Engar hetjur ennþá</p>
      ) : (
        <ol className="leaderboard">
          {leaderboard.map((entry, index) => (
            <li key={index} className={`leaderboard-entry${index === 0 ? ' leaderboard-entry--first' : ''}`}>
              <span className="rank">{index + 1}</span>
              <span className="name">{entry.name}</span>
              <span className="rounds">
                {entry.rounds === 1 ? '1 sopi' : `${entry.rounds} sopar`}
              </span>
              <span className="time">
                {new Date(entry.created_at).toLocaleDateString('is-IS')}
              </span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
