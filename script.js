'use strict';const $=id=>document.getElementById(id);const requested=new URLSearchParams(location.search).get('id');let seq=[],finished=false,review=!requested&&!location.hash.startsWith('#m='),all=review,current=null;const validCode=c=>Array.isArray(c)&&c.length===4&&c.every(x=>alphabet.includes(x));function custom(){try{if(!location.hash.startsWith('#m='))return null;const raw=location.hash.slice(3);if(raw.length>3000)return null;const bytes=Uint8Array.from(atob(raw.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(typeof d.text!=='string'||!d.text.trim()||d.text.length>240||!validCode(d.code))return null;return{...d,id:'личное',custom:true}}catch{return null}}current=custom()||MESSAGES.find(x=>x.id===requested)||(review?MESSAGES.find(x=>x.id==='14'):null);$('hero-score').innerHTML=score(alphabet);$('history-score').innerHTML=score(alphabet,true);$('review').hidden=!review;$('demo-select').innerHTML=MESSAGES.map(x=>`<option value="${x.id}">${x.id}</option>`).join('');if(review)$('demo-select').value=current.id;$('keys').innerHTML=alphabet.map(n=>`<button class="note-key" type="button" data-note="${n}" aria-label="${names[n]}, ${n}">${score([n])}<strong>${n}</strong><small>${names[n]}</small></button>`).join('');function paint(){ $('slots').innerHTML=Array.from({length:4},(_,i)=>`<div class="slot">${seq[i]||'·'}</div>`).join('');$('submit').disabled=seq.length!==4||!current||finished;$('skip').disabled=!current||finished;$('undo').disabled=!seq.length||finished;$('clear').disabled=!seq.length||finished;document.querySelectorAll('.note-key').forEach(b=>b.disabled=seq.length===4||finished||!current);$('demo-score-box').hidden=!(current&&(review||current.custom));if(current&&(review||current.custom)){$('demo-score').innerHTML=score(current.code);$('demo-score-box').querySelector('span').textContent=review?'ПРИМЕР НАКЛЕЙКИ / ДЛЯ ТЕСТА':'ТВОЙ МУЗЫКАЛЬНЫЙ ШИФР'}$('decode-intro').textContent = current?.custom ? 'Сопоставь ноты на шифре с подсказками ниже и введи их в нужной последовательности' : 'Сопоставь ноты на своём стаканчике с нотами ниже и введи их в нужной последовательности';if(current){$('result-label').textContent=current.custom?'ЛИЧНОЕ ПОСЛАНИЕ':`ПОСЛАНИЕ № ${current.id.padStart(3,'0')}`;$('result-score').innerHTML=score(current.code);$('message-text').textContent=current.text}$('result').hidden = !(finished || (all && !current?.custom));if(!current)$('feedback').textContent='Послание не найдено — проверь ссылку'}function reset(){seq=[];finished=false;$('feedback').textContent='';$('share-status').textContent='';paint()}function reveal(method){const firstOpen=!finished;finished=true;$('feedback').textContent='Послание открыто';paint();if(firstOpen){trackGoal(method === 'code' ? 'decode_success' : 'decode_skip');if(current.custom)trackGoal('message_open')}$('result').scrollIntoView({behavior:'smooth'})}document.querySelectorAll('.note-key').forEach(b=>b.onclick=()=>{if(seq.length<4){seq.push(b.dataset.note);$('feedback').textContent='';paint()}});$('undo').onclick=()=>{seq.pop();paint()};$('clear').onclick=()=>{seq=[];paint()};$('submit').onclick=()=>{if(seq.join(' ')===current.code.join(' '))reveal('code');else $('feedback').textContent='Не совсем — попробуй ещё раз'};$('skip').onclick=()=>reveal('skip');$('restart').onclick=()=>{reset();$('decode').scrollIntoView()};$('demo-select').onchange=()=>{current=MESSAGES.find(x=>x.id===$('demo-select').value);reset()};$('mode').onclick=()=>{all=!all;$('mode').textContent=all?'Режим: весь макет':'Режим: сценарий';reset()};function base(){const u=new URL(location.href);u.search='';u.hash='';return u.href}async function copy(s){try{await navigator.clipboard.writeText(s)}catch{const t=document.createElement('textarea');t.value=s;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error('copy')}}$('share').onclick=async()=>{const u=current.custom?base()+location.hash:base()+'?id='+current.id;try{if(navigator.share&&location.protocol!=='file:')await navigator.share({title:'У тебя есть послание',url:u});else{await copy(u);$('share-status').textContent='Ссылка скопирована'}}catch(e){if(e.name!=='AbortError')$('share-status').textContent='Скопировать не удалось'}};$('save').onclick = saveCard;
$('own-text').oninput=()=>{$('count').textContent=$('own-text').value.length+' / 240'};$('compose-form').onsubmit=e=>{e.preventDefault();const text=$('own-text').value.trim();if(!text)return;const code=Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>alphabet[n%4]);const raw=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({text,code})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');$('own-url').value=base()+'#m='+raw;$('own-score').innerHTML=score(code);$('own-result').hidden=false;trackGoal('message_create');$('own-status').textContent=location.protocol==='file:'?'Локальная ссылка работает только на этом компьютере — после публикации она станет доступна другим':''};$('copy-own').onclick=async()=>{try{await copy($('own-url').value);$('own-status').textContent='Ссылка скопирована'}catch{$('own-url').select();$('own-status').textContent='Скопируй выделенную ссылку'}};paint();

if (location.hash.startsWith('#m=')) {
  requestAnimationFrame(() => $('decode').scrollIntoView({ behavior: 'instant' }));
}
document.querySelector('.hero a[href="#decode"]').addEventListener('click', event => {
  if (!location.hash.startsWith('#m=')) return;
  event.preventDefault();
  $('decode').scrollIntoView();
});
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#m=')) location.reload();
});

function wrapCardText(context, text, maxWidth) {
  return text.split(/\r?\n/).flatMap(paragraph => {
    const lines = [];
    let line = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      const joined = line ? line + ' ' + word : word;
      if (context.measureText(joined).width <= maxWidth) {
        line = joined;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const character of word) {
        if (context.measureText(line + character).width > maxWidth) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    lines.push(line);
    return lines;
  });
}

async function saveCard() {
  const button = $('save');
  const status = $('share-status');
  const ticket = button.closest('.ticket');
  const colors = getComputedStyle(ticket);
  const message = $('message-text').textContent;
  const label = $('result-label').textContent;
  const canvas = document.createElement('canvas');
  const width = 360;
  const scale = 3;
  const context = canvas.getContext('2d');
  const messageFont = 'italic 32px Georgia, "Times New Roman", serif';
  button.disabled = true;
  status.textContent = '';

  try {
    context.font = messageFont;
    const lines = wrapCardText(context, message, width - 52);
    const lineHeight = 38;
    const height = 225 + lines.length * lineHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;

    const scoreImage = new Image();
    const source = $('result-score').querySelector('svg').cloneNode(true);
    source.setAttribute('width', '190');
    source.setAttribute('height', '73');
    source.setAttribute('color', getComputedStyle($('result-score')).color);
    const loaded = new Promise((resolve, reject) => {
      scoreImage.onload = resolve;
      scoreImage.onerror = reject;
    });
    scoreImage.src = 'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(new XMLSerializer().serializeToString(source));
    await loaded;

    context.scale(scale, scale);
    context.fillStyle = colors.backgroundColor;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = colors.borderTopColor;
    context.strokeRect(0.5, 0.5, width - 1, height - 1);
    context.strokeStyle = colors.getPropertyValue('--line').trim();
    context.strokeRect(6.5, 6.5, width - 13, height - 13);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = colors.color;
    context.font = 'bold 11px Arial, sans-serif';
    context.fillText(label, width / 2, 34);
    context.drawImage(scoreImage, (width - 190) / 2, 49, 190, 73);
    context.font = messageFont;
    lines.forEach((line, index) => context.fillText(line, width / 2, 151 + index * lineHeight));
    context.font = '22px Arial, sans-serif';
    context.fillText('✳', width / 2, height - 62);
    context.font = '11px Arial, sans-serif';
    context.fillText('Шум времени · Я здесь', width / 2, height - 31);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw Error('PNG export failed');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'poslanie.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = 'Карточка подготовлена к скачиванию';
  } catch {
    status.textContent = 'Не удалось сохранить карточку — попробуй ещё раз';
  } finally {
    button.disabled = false;
  }
}

const metricaId = 114766766;
const analyticsPreference = 'shum-analytics';
let analyticsEnabled = false;

function trackGoal(name) {
  if (!analyticsEnabled) return;
  const params = current.custom ? {} : { id: current.id };
  window.ym(metricaId, 'reachGoal', name, params);
}

function enableAnalytics() {
  if (analyticsEnabled) return;
  analyticsEnabled = true;
  if (!window.ym) {
    window.ym = function () {
      (window.ym.a ||= []).push(arguments);
    };
    window.ym.l = Date.now();
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js';
    tag.referrerPolicy = 'no-referrer';
    document.head.append(tag);
  }
  window.ym(metricaId, 'init', {
    defer: true,
    webvisor: false,
    clickmap: false,
    trackLinks: false,
    trackHash: false,
    accurateTrackBounce: false,
    ecommerce: false,
    disableYtm: true
  });
  const pageUrl = new URL(base());
  if (!current.custom) pageUrl.searchParams.set('id', current.id);
  window.ym(metricaId, 'hit', pageUrl.href, { referer: '' });
  if (!current.custom) trackGoal('qr_visit');
}

function setupAnalytics() {
  if (location.protocol !== 'https:' || location.hostname !== 'hubanavadarya.github.io' || review || !current) return;
  const choice = $('analytics-choice');
  let saved;
  try { saved = localStorage.getItem(analyticsPreference); } catch {}
  if (saved === 'yes') {
    enableAnalytics();
    return;
  }
  if (saved === 'no') return;

  choice.hidden = false;
  function choose(value) {
    choice.hidden = true;
    try { localStorage.setItem(analyticsPreference, value); } catch {}
    if (value === 'yes') enableAnalytics();
  }
  $('analytics-allow').onclick = () => choose('yes');
  $('analytics-decline').onclick = () => choose('no');
}

setupAnalytics();
