import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import TextForm from './components/TextForm';
import Alert from './components/Alert';

const DiceGame = lazy(() => import('./components/game'));
const About = lazy(() => import('./components/about'));

function currentPage() {
  const page = window.location.hash.slice(1);
  return ['dice', 'about'].includes(page) ? page : 'text';
}

function initialTheme() {
  try {
    return localStorage.getItem('bhaveshapp.theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  const [mode, setMode] = useState(initialTheme);
  const [page, setPage] = useState(currentPage);
  const [diceVisited, setDiceVisited] = useState(() => currentPage() === 'dice');
  const [alert, setAlert] = useState(null);
  const alertTimer = useRef(null);

  useEffect(() => {
    function onHashChange() {
      const next = currentPage();
      setPage(next);
      if (next === 'dice') setDiceVisited(true);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.bsTheme = mode;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', mode === 'dark' ? '#212529' : '#ffffff');
    try { localStorage.setItem('bhaveshapp.theme', mode); } catch { /* Optional preference */ }
  }, [mode]);

  useEffect(() => {
    const titles = { text: 'Text Tools', dice: 'Dice Game', about: 'About' };
    document.title = titles[page] + ' | BhaveshApp';
  }, [page]);

  useEffect(() => () => clearTimeout(alertTimer.current), []);

  function showAlert(message, type = 'success') {
    clearTimeout(alertTimer.current);
    setAlert({ message, type });
    alertTimer.current = setTimeout(() => setAlert(null), 2500);
  }

  return <>
    <Navbar page={page} mode={mode} toggleMode={() => setMode(m => m === 'light' ? 'dark' : 'light')} />
    <main className="container py-4">
      <Alert alert={alert} dismiss={() => { clearTimeout(alertTimer.current); setAlert(null); }} />
      {/* Keep the editor mounted so switching pages never loses its text or history. */}
      <section hidden={page !== 'text'}>
        <TextForm showAlert={showAlert} />
      </section>
      <Suspense fallback={<p role="status">Loading…</p>}>
        {/* Load the dice code on the first visit; keep its score until refresh. */}
        {diceVisited && <section hidden={page !== 'dice'}><DiceGame /></section>}
        {page === 'about' && <About />}
      </Suspense>
    </main>
  </>;
}
