import { MAX_CHARS } from './snippets.js';

let tutIdx = 0;
const TUT_TOTAL = 5;
let addOnSave = () => {};
let addOnClose = () => {};
let closeInfo = () => {};
let closeTutorial = () => {};

const addModal = document.getElementById('addModal');
const addName = document.getElementById('addName');
const addCode = document.getElementById('addCode');
const pickName = document.getElementById('filePickName');
const addLanguage = document.getElementById('addLang');
const codeWarning = document.getElementById('codeWarn');

function closeAdd() { addModal.classList.remove('show'); addOnClose?.(); }
function switchTab(tab) {
  ['direct', 'file'].forEach(value => {
    document.getElementById(`tab-${value}-btn`).classList.toggle('active', value === tab);
    document.getElementById(`tab-${value}`).classList.toggle('show', value === tab);
  });
}
function checkLen() { codeWarning.hidden = addCode.value.length <= MAX_CHARS; }
function onFilePick(event) {
  const file = event.target.files[0];
  if (!file) return;
  const icon = document.createElement('span');
  icon.className = 'icon i-file';
  icon.setAttribute('aria-hidden', 'true');
  const fileName = document.createElement('span');
  fileName.textContent = file.name;
  pickName.replaceChildren(icon, fileName);
  const ext = file.name.split('.').pop().toLowerCase();
  const map = { html: 'html', htm: 'html', css: 'css', js: 'js', ts: 'js', jsx: 'js', py: 'python', c: 'c', cpp: 'cpp', h: 'cpp', cs: 'csharp', java: 'java' };
  if (map[ext]) addLanguage.value = map[ext];
  if (!addName.value) addName.value = file.name;
  const reader = new FileReader();
  reader.onload = result => { addCode.value = result.target.result; checkLen(); switchTab('direct'); };
  reader.readAsText(file, 'utf-8');
}
function save() {
  const targetLang = addLanguage.value;
  const snippetName = addName.value.trim();
  let snippetCode = addCode.value;
  if (!snippetName) { alert('스니펫 이름을 입력해주세요!'); return; }
  if (!snippetCode.trim()) { alert('코드를 입력해주세요!'); return; }
  if (snippetCode.length > MAX_CHARS) snippetCode = snippetCode.slice(0, MAX_CHARS);
  const extMap = { html: 'html', css: 'css', js: 'js', python: 'py', c: 'c', cpp: 'cpp', csharp: 'cs', java: 'java', custom: 'txt' };
  addOnSave(targetLang, { name: snippetName, file: snippetName.replace(/\s+/g, '_').toLowerCase() + '.' + (extMap[targetLang] || 'txt'), code: snippetCode, _custom: true });
  closeAdd();
}

export function openAddSnippet({ lang, onSave, onClose }) {
  addOnSave = onSave;
  addOnClose = onClose;
  addModal.classList.add('show');
  addName.value = '';
  addCode.value = '';
  document.getElementById('filePick').value = '';
  pickName.replaceChildren();
  addLanguage.value = lang;
  codeWarning.hidden = true;
  switchTab('direct');
}

export function openSiteInfo({ onClose }) {
  const overlay = document.getElementById('siteInfoOv');
  const close = () => { overlay.classList.remove('show'); onClose?.(); };
  document.getElementById('siteYear').textContent = new Date().getFullYear();
  overlay.classList.add('show');
  closeInfo = close;
}

export function openTutorial({ onClose }) {
  const overlay = document.getElementById('tutOv');
  tutIdx = 0;
  tutRender();
  overlay.classList.add('show');
  closeTutorial = () => {
    overlay.classList.remove('show');
    try { localStorage.setItem('ct_tutdone', '1'); } catch (_) {}
    onClose?.();
  };
}

export function maybeShowTutorial({ onClose }) {
  try {
    if (!localStorage.getItem('ct_tutdone')) openTutorial({ onClose });
    else setTimeout(onClose, 300);
  } catch (_) { setTimeout(onClose, 300); }
}

function tutGo(index) { tutIdx = Math.max(0, Math.min(TUT_TOTAL - 1, index)); tutRender(); }
function tutStep(direction) { tutGo(tutIdx + direction); }
function tutRender() {
  for (let index = 0; index < TUT_TOTAL; index++) {
    document.getElementById(`tut-${index}`).classList.toggle('active', index === tutIdx);
  }
  document.querySelectorAll('.tut-tab').forEach((tab, index) => tab.classList.toggle('active', index === tutIdx));
  document.querySelectorAll('.tut-dot').forEach((dot, index) => dot.classList.toggle('active', index === tutIdx));
  const last = tutIdx === TUT_TOTAL - 1;
  document.getElementById('tutPrev').hidden = tutIdx === 0;
  document.getElementById('tutNext').hidden = last;
  document.getElementById('tutStart').hidden = !last;
  document.getElementById('tutSkip').hidden = last;
  document.querySelector('.tut-body').scrollTop = 0;
}


document.getElementById('addClose').addEventListener('click', closeAdd);
document.getElementById('addCancel').addEventListener('click', closeAdd);
document.getElementById('tab-direct-btn').addEventListener('click', () => switchTab('direct'));
document.getElementById('tab-file-btn').addEventListener('click', () => switchTab('file'));
document.getElementById('addCode').addEventListener('input', checkLen);
document.getElementById('filePick').addEventListener('change', onFilePick);
const fileDrop = document.getElementById('fileDrop');
fileDrop.addEventListener('click', event => {
  if (event.target !== document.getElementById('filePick')) document.getElementById('filePick').click();
});
fileDrop.addEventListener('keydown', event => {
  if (event.target === fileDrop && ['Enter', ' '].includes(event.key)) {
    event.preventDefault();
    document.getElementById('filePick').click();
  }
});
document.getElementById('addSave').addEventListener('click', save);
addModal.addEventListener('click', event => { if (event.target === addModal) closeAdd(); });
const siteInfoOverlay = document.getElementById('siteInfoOv');
document.getElementById('siteInfoClose').addEventListener('click', () => closeInfo());
siteInfoOverlay.addEventListener('click', event => { if (event.target === siteInfoOverlay) closeInfo(); });
document.querySelectorAll('.tut-tab').forEach((tab, index) => tab.addEventListener('click', () => tutGo(index)));
document.querySelectorAll('.tut-dot').forEach((dot, index) => dot.addEventListener('click', () => tutGo(index)));
document.getElementById('tutPrev').addEventListener('click', () => tutStep(-1));
document.getElementById('tutNext').addEventListener('click', () => tutStep(1));
document.getElementById('tutStart').addEventListener('click', () => closeTutorial());
document.getElementById('tutSkip').addEventListener('click', () => closeTutorial());
