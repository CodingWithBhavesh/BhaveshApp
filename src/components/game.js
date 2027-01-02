import React, { useEffect, useRef, useState } from 'react';
import './gamecss2.css';

const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

export default function DiceGame() {
  const [rolls, setRolls] = useState([]);
  const [isRolling, setIsRolling] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function rollDice() {
    if (isRolling || timer.current !== null) return;
    setIsRolling(true);
    timer.current = setTimeout(() => {
      const number = Math.floor(Math.random() * 6) + 1;
      setRolls(previous => [...previous, number]);
      setIsRolling(false);
      timer.current = null;
    }, 1000);
  }

  function reset() {
    clearTimeout(timer.current);
    timer.current = null;
    setIsRolling(false);
    setRolls([]);
  }

  const face = rolls[rolls.length - 1];
  const score = rolls.reduce((total, result) => total + result, 0);
  return <section className="game-container">
    <h1 className="h2">Dice Roll Game</h1>
    <div className={'dice-face' + (isRolling ? ' rolling' : '')} aria-hidden="true">{face ? faces[face - 1] : '⚄'}</div>
    <p role="status" className="text-body-secondary">{isRolling ? 'Rolling…' : face ? 'Last roll: ' + face : 'Ready to roll'}</p>
    <div className="d-flex justify-content-center gap-2 flex-wrap">
      <button type="button" className="btn btn-success btn-lg" onClick={rollDice} disabled={isRolling}>Roll Dice</button>
      <button type="button" className="btn btn-outline-secondary" onClick={reset} disabled={!rolls.length && !isRolling}>Reset score</button>
    </div>
    <div className="stats-grid dice-stats mt-4">
      <div className="stat"><span>Score</span><strong>{score}</strong></div>
      <div className="stat"><span>Rolls</span><strong>{rolls.length}</strong></div>
      <div className="stat"><span>Average</span><strong>{rolls.length ? (score / rolls.length).toFixed(2) : '0'}</strong></div>
      <div className="stat"><span>Highest</span><strong>{rolls.reduce((max, n) => Math.max(max, n), 0)}</strong></div>
    </div>
    {rolls.length > 0 && <div className="mt-3">
      <h2 className="h5">Recent rolls</h2>
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        {rolls.slice(-10).reverse().map((number, index) => <span key={index} className="roll-history border rounded px-3 py-2">{number}</span>)}
      </div>
    </div>}
  </section>;
}
