import { submitRanking } from './rankings.js';

let view;

export function mountResults(el, { onRetry, onShowRankings }) {
  const empty = document.createElement('p');
  empty.className = 'rs-empty';
  empty.textContent = '연습을 완료하면 결과가 여기에 표시됩니다.';

  const summary = document.createElement('section');
  summary.className = 'rs-summary';
  const title = document.createElement('h2');
  title.className = 'rs-title';
  const wpm = document.createElement('div');
  wpm.className = 'rs-wpm';
  const unit = document.createElement('div');
  unit.className = 'rs-unit';
  const kpm = document.createElement('span');
  unit.append('WPM  |  타수 ', kpm, '/분');
  const grade = document.createElement('div');
  grade.className = 'rs-grade';
  const cheat = document.createElement('div');
  cheat.className = 'rs-cheat';
  const cheatIcon = document.createElement('span');
  cheatIcon.className = 'icon i-warning';
  cheatIcon.setAttribute('aria-hidden', 'true');
  cheat.append(cheatIcon, document.createTextNode('비정상적인 속도 감지 — 랭킹 등록이 제한됩니다.'));
  const grid = document.createElement('div');
  grid.className = 'rs-grid';
  const stats = {};
  [['acc', '정확도'], ['time', '소요시간'], ['chars', '입력 글자수'], ['errors', '오타 수']].forEach(([key, label]) => {
    const cell = document.createElement('div');
    cell.className = 'rs-cell';
    const value = document.createElement('div');
    value.className = 'rs-value';
    const caption = document.createElement('div');
    caption.className = 'rs-label';
    caption.textContent = label;
    cell.append(value, caption);
    grid.append(cell);
    stats[key] = value;
  });

  const actions = document.createElement('div');
  actions.className = 'rs-actions';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'btn secondary';
  const retryIcon = document.createElement('span');
  retryIcon.className = 'icon i-refresh';
  retryIcon.setAttribute('aria-hidden', 'true');
  retry.append(retryIcon, document.createTextNode('다시 도전'));
  retry.addEventListener('click', () => onRetry());
  const register = document.createElement('button');
  register.type = 'button';
  register.className = 'btn';
  const registerIcon = document.createElement('span');
  registerIcon.className = 'icon i-trophy';
  registerIcon.setAttribute('aria-hidden', 'true');
  register.append(registerIcon, document.createTextNode('랭킹 등록'));
  actions.append(retry, register);

  const nickArea = document.createElement('section');
  nickArea.className = 'rs-nickname';
  const form = document.createElement('div');
  form.className = 'rs-nick-form';
  const label = document.createElement('label');
  label.className = 'rs-nick-label';
  label.textContent = '닉네임';
  const input = document.createElement('input');
  input.className = 'input';
  input.type = 'text';
  input.placeholder = '2~20자, 한글/영문/숫자 가능';
  input.maxLength = 20;
  const note = document.createElement('div');
  note.className = 'rs-note';
  note.textContent = '닉네임은 공개적으로 표시됩니다.';
  const nickActions = document.createElement('div');
  nickActions.className = 'rs-nick-actions';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'btn secondary';
  cancel.textContent = '취소';
  cancel.addEventListener('click', () => {
    form.hidden = true;
    actions.hidden = false;
    input.value = '';
  });
  const submit = document.createElement('button');
  submit.type = 'button';
  submit.className = 'btn';
  submit.textContent = '등록';
  nickActions.append(cancel, submit);
  form.append(label, input, note, nickActions);

  const confirm = document.createElement('div');
  confirm.className = 'rs-confirm';
  const rank = document.createElement('div');
  rank.className = 'rs-rank';
  const rankLabel = document.createElement('small');
  rankLabel.className = 'rs-rank-label';
  const message = document.createElement('p');
  message.className = 'rs-confirm-message';
  const confirmActions = document.createElement('div');
  confirmActions.className = 'rs-confirm-actions';
  const showRankings = document.createElement('button');
  showRankings.type = 'button';
  showRankings.className = 'btn';
  showRankings.textContent = '랭킹 보기';
  showRankings.addEventListener('click', () => onShowRankings());
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'btn secondary';
  close.textContent = '닫기';
  close.addEventListener('click', () => {
    confirm.hidden = true;
    summary.hidden = false;
    actions.hidden = false;
  });
  confirmActions.append(showRankings, close);
  confirm.append(rank, rankLabel, message, confirmActions);
  nickArea.append(form, confirm);

  summary.append(title, wpm, unit, cheat, grade, grid, actions, nickArea);
  register.addEventListener('click', () => {
    actions.hidden = true;
    form.hidden = false;
    confirm.hidden = true;
    input.value = '';
    input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) submit.click();
  });
  submit.addEventListener('click', async () => {
    const nickname = input.value.trim();
    if (!nickname || nickname.length < 2) { alert('닉네임은 2자 이상이어야 합니다.'); return; }
    if (nickname.length > 20) { alert('닉네임은 20자 이하여야 합니다.'); return; }
    if (submit.disabled) return;
    submit.textContent = '등록 중...';
    submit.disabled = true;
    try {
      const result = await submitRanking({
        nickname,
        wpm: view.result.wpm,
        accuracy: view.result.acc,
        lang: view.result.lang,
        mode: view.result.mode,
        snippet: view.result.snippet,
      });
      rank.textContent = result.rank ? `${result.rank}위` : '–';
      rankLabel.textContent = `${view.result.mode === 'code' ? '코드' : '단어'} 연습 랭킹 (${view.result.lang.toUpperCase()})`;
      message.textContent = `닉네임: ${nickname} / WPM: ${view.result.wpm} / 정확도: ${view.result.acc}%`;
      form.hidden = true;
      confirm.hidden = false;
      register.hidden = true;
    } catch (error) {
      alert(error.message);
    } finally {
      submit.textContent = '등록';
      submit.disabled = false;
    }
  });

  el.replaceChildren(empty, summary);
  view = { empty, summary, title, wpm, kpm, grade, cheat, stats, actions, register, form, input, submit, confirm };
  clearResult();
}

export function clearResult() {
  if (!view) return;
  view.summary.hidden = true;
  view.empty.hidden = false;
  view.form.hidden = true;
  view.confirm.hidden = true;
  view.actions.hidden = false;
}

export function showResult(result) {
  if (!view) return;
  view.result = result;
  view.empty.hidden = true;
  view.summary.hidden = false;
  view.title.textContent = result.mode === 'kw' ? '단어 연습 결과' : '코드 연습 결과';
  view.wpm.textContent = result.wpm;
  view.kpm.textContent = result.kpm;
  view.stats.acc.textContent = `${result.acc}%`;
  view.stats.time.textContent = `${result.sec}s`;
  view.stats.chars.textContent = result.typed;
  view.stats.errors.textContent = result.errors;
  const grades = [[80, 'MASTER', 'master', 'trophy'], [50, 'ADVANCED', 'advanced', 'symbol-event'], [25, 'INTERMEDIATE', 'intermediate', 'triangle-up'], [0, 'BEGINNER', 'beginner', 'circle-large']];
  const [, label, color, iconName] = grades.find(([minimum]) => result.wpm >= minimum);
  const gradeIcon = document.createElement('span');
  gradeIcon.className = `icon i-${iconName}`;
  gradeIcon.setAttribute('aria-hidden', 'true');
  view.grade.replaceChildren(gradeIcon, document.createTextNode(label));
  view.grade.className = `rs-grade rs-g-${color}`;
  view.cheat.hidden = !result.cheat;
  view.register.hidden = Boolean(result.cheat);
  view.actions.hidden = false;
  view.form.hidden = true;
  view.confirm.hidden = true;
  view.input.value = '';
  view.submit.textContent = '등록';
  view.submit.disabled = false;
}
