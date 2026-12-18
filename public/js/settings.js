export const THEMES = [
  { id: 'vscode-dark', label: 'VS Code Dark Modern 스타일' },
  { id: 'jb-islands-dark', label: 'JetBrains Islands Dark 스타일' },
  { id: 'vscode-light', label: 'VS Code Light Modern 스타일' },
];

const DEFAULTS = {
  theme: 'vscode-dark',
  autoCloseBrackets: true,
  autoCloseQuotes: true,
  tabOut: true,
  autoIndent: false,
};
const flags = Object.keys(DEFAULTS).filter(key => key !== 'theme');
const listeners = new Set();

function readSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem('ct_settings'));
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return { ...DEFAULTS };
    return {
      theme: THEMES.some(theme => theme.id === stored.theme) ? stored.theme : DEFAULTS.theme,
      ...Object.fromEntries(flags.map(key => [key, typeof stored[key] === 'boolean' ? stored[key] : DEFAULTS[key]])),
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export const settings = readSettings();

export function applyTheme() {
  document.documentElement.dataset.theme = settings.theme;
}

export function setSetting(key, value) {
  if (key === 'theme') {
    if (!THEMES.some(theme => theme.id === value)) return;
  } else if (!flags.includes(key) || typeof value !== 'boolean') {
    return;
  }

  settings[key] = value;
  try {
    localStorage.setItem('ct_settings', JSON.stringify(settings));
  } catch {}
  if (key === 'theme') applyTheme();
  listeners.forEach(listener => listener(key, value));
}

export function onSettingsChange(fn) {
  listeners.add(fn);
}

export function mountSettingsView(el) {
  const root = document.createElement('div');
  root.className = 'sv-view';
  const search = document.createElement('input');
  search.className = 'input sv-search';
  search.type = 'search';
  search.placeholder = '설정 검색';
  root.append(search);

  const layout = document.createElement('div');
  layout.className = 'sv-layout';
  const categories = document.createElement('nav');
  categories.className = 'sv-categories';
  const content = document.createElement('div');
  content.className = 'sv-content';
  layout.append(categories, content);
  root.append(layout);

  const sections = [];
  const rows = [];
  const definitions = [
    {
      category: '모양',
      rows: [{ title: '색 테마', description: '화면 전체의 색과 모양을 바꿉니다.', key: 'theme' }],
    },
    {
      category: '에디터',
      note: '코드 모드에서만 동작합니다. 자동으로 채워진 글자는 진행률에만 반영되고 WPM·정확도에는 들어가지 않습니다. 설정을 바꾸면 현재 연습이 처음부터 다시 시작됩니다.',
      rows: [
        { title: '괄호 자동 닫기', description: '( [ { 를 입력하면 짝이 되는 닫는 괄호를 미리 채웁니다. 채워진 괄호는 그대로 입력하거나 Tab으로 넘어갈 수 있습니다.', key: 'autoCloseBrackets' },
        { title: '따옴표 자동 닫기', description: '문자열을 여는 \' " ` 를 입력하면 닫는 따옴표를 미리 채웁니다.', key: 'autoCloseQuotes' },
        { title: 'Tab으로 괄호 빠져나가기', description: '커서 바로 뒤가 자동으로 채워진 괄호나 따옴표면 Tab으로 건너뜁니다. 그 밖에는 Tab이 원래대로 들여쓰기를 입력합니다.', key: 'tabOut' },
        { title: 'Enter 자동 들여쓰기', description: 'Enter를 누르면 다음 줄의 들여쓰기를 자동으로 채웁니다.', key: 'autoIndent' },
      ],
    },
    {
      category: '키보드 단축키',
      shortcuts: [
        ['Tab', '들여쓰기 (다음 공백 자동 입력)'],
        ['Tab', '괄호 빠져나가기 (설정을 켠 경우)'],
        ['Enter', '줄바꿈 입력'],
        ['Backspace', '한 글자 수정'],
        ['Esc', '처음부터 다시 시작'],
        ['Alt+R', '재시작'],
        ['Alt+N', '다음 스니펫'],
      ],
    },
  ];

  definitions.forEach(definition => {
    const section = document.createElement('section');
    section.className = 'sv-section';
    const heading = document.createElement('h2');
    heading.className = 'sv-heading';
    heading.textContent = definition.category;
    section.append(heading);
    categories.append(makeCategory(definition.category, section));

    if (definition.shortcuts) {
      definition.shortcuts.forEach(([key, description]) => {
        const row = document.createElement('div');
        row.className = 'sv-shortcut';
        const kbd = document.createElement('span');
        kbd.className = 'kbd';
        kbd.textContent = key;
        const text = document.createElement('span');
        text.textContent = description;
        row.append(kbd, text);
        section.append(row);
        rows.push({ element: row, text: `${key} ${description}`, section });
      });
    } else {
      definition.rows.forEach(item => {
        const row = document.createElement('div');
        row.className = 'sv-row';
        const label = document.createElement('div');
        label.className = 'sv-title';
        const category = document.createElement('span');
        category.className = 'sv-cat';
        category.textContent = `${definition.category}: `;
        const name = document.createElement('b');
        name.textContent = item.title;
        label.append(category, name);
        const description = document.createElement('div');
        description.className = 'sv-desc';
        description.textContent = item.description;
        row.append(label, description);

        let control;
        if (item.key === 'theme') {
          control = document.createElement('select');
          control.className = 'input sv-control';
          THEMES.forEach(theme => {
            const option = document.createElement('option');
            option.value = theme.id;
            option.textContent = theme.label;
            control.append(option);
          });
          control.value = settings.theme;
          control.addEventListener('change', () => setSetting(item.key, control.value));
        } else {
          control = document.createElement('label');
          control.className = 'sv-toggle';
          const checkbox = document.createElement('input');
          checkbox.className = 'check';
          checkbox.type = 'checkbox';
          checkbox.checked = settings[item.key];
          checkbox.addEventListener('change', () => setSetting(item.key, checkbox.checked));
          control.append(checkbox, description);
          row.classList.add('sv-boolean');
          row.append(control);
        }
        if (item.key === 'theme') row.append(control);
        section.append(row);
        rows.push({ element: row, text: `${item.title} ${item.description}`, section });
      });
      if (definition.note) {
        const note = document.createElement('p');
        note.className = 'sv-note';
        note.textContent = definition.note;
        section.append(note);
      }
    }
    content.append(section);
    sections.push({ element: section, category: definition.category });
  });

  const noMatches = document.createElement('p');
  noMatches.className = 'sv-empty';
  noMatches.textContent = '일치하는 설정이 없습니다.';
  noMatches.hidden = true;
  content.append(noMatches);

  search.addEventListener('input', () => {
    const query = search.value.toLocaleLowerCase();
    let matches = 0;
    rows.forEach(row => {
      const visible = row.text.toLocaleLowerCase().includes(query);
      row.element.hidden = !visible;
      if (visible) matches++;
    });
    sections.forEach(section => {
      const hasVisibleRow = rows.some(row => row.section === section.element && !row.element.hidden);
      section.element.hidden = !hasVisibleRow;
    });
    noMatches.hidden = matches > 0;
  });

  el.replaceChildren(root);
}

function makeCategory(label, section) {
  const button = document.createElement('button');
  button.className = 'sv-category';
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', () => section.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  return button;
}
