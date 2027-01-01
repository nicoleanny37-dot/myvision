/* utilidades, datas e repetição */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const data = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const hoje = () => iso(new Date());
const soma = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return iso(d); };
const dif = (a, b) => Math.round((data(b) - data(a)) / 864e5);
const segunda = s => soma(s, -((data(s).getDay() + 6) % 7));
const fmt = (s, o) => data(s).toLocaleDateString('pt-BR', o);
const curta = s => fmt(s, { day: '2-digit', month: '2-digit' });
const plural = (n, um, mais) => n + ' ' + (n === 1 ? um : mais);
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const CATEGORIAS = ['Carreira', 'Finanças', 'Faculdade', 'Saúde', 'Autocuidado', 'Relacionamentos', 'Amizades', 'Projetos pessoais', 'Viagens', 'Desenvolvimento pessoal'];
const REPETE = { nao: 'Não repete', diario: 'Todo dia', semanal: 'Toda semana', mensal: 'Todo mês', anual: 'Todo ano' };
const FOTO = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/;

/* o evento acontece neste dia? */
function ocorre(e, dia) {
  if (!e.data || dia < e.data || (e.ate && dia > e.ate) || (e.excecoes || []).includes(dia)) return false;
  const d = data(dia), o = data(e.data);
  if (e.dias && e.dias.length && e.repete === 'semanal') return e.dias.includes(d.getDay());
  if (e.repete === 'diario') return true;
  if (e.repete === 'semanal') return d.getDay() === o.getDay();
  if (e.repete === 'mensal') return d.getDate() === o.getDate();
  if (e.repete === 'anual') return d.getDate() === o.getDate() && d.getMonth() === o.getMonth();
  return dia === e.data;
}
/* próxima data de uma tarefa repetida */
function proxima(s, repete) {
  if (repete === 'diario') return soma(s, 1);
  if (repete === 'semanal') return soma(s, 7);
  const d = data(s), dia = d.getDate();
  d.setDate(1);
  if (repete === 'mensal') d.setMonth(d.getMonth() + 1); else d.setFullYear(d.getFullYear() + 1);
  d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return iso(d);
}
/* pares de eventos do mesmo dia com horários sobrepostos */
function conflitos(lista) {
  const min = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const l = lista.filter(e => e.inicio).map(e => ({ e, a: min(e.inicio), b: e.fim ? min(e.fim) : min(e.inicio) + 30 })).sort((x, y) => x.a - y.a);
  const r = [];
  l.forEach((x, i) => l.slice(i + 1).forEach(y => { if (y.a < x.b) r.push([x.e, y.e]); }));
  return r;
}
