import { MAX_CHARS, SNIPPETS, KEYWORDS } from './snippets.js';
import { tokenize } from './highlight.js';
import { createSession, computeStats, isTooFast } from './engine.js';
import { settings, applyTheme, onSettingsChange, mountSettingsView } from './settings.js';
import { mountRankings, loadRankings } from './rankings.js';
import { mountResults, clearResult, showResult } from './results.js';
import { openAddSnippet, openSiteInfo, openTutorial, maybeShowTutorial } from './dialogs.js';

const languages = [['html','HTML','HT'],['css','CSS','CS'],['js','JavaScript','JS'],['python','Python','PY'],['c','C','C'],['cpp','C++','C+'],['csharp','C#','C#'],['java','Java','JV'],['custom','커스텀','CU']];
const $ = id => document.getElementById(id);
let lang = 'html';
let idx = 0;
let practiceMode = 'code';
let charMap = [];
let spans = [];
let session = createSession([], {});
let isRunning = false;
let startTime = null;
let timerInt = null;
let prevVisible = false;
let prevTimer = null;
let isComposing = false;
// 한글 조합 중 Tab은 조합 확정 뒤 처리
let pendingTab = false;
let settingsMounted = false;
let activePanelTab = 'results';
let lastSnippetName = '';

function editorActive() {
  // 설정 탭·대화상자 열림 중 입력 차단
  return !$('settingsTab').classList.contains('active') && !document.querySelector('.ov.show, .tut-ov.show');
}
function focusInput() { if (editorActive()) $('tin').focus(); }
function setBadge(type, hint) { $('badge').className = `badge ${type}`; $('badge').textContent = type.toUpperCase(); $('hint').textContent = hint; }
function stopTimer() { if (timerInt) clearInterval(timerInt); timerInt = null; }
function startGame() {
  startTime = Date.now();
  isRunning = true;
  setBadge('typing', '타이핑 중...');
  timerInt = setInterval(() => {
    const sec = Math.floor((Date.now() - startTime) / 1000);
    const stats = computeStats(session.totalTyped, session.errors, sec);
    $('sTime').textContent = sec;
    $('sWpm').textContent = stats.wpm;
    $('sKpm').textContent = stats.kpm;
    $('sAcc').textContent = stats.acc;
  }, 400);
}
function setSpan(i) {
  if (i < 0 || i >= charMap.length) return;
  const span = spans[i];
  if (!span) return;
  const typedIndex = session.typedIndex;
  const wrong = session.isWrong(i);
  const auto = session.isAuto(i);
  if (i < typedIndex) {
    span.className = `ch ${wrong ? 'bad' : 'ok'}`;
  } else if (i === typedIndex) {
    span.className = `ch cur${auto ? ' auto' : ''}`;
  } else {
    span.className = `ch${auto ? ' auto' : ''}`;
  }
  span.style.color = ((i < typedIndex && !wrong) || (i >= typedIndex && auto)) ? `var(--${charMap[i].cls})` : '';
}
function updateProgress() {
  const position = session.typedIndex;
  $('charCount').textContent = `${position} / ${session.length}`;
  $('sProg').textContent = session.length ? Math.round(position / session.length * 100) : 0;
  const cursor = spans[position];
  if (cursor) cursor.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function schedulePreview() { clearTimeout(prevTimer); prevTimer = setTimeout(doPreview, 200); }
function apply(changed) {
  if (!changed.length) return;
  // 완료 판정보다 타이머를 먼저 시작해 startTime 확보
  if (!isRunning) startGame();
  changed.forEach(setSpan);
  updateProgress();
  if (prevVisible) schedulePreview();
  if (session.finished) finishGame();
}
function finishGame() {
  isRunning = false;
  stopTimer();
  setBadge('done', '완료!');
  const sec = Math.max(1, Math.floor((Date.now() - (startTime ?? Date.now())) / 1000));
  const { wpm, kpm, acc } = computeStats(session.totalTyped, session.errors, sec);
  $('sTime').textContent = sec; $('sWpm').textContent = wpm; $('sKpm').textContent = kpm; $('sAcc').textContent = acc;
  showResult({ wpm, kpm, acc, sec, typed: session.totalTyped, errors: session.errors, mode: practiceMode, lang, snippet: lastSnippetName, cheat: isTooFast({ wpm, kpm, sec, typed: session.totalTyped }) });
  activePanelTab = 'results';
  $('panel').hidden = false;
  setPanelTab('results');
}
function setPanelTab(tab) {
  activePanelTab = tab;
  $('ptab-results').classList.toggle('active', tab === 'results');
  $('ptab-rankings').classList.toggle('active', tab === 'rankings');
  $('panel-results').hidden = tab !== 'results';
  $('panel-rankings').hidden = tab !== 'rankings';
}
function collapsePanel() { $('panel').hidden = true; }
function renderEditor(emptyMessage = '') {
  const ca = $('ca');
  const lnos = $('lnos');
  const codeMode = practiceMode === 'code';
  ca.className = `ca ${codeMode ? 'code' : 'word'}`;
  lnos.hidden = !codeMode;
  if (emptyMessage) {
    ca.textContent = emptyMessage;
    ca.classList.add('empty-state');
    spans = [];
    return;
  }
  ca.classList.remove('empty-state');
  let html = '';
  charMap.forEach((item, i) => {
    if (item.char === '\n') html += `<br data-i="${i}">`;
    else {
      const safe = item.char === '<' ? '&lt;' : item.char === '>' ? '&gt;' : item.char === '&' ? '&amp;' : item.char === '"' ? '&quot;' : item.char === ' ' && codeMode ? '\u00a0' : item.char;
      html += `<span data-i="${i}">${safe}</span>`;
    }
  });
  ca.innerHTML = html;
  spans = new Array(charMap.length).fill(null);
  ca.querySelectorAll('span[data-i]').forEach(span => { spans[Number(span.dataset.i)] = span; span.className = 'ch'; });
  if (spans[0]) spans[0].className = 'ch cur';
  if (codeMode) {
    const lineCount = charMap.filter(item => item.char === '\n').length + 1;
    lnos.innerHTML = Array.from({ length: lineCount }, (_, line) => `<div>${line + 1}</div>`).join('');
  }
}
function renderTree() {
  const tree = $('tree');
  tree.replaceChildren();
  languages.forEach(([id, label]) => {
    if (id === 'custom' && !SNIPPETS.custom.length) return;
    const folder = document.createElement('div');
    folder.setAttribute('role', 'button'); folder.tabIndex = 0;
    folder.className = 'tree-row folder-row';
    folder.dataset.lang = id;
    const icon = document.createElement('span'); icon.className = `icon ${lang === id ? 'i-folder-opened' : 'i-folder'}`;
    const text = document.createElement('span'); text.textContent = label;
    folder.append(icon, text);
    tree.append(folder);
    if (lang !== id) return;
    if (practiceMode === 'kw') {
      ['랜덤 30단어','랜덤 50단어','랜덤 80단어'].forEach((name, wordIndex) => {
        const row = document.createElement('div'); row.setAttribute('role', 'button'); row.tabIndex = 0; row.className = `tree-row child-row${idx === wordIndex ? ' selected' : ''}`; row.dataset.index = wordIndex;
        row.innerHTML = '<span class="icon i-file"></span>';
        const labelNode = document.createElement('span'); labelNode.textContent = name; row.append(labelNode); tree.append(row);
      });
    } else {
      (SNIPPETS[id] || []).forEach((snippet, snippetIndex) => {
        const row = document.createElement('div'); row.setAttribute('role', 'button'); row.tabIndex = 0; row.className = `tree-row child-row${idx === snippetIndex ? ' selected' : ''}`; row.dataset.index = snippetIndex;
        const iconNode = document.createElement('span'); iconNode.className = 'icon i-file';
        const file = document.createElement('span'); file.className = 'tree-file'; file.textContent = snippet.file;
        const name = document.createElement('span'); name.className = 'tree-description'; name.textContent = snippet.name;
        row.append(iconNode, file, name);
        if (snippet._custom) {
          const trash = document.createElement('button'); trash.type = 'button'; trash.className = 'tree-trash'; trash.title = '삭제'; trash.setAttribute('aria-label', `${snippet.name} 삭제`); trash.innerHTML = '<span class="icon i-trash"></span>';
          trash.addEventListener('click', event => { event.stopPropagation(); delSnippet(snippetIndex); }); row.append(trash);
        }
        tree.append(row);
      });
    }
  });
  const currentLabel = languages.find(item => item[0] === lang)?.[1] || lang;
  const crumbs = $('sbCrumbs');
  crumbs.replaceChildren();
  const separator = document.createElement('span'); separator.className = 'icon i-chevron-right'; separator.setAttribute('aria-hidden', 'true');
  const file = document.createElement('span'); file.textContent = $('fileTabName').textContent;
  crumbs.append(document.createTextNode(currentLabel), separator, file);
  $('prevBtn').hidden = !(lang === 'html' && practiceMode === 'code');
  if ($('prevBtn').hidden) hidePreview();
}
function load() {
  stopTimer();
  isRunning = false;
  startTime = null;
  pendingTab = false;
  clearResult();
  if (activePanelTab === 'results') collapsePanel();
  $('warnChip').hidden = true;
  if (lang === 'custom' && !SNIPPETS.custom.length) { lang = 'html'; idx = 0; }
  let code = '';
  let filename = '';
  let emptyMessage = '';
  if (practiceMode === 'kw') {
    const counts = [30, 50, 80];
    const count = counts[idx] || 30;
    const source = [...(KEYWORDS[lang] || [])];
    if (!source.length) emptyMessage = '이 언어는 단어 연습을 지원하지 않습니다.';
    else {
      while (source.length < count) source.push(...(KEYWORDS[lang] || []));
      code = source.sort(() => Math.random() - 0.5).slice(0, count).join(' ');
      filename = `${lang}_keywords.txt`;
    }
  } else {
    const snippets = SNIPPETS[lang] || [];
    if (!snippets.length) emptyMessage = '스니펫 없음. 추가해보세요!';
    else {
      if (idx >= snippets.length) idx = 0;
      const snippet = snippets[idx];
      code = snippet.code;
      filename = snippet.file || snippet.name;
      lastSnippetName = snippet.name;
      if (code.length > MAX_CHARS) { code = code.slice(0, MAX_CHARS); $('warnChip').hidden = false; }
    }
  }
  charMap = tokenize(code, lang);
  session = createSession(charMap, { codeMode: practiceMode === 'code', autoCloseBrackets: settings.autoCloseBrackets, autoCloseQuotes: settings.autoCloseQuotes, tabOut: settings.tabOut, autoIndent: settings.autoIndent });
  $('fileTabName').textContent = filename || '—';
  $('titleFile').textContent = `COTYPE — ${filename || '—'}`;
  const currentLabel = languages.find(item => item[0] === lang)?.[1] || lang;
  $('crumbLang').textContent = currentLabel;
  $('crumbFile').textContent = filename || '—';
  $('previewFile').textContent = filename || '—';
  $('langBadge').textContent = languages.find(item => item[0] === lang)?.[2] || 'CU';
  $('langBadge').className = `lang-badge lang-${lang}`;
  $('tbMode').textContent = practiceMode === 'code' ? '코드' : '단어';
  $('sLang').textContent = currentLabel;
  $('sWpm').textContent = '0'; $('sKpm').textContent = '0'; $('sAcc').textContent = '100'; $('sTime').textContent = '0'; $('sProg').textContent = '0';
  setBadge('idle', '클릭하거나 아무 키나 눌러 시작하세요');
  renderEditor(emptyMessage);
  $('charCount').textContent = `0 / ${charMap.length}`;
  renderTree();
  if (prevVisible && lang === 'html') setPreview('');
}
function selectLang(value) { lang = value; idx = 0; if (lang !== 'html') hidePreview(); load(); }
function setMode(mode) { practiceMode = mode; idx = 0; $('mode-code').classList.toggle('active', mode === 'code'); $('mode-kw').classList.toggle('active', mode === 'kw'); if (mode === 'kw') hidePreview(); load(); }
function nextSnippet() { idx = practiceMode === 'kw' ? (idx + 1) % 3 : (idx + 1) % Math.max(1, (SNIPPETS[lang] || []).length); load(); }
function delSnippet(index) {
  if (!confirm('삭제할까요?')) return;
  SNIPPETS[lang].splice(index, 1);
  if (idx >= SNIPPETS[lang].length) idx = Math.max(0, SNIPPETS[lang].length - 1);
  saveLS(); load();
}
function saveLS() {
  try { const data = {}; Object.keys(SNIPPETS).forEach(key => { data[key] = SNIPPETS[key].filter(item => item._custom); }); localStorage.setItem('ct_v4', JSON.stringify(data)); } catch (_) {}
}
function loadLS() {
  try {
    const raw = localStorage.getItem('ct_v4'); if (!raw) return;
    const data = JSON.parse(raw);
    Object.keys(data).forEach(key => { if (SNIPPETS[key]) data[key].forEach(item => { if (!SNIPPETS[key].find(existing => existing.name === item.name && existing._custom)) SNIPPETS[key].push(item); }); });
  } catch (_) {}
}
function togglePreview() { showEditor(); prevVisible = !prevVisible; $('prevPanel').hidden = !prevVisible; $('prevBtn').classList.toggle('active', prevVisible); if (prevVisible) schedulePreview(); }
function hidePreview() { prevVisible = false; $('prevPanel').hidden = true; $('prevBtn').classList.remove('active'); }
function doPreview() { setPreview(charMap.slice(0, session.typedIndex).map(item => item.char).join('')); }
function setPreview(html) {
  const safe = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script\s*>/gi, '').replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, '').replace(/\bjavascript\s*:/gi, 'blocked:');
  try { $('prevFrame').srcdoc = safe; } catch (_) {}
}
function openSettings() {
  pendingTab = false;
  $('tin').blur();
  $('settingsTab').hidden = false;
  $('settingsTab').classList.add('active'); $('fileTab').classList.remove('active');
  $('editorSplit').hidden = true; $('crumbs').hidden = true; $('settingsView').hidden = false;
  if (!settingsMounted) { mountSettingsView($('settingsView')); settingsMounted = true; }
}
function showEditor() {
  $('settingsTab').hidden = true; $('settingsTab').classList.remove('active'); $('fileTab').classList.add('active');
  $('editorSplit').hidden = false; $('crumbs').hidden = false; $('settingsView').hidden = true;
}
function closeSettings() { showEditor(); focusInput(); }
function showRankings() { openPanel('rankings'); loadRankings(); }
function openPanel(tab) { $('panel').hidden = false; setPanelTab(tab); }
function addSnippet(langValue, snippet) { showEditor(); SNIPPETS[langValue].push(snippet); saveLS(); lang = langValue; idx = SNIPPETS[langValue].length - 1; practiceMode = 'code'; $('mode-code').classList.add('active'); $('mode-kw').classList.remove('active'); load(); }

const tin = $('tin');
tin.addEventListener('compositionstart', () => { if (!editorActive()) { pendingTab = false; tin.value = ''; return; } isComposing = true; });
tin.addEventListener('compositionend', event => {
  if (!editorActive()) { pendingTab = false; tin.value = ''; isComposing = false; return; }
  isComposing = false; tin.value = '';
  if (event.data) for (const ch of event.data) apply(session.type(ch));
  if (pendingTab) { pendingTab = false; apply(session.tab()); }
});
tin.addEventListener('input', () => {
  if (!editorActive()) { pendingTab = false; tin.value = ''; return; }
  if (isComposing) return;
  const value = tin.value; tin.value = '';
  for (const ch of value) apply(session.type(ch));
});
tin.addEventListener('keydown', event => {
  if (!editorActive()) { pendingTab = false; tin.value = ''; return; }
  const isTab = event.key === 'Tab' || event.code === 'Tab' || event.keyCode === 9;
  if (isTab) {
    event.preventDefault();
    if (isComposing || event.isComposing || event.keyCode === 229) { pendingTab = true; return; }
    tin.value = ''; apply(session.tab()); return;
  }
  if (isComposing) return;
  if (event.key === 'Backspace') { event.preventDefault(); tin.value = ''; apply(session.backspace()); return; }
  if (event.key === 'Delete') { event.preventDefault(); return; }
  if (event.key === 'Enter') { event.preventDefault(); tin.value = ''; apply(session.type('\n')); return; }
  if (event.key === 'Escape' || (event.altKey && ['r','R'].includes(event.key))) { event.preventDefault(); load(); return; }
  if (event.altKey && ['n','N'].includes(event.key)) { event.preventDefault(); nextSnippet(); return; }
  if (event.ctrlKey && ['s','a','z','y','v','c','x'].includes(event.key.toLowerCase())) event.preventDefault();
});
for (const eventName of ['paste','copy','cut']) tin.addEventListener(eventName, event => event.preventDefault());
document.addEventListener('keydown', event => {
  const tag = (event.target.tagName || '').toLowerCase();
  const isUserInput = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.isContentEditable;
  if (isUserInput) return;
  if (event.altKey && ['r','R','n','N'].includes(event.key)) { event.preventDefault(); if (['r','R'].includes(event.key)) load(); else nextSnippet(); return; }
  if (!editorActive()) { pendingTab = false; return; }
  const target = event.target;
  if (target.closest('button, a, [role="button"], #panel, #settingsView') || ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(event.key)) return;
  if (target !== tin && !event.ctrlKey && !event.metaKey && !event.altKey && !['F1','F5','F12','Tab'].includes(event.key)) focusInput();
});
$('editorArea').addEventListener('click', focusInput);
$('editorArea').addEventListener('contextmenu', event => event.preventDefault());

function activateTreeRow(row) {
  showEditor();
  if (row.classList.contains('folder-row')) selectLang(row.dataset.lang);
  else { idx = Number(row.dataset.index); load(); }
}
$('tree').addEventListener('click', event => {
  const row = event.target.closest('.tree-row'); if (!row) return;
  if (event.target.closest('.tree-trash')) return;
  activateTreeRow(row);
});
$('tree').addEventListener('keydown', event => {
  const row = event.target.closest('.tree-row');
  if (row && event.target === row && ['Enter', ' '].includes(event.key)) { event.preventDefault(); activateTreeRow(row); }
});
$('mode-code').addEventListener('click', () => setMode('code'));
$('mode-kw').addEventListener('click', () => setMode('kw'));
$('explorerBtn').addEventListener('click', () => { $('sidebar').hidden = !$('sidebar').hidden; $('explorerBtn').classList.toggle('active', !$('sidebar').hidden); });
$('rankingBtn').addEventListener('click', showRankings);
$('tutorialBtn').addEventListener('click', () => { pendingTab = false; tin.blur(); openTutorial({ onClose: () => setTimeout(focusInput, 100) }); });
$('infoBtn').addEventListener('click', () => { pendingTab = false; tin.blur(); openSiteInfo({ onClose: () => setTimeout(focusInput, 100) }); });
$('settingsBtn').addEventListener('click', openSettings);
$('closeSettings').addEventListener('click', closeSettings);
$('fileTab').addEventListener('click', closeSettings);
$('addBtn').addEventListener('click', () => { pendingTab = false; tin.blur(); openAddSnippet({ lang, onSave: addSnippet, onClose: () => setTimeout(focusInput, 100) }); });
$('prevBtn').addEventListener('click', togglePreview);
$('ptab-results').addEventListener('click', () => setPanelTab('results'));
$('ptab-rankings').addEventListener('click', showRankings);
$('panelClose').addEventListener('click', collapsePanel);
onSettingsChange(key => { if (key !== 'theme') load(); });

applyTheme();
mountResults($('panel-results'), { onRetry: () => { showEditor(); load(); collapsePanel(); focusInput(); }, onShowRankings: showRankings });
mountRankings($('panel-rankings'));
loadLS();
load();
maybeShowTutorial({ onClose: () => setTimeout(focusInput, 100) });
