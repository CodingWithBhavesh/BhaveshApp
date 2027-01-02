import React from 'react';

export default function About() {
  return <section className="about-page">
    <h1 className="h2 mb-3">About</h1>
    <details className="tool-panel mb-2" open>
      <summary>About the App</summary>
      <p className="mt-2 mb-0">BhaveshApp is a personal project where I build useful text tools and experiment with web development.</p>
    </details>
    <details className="tool-panel mb-2">
      <summary>About Me</summary>
      <p className="mt-2 mb-0">Hi, I'm Bhavesh, a first-year B.Tech CSE student interested in programming and building useful applications.</p>
    </details>
    <details className="tool-panel mb-2">
      <summary>Acknowledgements</summary>
      <p className="mt-2 mb-0">I'm grateful to my family and friends for their support and encouragement.</p>
    </details>
    <details className="tool-panel mb-2">
      <summary>Contact</summary>
      <p className="mt-2 mb-0"><a href="https://github.com/CodingWithBhavesh" target="_blank" rel="noopener noreferrer">Find me on GitHub</a></p>
    </details>
    <p className="mt-4">Explore my other project: <a href="https://codingwithbhavesh.github.io/Lock_information/" target="_blank" rel="noopener noreferrer">LockInfo</a></p>
  </section>;
}
