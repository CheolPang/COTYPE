export function tokenize(code, l) {
  const lines = code.split('\n'), res = [];
  for (let li = 0; li < lines.length; li++) {
    for (const tok of tline(lines[li], l))
      for (const ch of tok.text) res.push({char:ch,cls:tok.cls});
    if (li < lines.length-1) res.push({char:'\n',cls:'punc'});
  }
  return res;
}
function tline(line, l) {
  const t=[];
  if(l==='html'){
    let i=0;
    while(i<line.length){
      if(line.slice(i,i+4)==='<!--'){const e=line.indexOf('-->',i);const j=e>=0?e+3:line.length;t.push({text:line.slice(i,j),cls:'cmt'});i=j;}
      else if(line[i]==='<'){let j=i+1;while(j<line.length&&line[j]!=='>') j++;parseTag(line.slice(i,j+1),t);i=j+1;}
      else{let j=i;while(j<line.length&&line[j]!=='<') j++;t.push({text:line.slice(i,j),cls:'punc'});i=j;}
    }
  } else if(l==='css'){parseCss(line,t);}
  else if(l==='js'){parseJs(line,t);}
  else if(l==='python'){parsePy(line,t);}
  else if(l==='c'||l==='cpp'){parseC(line,t,l);}
  else if(l==='csharp'){parseCs(line,t);}
  else if(l==='java'){parseJava(line,t);}
  else t.push({text:line,cls:'punc'});
  if(!t.length) t.push({text:line,cls:'punc'});
  return t;
}
function parseTag(tag,t){
  const m=tag.match(/^(<\/?)(\w[\w-]*)(.*)(\/?>\s*)$/s);
  if(!m){t.push({text:tag,cls:'tag'});return;}
  t.push({text:m[1]+m[2],cls:'tag'});
  let ai=0,a=m[3];
  while(ai<a.length){
    const sp=a.slice(ai).match(/^(\s+)/);if(sp){t.push({text:sp[1],cls:'punc'});ai+=sp[1].length;continue;}
    const vm=a.slice(ai).match(/^(=)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/);if(vm){t.push({text:vm[1],cls:'punc'});t.push({text:vm[2],cls:'val'});ai+=vm[0].length;continue;}
    const nm=a.slice(ai).match(/^([\w-:.@#]+)/);if(nm){t.push({text:nm[1],cls:'attr'});ai+=nm[1].length;continue;}
    t.push({text:a[ai],cls:'punc'});ai++;
  }
  t.push({text:m[4],cls:'tag'});
}
function srx(text,rx,cls,out,fb){
  const r=new RegExp(rx.source,'g');let last=0,m;
  while((m=r.exec(text))!==null){if(m.index>last)fb(text.slice(last,m.index));out.push({text:m[0],cls});last=r.lastIndex;}
  if(last<text.length)fb(text.slice(last));
}
const RJS=/\b(const|let|var|function|return|if|else|for|while|do|class|extends|new|this|super|typeof|instanceof|import|export|default|async|await|try|catch|finally|throw|true|false|null|undefined|of|in|switch|case|break|continue)\b/g;
const RPY=/\b(def|class|return|if|elif|else|for|while|import|from|as|with|in|not|and|or|True|False|None|lambda|yield|try|except|finally|raise|pass|break|continue|global|nonlocal|is|print|self|len|range)\b/g;
const RC =/\b(int|float|double|char|void|return|if|else|for|while|do|switch|case|break|continue|default|struct|typedef|const|static|sizeof|NULL|malloc|free|printf|scanf|main|include|define)\b/g;
const RCPP=/\b(int|float|double|char|bool|void|return|class|struct|public|private|protected|virtual|override|new|delete|nullptr|const|static|auto|cout|cin|endl|this|if|else|for|while|do|switch|case|break|continue|include|true|false|namespace|using|template|typename)\b/g;
const RCS=/\b(int|float|double|char|bool|string|void|return|class|struct|interface|enum|public|private|protected|static|virtual|override|abstract|new|this|base|null|true|false|var|using|namespace|async|await|foreach|in|try|catch|finally|throw|if|else|for|while|do|switch|case|break|continue|get|set)\b/g;
const RJV=/\b(int|float|double|char|boolean|void|return|class|interface|extends|implements|public|private|protected|static|final|abstract|new|this|super|null|true|false|import|package|try|catch|finally|throw|throws|for|while|if|else|switch|case|break|continue|instanceof|String|System)\b/g;
function parseJs(l,t){if(l.trimStart().startsWith('//')){t.push({text:l,cls:'cmt'});return;}srx(l,RJS,'kw',t,p=>srx(p,/(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g,'str',t,p2=>srx(p2,/\b\d+\.?\d*\b/g,'num',t,p3=>t.push({text:p3,cls:'punc'}))));}
function parsePy(l,t){if(l.trimStart().startsWith('#')){t.push({text:l,cls:'cmt'});return;}srx(l,RPY,'kw',t,p=>srx(p,/(f?"(?:[^"\\]|\\.)*"|f?'(?:[^'\\]|\\.)*')/g,'str',t,p2=>srx(p2,/\b\d+\.?\d*\b/g,'num',t,p3=>t.push({text:p3,cls:'punc'}))));}
function parseC(l,t,lang){const tr=l.trimStart();if(tr.startsWith('//')){t.push({text:l,cls:'cmt'});return;}if(tr.startsWith('#')){t.push({text:l,cls:'kw'});return;}const rx=lang==='cpp'?RCPP:RC;srx(l,rx,'kw',t,p=>srx(p,/("(?:[^"\\]|\\.)*")/g,'str',t,p2=>srx(p2,/\b\d+\.?\d*\b/g,'num',t,p3=>t.push({text:p3,cls:'punc'}))));}
function parseCs(l,t){const tr=l.trimStart();if(tr.startsWith('//')){t.push({text:l,cls:'cmt'});return;}if(tr.startsWith('[')){t.push({text:l,cls:'fn'});return;}srx(l,RCS,'kw',t,p=>srx(p,/(\$?"(?:[^"\\]|\\.)*")/g,'str',t,p2=>srx(p2,/\b\d+\.?\d*\b/g,'num',t,p3=>t.push({text:p3,cls:'punc'}))));}
function parseJava(l,t){const tr=l.trimStart();if(tr.startsWith('//')){t.push({text:l,cls:'cmt'});return;}if(tr.startsWith('@')){t.push({text:l,cls:'fn'});return;}srx(l,RJV,'kw',t,p=>srx(p,/("(?:[^"\\]|\\.)*")/g,'str',t,p2=>srx(p2,/\b\d+\.?\d*\b/g,'num',t,p3=>t.push({text:p3,cls:'punc'}))));}
function parseCss(l,t){const m=l.match(/^(\s*)([\w-]+)(\s*:\s*)(.+?)(;?\s*)$/);if(m){t.push({text:m[1],cls:'punc'});t.push({text:m[2],cls:'attr'});t.push({text:m[3],cls:'punc'});t.push({text:m[4],cls:'val'});t.push({text:m[5],cls:'punc'});}else t.push({text:l,cls:'fn'});}

