import React, { useEffect, useState } from 'react';

export default function Navbar({ page, mode, toggleMode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [page]);
  const pages = [['text', 'Text Form'], ['dice', 'Dice Game'], ['about', 'About']];

  return <nav className="navbar navbar-expand-lg bg-body-tertiary border-bottom">
    <div className="container">
      <a className="navbar-brand fw-semibold" href="#text">Bhavesh's App</a>
      <div className="d-flex gap-2 order-lg-last align-items-center">
        <button type="button" className="btn btn-outline-secondary theme-toggle"
          onClick={toggleMode} aria-label={mode === 'light' ? 'Enable dark mode' : 'Enable light mode'}>
          {mode === 'light' ? '☾ Dark' : '☀ Light'}
        </button>
        <button className="navbar-toggler" type="button" onClick={() => setMenuOpen(v => !v)}
          aria-controls="appNavigation" aria-expanded={menuOpen} aria-label="Toggle navigation">
          <span className="navbar-toggler-icon" />
        </button>
      </div>
      <div className={'navbar-collapse collapse' + (menuOpen ? ' show' : '')} id="appNavigation">
        <ul className="navbar-nav me-auto">
          {pages.map(([id, label]) => <li className="nav-item" key={id}>
            <a href={'#' + id} className={'nav-link' + (page === id ? ' active' : '')}
              aria-current={page === id ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>
          </li>)}
          <li className="nav-item">
            <a className="nav-link" href="https://codingwithbhavesh.github.io/Lock_information/"
              target="_blank" rel="noopener noreferrer">LockInfo ↗</a>
          </li>
        </ul>
      </div>
    </div>
  </nav>;
}
