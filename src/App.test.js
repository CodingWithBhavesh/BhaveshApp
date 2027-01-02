import React from 'react';
import { render, screen, fireEvent, act, within, cleanup } from '@testing-library/react';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import App from './App';
import TextForm from './components/TextForm';
import DiceGame from './components/game';

const button = name => screen.getByRole('button', { name, exact: true });
const click = name => fireEvent.click(button(name));
const editor = () => screen.getByRole('textbox', { name: 'Your text' });
const fill = value => fireEvent.change(editor(), { target: { value } });
const more = () => click('More');
const setupEditor = () => render(<TextForm showAlert={vi.fn()} />);
function go(page) {
  act(() => {
    window.location.hash = page;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}
beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, '', '/');
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test('uppercase and lowercase', () => {
  setupEditor(); fill('Hello World'); click('UPPERCASE');
  expect(editor().value).toBe('HELLO WORLD'); click('lowercase');
  expect(editor().value).toBe('hello world');
});
test('clear can be cancelled; confirm clears exactly; undo restores it', () => {
  setupEditor(); fill('test');
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  click('Clear Text'); expect(editor().value).toBe('test');
  confirm.mockReturnValue(true); click('Clear Text'); expect(editor().value).toBe('');
  expect(button('UPPERCASE').disabled).toBe(true); click('Undo'); expect(editor().value).toBe('test');
});
test('undo and redo work for typing and transformations', () => {
  setupEditor(); fill('a'); fill('ab'); click('UPPERCASE'); click('Undo');
  expect(editor().value).toBe('ab'); click('Undo'); expect(editor().value).toBe('a');
  click('Redo'); expect(editor().value).toBe('ab'); click('Redo'); expect(editor().value).toBe('AB');
  click('Undo'); fill('new'); expect(button('Redo').disabled).toBe(true);
});
test('history keyboard shortcuts', () => {
  setupEditor(); fill('a'); fill('ab');
  fireEvent.keyDown(editor(), { ctrlKey: true, key: 'z' }); expect(editor().value).toBe('a');
  fireEvent.keyDown(editor(), { ctrlKey: true, shiftKey: true, key: 'z' }); expect(editor().value).toBe('ab');
});
test('history retains at most 30 edits', () => {
  setupEditor(); for (let i = 1; i <= 35; i++) fill(String(i));
  for (let i = 0; i < 30; i++) click('Undo');
  expect(editor().value).toBe('5'); expect(button('Undo').disabled).toBe(true);
});
test('copy text waits for clipboard success', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{writeText} });
  const alert = vi.fn(); render(<TextForm showAlert={alert} />); fill('copy me');
  await act(async () => click('Copy text'));
  expect(writeText).toHaveBeenCalledWith('copy me');
  expect(alert).toHaveBeenCalledWith('Text copied.');
});
test('clipboard failure does not claim success', async () => {
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:vi.fn().mockRejectedValue(new Error('denied'))}});
  const alert = vi.fn(); render(<TextForm showAlert={alert} />); fill('copy');
  await act(async () => click('Copy text'));
  expect(alert).toHaveBeenCalledWith(expect.stringContaining('unavailable'), 'error');
});
test('duplicates remove on first click, keeping one original and unrelated lines', () => {
  setupEditor(); fill('a\na\nb\nb\nc'); more(); click('Find Duplicates');
  expect(screen.getByText('a', {exact:false, selector:'.duplicate-line'})).toBeTruthy();
  fireEvent.click(screen.getAllByRole('button', {name:'Remove copies'})[0]);
  expect(editor().value).toBe('a\nb\nb\nc');
  click('Remove all duplicate copies'); expect(editor().value).toBe('a\nb\nc');
  click('Undo'); expect(editor().value).toBe('a\nb\nb\nc');
});
test('duplicate removal uses current text, never a stale snapshot', () => {
  setupEditor(); fill('x\nx'); more(); click('Find Duplicates'); fill('y\ny\nz');
  click('Remove copies'); expect(editor().value).toBe('y\nz');
});
test('title case handles words beginning with i, tabs and newlines', () => {
  setupEditor(); fill('india is COOL\nhello\tWORLD'); more(); click('Title Case');
  expect(editor().value).toBe('India Is Cool\nHello\tWorld');
});
test('bubble conversion, disabled restore before conversion, repeat conversion and original restore', () => {
  setupEditor(); fill('Ab 19'); more();
  expect(button('Restore Original').disabled).toBe(true);
  click('Bubble Format'); expect(editor().value).toBe('🅐🅑 ①⑨');
  click('Bubble Format'); click('Restore Original'); expect(editor().value).toBe('Ab 19');
  expect(button('Restore Original').disabled).toBe(true);
});
test('word count, Unicode character count, reading time, and preview', () => {
  setupEditor(); fill('one\ttwo\n😀');
  const summary = screen.getByRole('region',{name:'Text statistics'});
  expect(within(summary).getByText('3',{selector:'dd'})).toBeTruthy();
  expect(within(summary).getByText('9',{selector:'dd'})).toBeTruthy();
  expect(within(summary).getByText('0 min 1 sec')).toBeTruthy();
  expect(document.querySelector('#preview-msg').textContent).toBe('one\ttwo\n😀');
});
test('sentence, paragraph and line counts', () => {
  setupEditor(); fill('First sentence. Second!\n\nThird?');
  const stats = Object.fromEntries([...document.querySelectorAll('.stats-grid .stat')].map(el=>[el.querySelector('dt').textContent,el.querySelector('dd').textContent]));
  expect(stats['Sentences (est.)']).toBe('3'); expect(stats.Paragraphs).toBe('2'); expect(stats.Lines).toBe('3');
});
test('extra spaces and empty lines are separate reversible operations', () => {
  setupEditor(); fill('  hello    world \n \n\tsecond  '); more();
  click('Remove Extra Spaces'); expect(editor().value).toBe('hello world\n\nsecond');
  click('Remove Empty Lines'); expect(editor().value).toBe('hello world\nsecond');
  click('Undo'); expect(editor().value).toBe('hello world\n\nsecond');
});
test('find and replace uses literal matching and supports empty replacement', () => {
  setupEditor(); fill('a.b a.b acb'); more(); click('Find & Replace');
  fireEvent.change(screen.getByLabelText('Find (case-sensitive)'), {target:{value:'a.b'}});
  fireEvent.change(screen.getByLabelText('Replace with'), {target:{value:'ok'}});
  click('Replace all'); expect(editor().value).toBe('ok ok acb');
  fireEvent.change(screen.getByLabelText('Find (case-sensitive)'), {target:{value:'ok'}});
  fireEvent.change(screen.getByLabelText('Replace with'), {target:{value:''}});
  click('Replace all'); expect(editor().value).toBe('  acb');
});
test('download creates text file with a temporary URL', () => {
  vi.useFakeTimers();
  const create = vi.fn().mockReturnValue('blob:test');
  const revoke = vi.fn();
  Object.defineProperty(URL,'createObjectURL',{configurable:true,value:create});
  Object.defineProperty(URL,'revokeObjectURL',{configurable:true,value:revoke});
  const clickLink = vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
  setupEditor(); fill('download'); more(); click('Download TXT');
  expect(create).toHaveBeenCalledWith(expect.any(Blob)); expect(clickLink).toHaveBeenCalled();
  act(()=>vi.advanceTimersByTime(1000)); expect(revoke).toHaveBeenCalledWith('blob:test');
});
test('optional saving persists draft and opt-out removes it', () => {
  let view = setupEditor(); fill('saved text');
  expect(localStorage.getItem('bhaveshapp.draft')).toBeNull();
  fireEvent.click(screen.getByLabelText('Save draft on this browser'));
  expect(localStorage.getItem('bhaveshapp.draft')).toBe('saved text');
  view.unmount(); view = setupEditor(); expect(editor().value).toBe('saved text');
  expect(screen.getByLabelText('Save draft on this browser').checked).toBe(true);
  fireEvent.click(screen.getByLabelText('Save draft on this browser'));
  expect(localStorage.getItem('bhaveshapp.draft')).toBeNull();
});
test('preview treats HTML input as plain text', () => {
  setupEditor(); fill('<img src=x onerror=alert(1)>');
  expect(document.querySelector('#preview-msg img')).toBeNull();
  expect(document.querySelector('#preview-msg').textContent).toBe('<img src=x onerror=alert(1)>');
});
test('dice locks overlapping rolls, updates score and reset', () => {
  vi.useFakeTimers(); vi.spyOn(Math,'random').mockReturnValue(.5);
  render(<DiceGame/>); click('Roll Dice'); expect(button('Roll Dice').disabled).toBe(true);
  fireEvent.click(button('Roll Dice')); act(()=>vi.advanceTimersByTime(1000));
  expect(screen.getByText('Last roll: 4')).toBeTruthy();
  expect(screen.getByText('Score').nextElementSibling.textContent).toBe('4');
  expect(screen.getByText('Rolls').nextElementSibling.textContent).toBe('1');
  click('Reset score'); expect(screen.getByText('Score').nextElementSibling.textContent).toBe('0');
  expect(button('Roll Dice').disabled).toBe(false);
});
test('dice reset cancels pending roll and unmount cleans timer', () => {
  vi.useFakeTimers(); const view = render(<DiceGame/>); click('Roll Dice'); click('Reset score');
  act(()=>vi.advanceTimersByTime(1000)); expect(screen.getByText('Score').nextElementSibling.textContent).toBe('0');
  click('Roll Dice'); view.unmount(); expect(vi.getTimerCount()).toBe(0);
});
test('dice produces min and max face with deterministic random values', () => {
  vi.useFakeTimers(); const random=vi.spyOn(Math,'random').mockReturnValueOnce(0).mockReturnValueOnce(.999);
  render(<DiceGame/>); click('Roll Dice'); act(()=>vi.advanceTimersByTime(1000)); expect(screen.getByText('Last roll: 1')).toBeTruthy();
  click('Roll Dice'); act(()=>vi.advanceTimersByTime(1000)); expect(screen.getByText('Last roll: 6')).toBeTruthy();
  expect(screen.getByText('Score').nextElementSibling.textContent).toBe('7'); expect(random).toHaveBeenCalledTimes(2);
});
test('theme applies globally, persists and reverses without intervals', () => {
  const spy = vi.spyOn(window,'setInterval'); const view=render(<App/>);
  click('Enable dark mode'); expect(document.documentElement.dataset.bsTheme).toBe('dark');
  expect(localStorage.getItem('bhaveshapp.theme')).toBe('dark');
  view.unmount(); render(<App/>); expect(document.documentElement.dataset.bsTheme).toBe('dark');
  click('Enable light mode'); expect(document.documentElement.dataset.bsTheme).toBe('light');
  expect(spy).not.toHaveBeenCalled();
});
test('hash links preserve text, undo history and dice score across navigation', async () => {
  render(<App/>); fill('draft'); fill('draft 2'); expect(screen.getByRole('link',{name:'Dice Game'}).getAttribute('href')).toBe('#dice');
  go('dice'); await screen.findByRole('heading',{name:'Dice Roll Game'});
  vi.useFakeTimers(); vi.spyOn(Math,'random').mockReturnValue(.5);
  click('Roll Dice'); act(()=>vi.advanceTimersByTime(1000));
  go('text'); expect(editor().value).toBe('draft 2'); click('Undo'); expect(editor().value).toBe('draft');
  go('dice'); expect(screen.getByText('Score').nextElementSibling.textContent).toBe('4');
});
test('about contains acknowledgements and safe external links', async () => {
  render(<App/>); go('about');
  await screen.findByRole('heading',{name:'About',exact:true});
  expect(screen.getByText(/grateful to my family/)).toBeTruthy();
  const external = [...document.querySelectorAll('a[target="_blank"]')];
  expect(external.length).toBe(3);
  expect(external.every(a=>a.rel==='noopener noreferrer')).toBe(true);
});
test('navigation menu toggles and closes when changing page', async () => {
  render(<App/>); const toggle=button('Toggle navigation');
  fireEvent.click(toggle); expect(toggle.getAttribute('aria-expanded')).toBe('true');
  go('about'); await screen.findByRole('heading',{name:'About',exact:true});
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
});
test('later alert is not dismissed by older timeout', () => {
  vi.useFakeTimers(); render(<App/>); fill('a'); click('UPPERCASE');
  act(()=>vi.advanceTimersByTime(2000)); click('lowercase');
  act(()=>vi.advanceTimersByTime(600)); expect(screen.getByText('Converted to lowercase.')).toBeTruthy();
  act(()=>vi.advanceTimersByTime(1900)); expect(screen.queryByText('Converted to lowercase.')).toBeNull();
});
