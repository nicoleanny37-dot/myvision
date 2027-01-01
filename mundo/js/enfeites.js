/* enfeites desenhados para este projeto: cetim, cromo, alfinete, clipe, disco, teclas */
const Enfeites = (() => {
  const svg = (corpo, vb = '0 0 100 100') => `<svg viewBox="${vb}" aria-hidden="true">${corpo}</svg>`;
  const CROMO = id => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".28" stop-color="#9aa0ab"/><stop offset=".5" stop-color="#f4f5f8"/><stop offset=".72" stop-color="#6f7480"/><stop offset="1" stop-color="#d9dce2"/></linearGradient>`;
  const CETIM = id => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b21a33"/><stop offset=".45" stop-color="#6d0b1b"/><stop offset=".62" stop-color="#c22a45"/><stop offset="1" stop-color="#52060f"/></linearGradient>`;
  const PECAS = {
    estrela: () => svg(`<defs>${CROMO('cr1')}</defs><path d="M42 4c3 27 8 38 31 43-23 6-28 17-31 49-4-31-9-43-32-49 23-5 29-16 32-43z" fill="url(#cr1)"/><path d="M80 6c1 11 4 16 14 18-10 2-13 7-14 19-2-12-5-17-15-19 10-2 13-7 15-18z" fill="url(#cr1)"/>`),
    laco: () => svg(`<defs>${CETIM('ct1')}</defs><path d="M48 40C32 22 10 14 8 28s10 28 40 14zM52 40c16-18 38-26 40-12S82 56 52 42z" fill="url(#ct1)"/><path d="M47 45C38 60 30 74 20 86l10-2 2 11c8-16 14-32 20-49zM53 45c9 15 17 29 27 41l-10-2-2 11c-8-16-14-32-20-49z" fill="url(#ct1)"/><ellipse cx="50" cy="42" rx="8" ry="9" fill="#7d0f21"/>`),
    alfinete: () => svg(`<defs>${CETIM('ct2')}</defs><path d="M47 62l-17 32" stroke="#9aa0ab" stroke-width="3.5" stroke-linecap="round"/><g transform="rotate(32 55 40)" fill="url(#ct2)"><ellipse cx="55" cy="62" rx="22" ry="7"/><path d="M46 28h18l3 34H43z"/><ellipse cx="55" cy="28" rx="17" ry="8"/><ellipse cx="55" cy="25" rx="17" ry="7" fill="#c22a45"/></g>`),
    flor: () => svg(`<defs>${CETIM('ct3')}</defs>${[0, 72, 144, 216, 288].map(g => `<path transform="rotate(${g} 50 52)" d="M50 52C28 40 26 12 44 9c5-1 5 4 6 4s2-5 8-3c18 6 12 32-8 42z" fill="url(#ct3)"/>`).join('')}<circle cx="50" cy="52" r="7" fill="#3c030a"/><path d="M50 52q12-10 20-22" stroke="#f2c14e" stroke-width="3" fill="none"/><circle cx="71" cy="29" r="4.5" fill="#f2c14e"/>`),
    disco: () => svg(`<circle cx="50" cy="50" r="46" fill="#120c0e"/>${[38, 31, 24].map(r => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#3a2d31"/>`).join('')}<circle cx="50" cy="50" r="16" fill="#8a1226"/><circle cx="50" cy="50" r="3" fill="#f6e7d8"/><path d="M18 30a38 38 0 0120-18" stroke="#fff" stroke-opacity=".28" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    bola: () => svg(`<defs><radialGradient id="rb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d0405a"/><stop offset=".55" stop-color="#7d0f21"/><stop offset="1" stop-color="#35030a"/></radialGradient></defs><circle cx="50" cy="50" r="44" fill="url(#rb)"/><circle cx="50" cy="46" r="19" fill="#f6e7d8"/><text x="50" y="55" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#231a1b">7</text><ellipse cx="33" cy="24" rx="11" ry="6" fill="#fff" opacity=".45" transform="rotate(-35 33 24)"/>`),
    clipe: () => svg(`<path d="M34 46V18a10 10 0 0120 0v26M46 44V14a10 10 0 0120 0v32" fill="none" stroke="#a7acb6" stroke-width="5"/><path d="M22 46h56l8 36a6 6 0 01-6 8H20a6 6 0 01-6-8z" fill="#8a1226"/><path d="M26 52h48" stroke="#fff" stroke-opacity=".25" stroke-width="4"/>`)
  };
  const POR_TELA = { capa: ['laco', 'estrela'], dia: ['alfinete'], semana: ['clipe'], mes: ['alfinete'], ano: ['estrela'], tarefas: ['clipe'], metas: ['estrela', 'laco'], roda: ['bola'], habitos: ['flor'], conquistas: ['estrela'], financas: ['bola'], leitura: ['laco'], revisao: ['alfinete'], treino: ['flor'], escritorio: ['estrela'], predio: ['estrela', 'laco'], central: ['disco', 'estrela'], automacoes: ['disco'], diario: ['flor', 'laco'], assistentes: ['disco'], ajustes: ['clipe'] };
  function decorar(tela) {
    const alvo = document.querySelector('main header.cab') || document.querySelector('main header');
    if (!alvo || alvo.querySelector('.enfeites')) return;
    alvo.classList.add('com-enfeite');
    alvo.insertAdjacentHTML('beforeend', `<div class="enfeites" aria-hidden="true">${(POR_TELA[tela] || []).map((n, i) => `<span class="enf enf-${n} n${i}">${PECAS[n]()}</span>`).join('')}</div>`);
  }
  return { decorar, PECAS };
})();
