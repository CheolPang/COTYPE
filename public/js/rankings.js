const langLabel = { html: 'HTML', css: 'CSS', js: 'JS', python: 'Python', c: 'C', cpp: 'C++', csharp: 'C#', java: 'Java', custom: '커스텀' };
const modeLabel = { code: '코드', kw: '단어' };
const medalCls = ['gold', 'silver', 'bronze'];
let langFilter;
let modeFilter;
let tableWrap;

export function mountRankings(el) {
  const filters = document.createElement('div');
  filters.className = 'rk-filters';
  langFilter = makeSelect([
    ['', '전체 언어'], ['html', 'HTML'], ['css', 'CSS'], ['js', 'JavaScript'], ['python', 'Python'],
    ['c', 'C 언어'], ['cpp', 'C++'], ['csharp', 'C#'], ['java', 'Java'], ['custom', '커스텀'],
  ]);
  modeFilter = makeSelect([['', '전체 모드'], ['code', '코드 연습'], ['kw', '단어 연습']]);
  const refresh = document.createElement('button');
  refresh.type = 'button';
  refresh.className = 'btn secondary';
  const refreshIcon = document.createElement('span');
  refreshIcon.className = 'icon i-refresh';
  refreshIcon.setAttribute('aria-hidden', 'true');
  refresh.append(refreshIcon, document.createTextNode('새로고침'));
  refresh.addEventListener('click', loadRankings);
  langFilter.addEventListener('change', loadRankings);
  modeFilter.addEventListener('change', loadRankings);
  filters.append(langFilter, modeFilter, refresh);

  tableWrap = document.createElement('div');
  tableWrap.className = 'rk-table-wrap';
  tableWrap.append(status('불러오는 중...'));
  el.replaceChildren(filters, tableWrap);
}

function makeSelect(options) {
  const select = document.createElement('select');
  select.className = 'input';
  options.forEach(([value, label]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.append(option);
  });
  return select;
}

function status(text, iconName) {
  const message = document.createElement('div');
  message.className = 'rk-status';
  if (iconName) {
    const icon = document.createElement('span');
    icon.className = `icon i-${iconName}`;
    icon.setAttribute('aria-hidden', 'true');
    message.append(icon);
  }
  message.append(document.createTextNode(text));
  return message;
}

export async function loadRankings() {
  if (!tableWrap) return;
  tableWrap.replaceChildren(status('불러오는 중...'));
  try {
    const params = new URLSearchParams({ limit: '50' });
    if (langFilter?.value) params.set('lang', langFilter.value);
    if (modeFilter?.value) params.set('mode', modeFilter.value);
    const res = await fetch('/api/rankings?' + params);
    const json = await res.json();
    renderRankTable(json.data || []);
  } catch {
    tableWrap.replaceChildren(status('서버에 연결할 수 없습니다.', 'warning'));
  }
}

function renderRankTable(rows) {
  if (!rows.length) {
    tableWrap.replaceChildren(status('아직 랭킹이 없습니다. 첫 번째로 등록해보세요!'));
    return;
  }
  let html = `<table class="rk-table">
<thead><tr>
  <th>순위</th><th>닉네임</th><th>WPM</th><th>정확도</th>
  <th>언어</th><th>모드</th><th>날짜</th>
</tr></thead><tbody>`;

  rows.forEach((r, i) => {
    const mc = medalCls[i] || '';
    const date = r.created_at ? r.created_at.slice(0, 10) : '';
    html += `<tr>
      <td class="rk-num">${mc ? `<span class="icon i-trophy rk-medal ${mc}" role="img" aria-label="${i + 1}위"></span>` : i + 1}</td>
      <td class="rk-nick" title="${esc(r.nickname)}">${esc(r.nickname)}</td>
      <td class="rk-wpm">${esc(r.wpm)}</td>
      <td class="rk-acc">${esc(r.accuracy)}%</td>
      <td class="rk-lang">${esc(langLabel[r.lang] || r.lang)}</td>
      <td class="rk-lang">${esc(modeLabel[r.mode] || r.mode)}</td>
      <td class="rk-date">${esc(date)}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  tableWrap.innerHTML = html;
}

function esc(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function submitRanking(payload) {
  let res;
  let json;
  try {
    res = await fetch('/api/rankings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: payload.nickname,
        wpm: payload.wpm,
        accuracy: payload.accuracy,
        lang: payload.lang,
        mode: payload.mode,
        snippet: payload.snippet,
      }),
    });
    json = await res.json();
  } catch {
    throw new Error('서버에 연결할 수 없습니다. 서버가 실행 중인지 확인하세요.');
  }
  if (!res.ok || json.error) throw new Error('오류: ' + (json.error || '알 수 없는 오류'));
  return { rank: json.rank };
}
