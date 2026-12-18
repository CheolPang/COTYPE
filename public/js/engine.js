export function createSession(charMap, opts = {}) {
  const {
    codeMode = true,
    autoCloseBrackets = true,
    autoCloseQuotes = true,
    tabOut = true,
    autoIndent = true,
  } = opts;
  const n = charMap.length;
  let typedIndex = 0;
  let totalTyped = 0;
  let errors = 0;
  const wrongSet = new Set();
  const autoSet = new Set();
  // pairOf: 여는 문자 → 자동으로 채운 닫는 문자 위치
  const pairOf = new Map();

  function finished() {
    return typedIndex >= n;
  }

  function autoMove(changed) {
    // 자동 이동: S2 규칙대로 타수·오타에 반영하지 않음
    const old = typedIndex;
    typedIndex++;
    changed.push(old, typedIndex);
  }

  function commit(ch, changed) {
    const i = typedIndex;
    if (i >= n) return false;

    totalTyped++;
    const correct = ch === charMap[i].char;
    if (correct) {
      wrongSet.delete(i);
    } else {
      wrongSet.add(i);
      errors++;
    }

    autoMove(changed);
    return correct;
  }

  function isIgnored(i) {
    return charMap[i].cls === 'str' || charMap[i].cls === 'cmt';
  }

  function findBracketCloser(i) {
    const opener = charMap[i].char;
    const closer = opener === '(' ? ')' : opener === '[' ? ']' : '}';
    let depth = 0;
    for (let k = i + 1; k < n; k++) {
      if (isIgnored(k)) continue;
      if (charMap[k].char === opener) depth++;
      else if (charMap[k].char === closer) {
        if (depth === 0) return k;
        depth--;
      }
    }
    return -1;
  }

  function findQuoteCloser(i) {
    const cls = charMap[i].cls;
    if (cls !== 'str' && cls !== 'val') return -1;
    // highlighter 토큰 시작에서만 여는 따옴표로 판별
    if (i > 0 && charMap[i - 1].cls === cls && charMap[i - 1].char !== '\n') return -1;

    const quote = charMap[i].char;
    for (let k = i + 1; k < n; k++) {
      if (charMap[k].char === '\n' || charMap[k].cls !== cls) break;
      if (charMap[k].char !== quote) continue;
      let slashes = 0;
      for (let p = k - 1; p > i && charMap[p].char === '\\'; p--) slashes++;
      // 바로 앞 역슬래시가 짝수일 때만 닫는 따옴표
      if (slashes % 2 === 0) return k;
    }
    return -1;
  }

  function maybeAutoFill(i, changed) {
    if (!codeMode) return;
    const ch = charMap[i].char;
    let closer = -1;

    if (autoCloseBrackets && ['(', '[', '{'].includes(ch) && !isIgnored(i)) {
      closer = findBracketCloser(i);
    } else if (autoCloseQuotes && ['\'', '"', '`'].includes(ch)) {
      closer = findQuoteCloser(i);
    }

    if (closer >= 0 && !autoSet.has(closer)) {
      autoSet.add(closer);
      pairOf.set(i, closer);
      changed.push(closer);
    }

    if (autoIndent && ch === '\n') {
      for (let k = i + 1; k < n && (charMap[k].char === ' ' || charMap[k].char === '\t'); k++) {
        autoSet.add(k);
        changed.push(k);
        autoMove(changed);
      }
    }
  }

  function type(ch) {
    if (finished()) return [];
    const changed = [];
    const i = typedIndex;
    if (autoSet.has(i)) {
      if (ch === charMap[i].char) {
        autoMove(changed);
        return changed;
      }
      autoSet.delete(i);
      changed.push(i);
    }

    const committedAt = typedIndex;
    const correct = commit(ch, changed);
    if (correct) maybeAutoFill(committedAt, changed);
    return changed;
  }

  function tab() {
    if (finished()) return [];
    const changed = [];
    const i = typedIndex;
    if (codeMode && tabOut && autoSet.has(i)) {
      autoMove(changed);
      return changed;
    }
    if (charMap[i].char === '\t') {
      if (autoSet.delete(i)) changed.push(i);
      commit('\t', changed);
      return changed;
    }

    let spaces = 0;
    while (i + spaces < n && charMap[i + spaces].char === ' ' && spaces < 8) spaces++;
    for (let s = 0; s < spaces; s++) {
      if (autoSet.delete(typedIndex)) changed.push(typedIndex);
      commit(' ', changed);
    }
    return changed;
  }

  function backspace() {
    if (finished() || typedIndex === 0) return [];
    const changed = [];
    const old = typedIndex;
    typedIndex--;
    const p = typedIndex;
    changed.push(old, typedIndex);

    if (wrongSet.has(p)) {
      wrongSet.delete(p);
      // 기존 동작: 오타 수만 줄이고 총 입력 수는 유지
      errors = Math.max(0, errors - 1);
    }
    if (autoSet.delete(p)) changed.push(p);
    if (pairOf.has(p)) {
      const closer = pairOf.get(p);
      if (autoSet.delete(closer)) changed.push(closer);
      pairOf.delete(p);
    }
    return changed;
  }

  return {
    type,
    tab,
    backspace,
    get typedIndex() { return typedIndex; },
    get totalTyped() { return totalTyped; },
    get errors() { return errors; },
    get length() { return n; },
    get finished() { return finished(); },
    isWrong(i) { return wrongSet.has(i); },
    isAuto(i) { return autoSet.has(i); },
  };
}

export function computeStats(typed, errors, sec) {
  const wpm = sec > 0 ? Math.round((typed / 5) / (sec / 60)) : 0;
  const kpm = sec > 0 ? Math.round(typed / (sec / 60)) : 0;
  const acc = typed > 0 ? Math.round(((typed - errors) / typed) * 100) : 100;
  return { wpm, kpm, acc };
}

export function isTooFast({ wpm, kpm, sec, typed }) {
  return wpm > 300 || kpm > 1500 || (sec < 5 && typed >= 50);
}
