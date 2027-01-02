import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

test('text tools still transform and preview input', () => {
  render(<App />);
  const input = screen.getByRole('textbox');
  fireEvent.change(input, {target: {value: 'Hello World'}});
  fireEvent.click(screen.getByRole('button', {name: 'More'}));
  fireEvent.click(screen.getByRole('button', {name: 'UPPERCASE'}));
  expect(input.value).toBe('HELLO WORLD');
  fireEvent.click(screen.getByRole('button', {name: 'lowercase'}));
  expect(input.value).toBe('hello world');
});
test('dice game and About stay available', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', {name: 'Dice Game'}));
  expect(screen.getByRole('heading', {name: 'Dice Roll Game'})).toBeTruthy();
  expect(screen.getByRole('button', {name: 'Roll Dice'})).toBeTruthy();
  fireEvent.click(screen.getByRole('button', {name: 'About'}));
  expect(screen.getByRole('button', {name: 'About the App'})).toBeTruthy();
});
test('LockInfo link protects the originating window', () => {
  render(<App />);
  expect(screen.getByRole('link', {name: 'LockInfo'}).getAttribute('rel')).toBe('noopener noreferrer');
});
test('user-entered markup is treated as text', () => {
  render(<App />);
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: '<img src=x onerror=alert(1)>' } });
  expect(document.querySelector('img[src="x"]')).toBeNull();
  expect(input.value).toBe('<img src=x onerror=alert(1)>');
});
test('switching theme repeatedly remains reversible', () => {
  const {container} = render(<App />);
  const toggle = container.querySelector('.img.hover');
  fireEvent.click(toggle);
  expect(document.body.style.backgroundColor).toBe('rgb(46, 46, 46)');
  fireEvent.click(toggle);
  expect(document.body.style.backgroundColor).toBe('white');
});
