/* ============================================================
   ReMòbil — Panel de Sostenibilidad
   app.js
   ============================================================ */

'use strict';

// ════════════════════════════════════════════════════════════
// ESTADO
// ════════════════════════════════════════════════════════════
const STATE = {
  canibalizacion:    0,
  transporte:        'diesel',
  programaSocial:    false,
  unidades:          100,
  proveedor:         'asiatico',
  salario:           'minimo',
  // Crisis
  crisisEnergia:     false,
  crisisReputacional:false,
  crisisLeyes:       false,
  crisisTransporte:  false,
  crisisConsumidores:false,
  crisisLaborales:   false,
};

const INITIAL = {
  raee_kg: 100, raee_coste: 50,
  co2:     6300,
  agua:    7654000, materias: 25100,
  margen_ud: 18,   margen_total: 1800,
  rep:     5,
};

// ════════════════════════════════════════════════════════════
// DATOS DE CRISIS
// ════════════════════════════════════════════════════════════
const CRISIS = {
  energia: {
    titulo:   '⚡ Crisis: Subida del precio de la energía (+30%)',
    impacto:  [
      'Coste energético del taller +30%',
      'Margen neto −5 €/unidad',
      'Transporte eléctrico también se encarece',
    ],
    respuesta:'<strong>Hipótesis A</strong> (canibalización al 40%): el ahorro en piezas externas (~7 €/ud) absorbe el incremento de costes. Complementar con tarifa eléctrica verde.',
    afecta:   ['ctrl-a'],
  },
  reputacional: {
    titulo:   '📰 Crisis reputacional: fallos en lote de dispositivos',
    impacto:  [
      'Reputación −2 puntos de forma inmediata',
      'Ventas a corto plazo −10%',
      'Imagen de marca dañada en medios',
    ],
    respuesta:'<strong>Hipótesis C</strong> (programa social): visibilidad positiva y recuperación de confianza. <strong>Hipótesis F</strong> (salario justo): reduce errores de reparación −15%.',
    afecta:   ['ctrl-c', 'ctrl-f'],
  },
  leyes: {
    titulo:   '⚖ Nueva normativa UE: límite 60 kg RAEE/mes sin plan circular',
    impacto:  [
      'Multa por cada kg RAEE sobre el límite de 60 kg',
      'Reputación −0,5 si no se justifica economía circular',
      'Obligatoriedad de acreditar plan de reciclaje',
    ],
    respuesta:'<strong>Hipótesis A</strong> (canibalización 40%): reduce el RAEE externo de 100 kg a 60 kg, cumpliendo exactamente el límite legal sin costes adicionales.',
    afecta:   ['ctrl-a'],
  },
  transporte: {
    titulo:   '🚚 Subida del transporte: combustible +40%',
    impacto:  [
      'Coste logístico +4 €/ud con transporte diésel',
      'Impacto menor con transporte eléctrico (+1 €/ud)',
      'Sin impacto con bicicleta en entregas locales',
    ],
    respuesta:'<strong>Hipótesis B</strong> (bicicleta/eléctrico): elimina el impacto en Barcelona. Además mejora reputación +1,5–2 puntos y reduce las emisiones de CO₂.',
    afecta:   ['ctrl-b'],
  },
  consumidores: {
    titulo:   '📣 Campaña viral: consumidores exigen reputación mínima 7/10',
    impacto:  [
      'Si reputación < 7: ventas −20% (pérdida de clientes)',
      'Si reputación ≥ 7: ventas +10-15% (ganancia de cuota)',
      'Empresas B2B también revisan criterios laborales',
    ],
    respuesta:'<strong>Hip. B + C</strong> combinadas: transporte eco (+2) + programa social (+4) = 5→7 mínimo. Añadir <strong>Hip. F</strong> (salario justo) lleva la reputación a 8,5/10.',
    afecta:   ['ctrl-b', 'ctrl-c', 'ctrl-f'],
  },
  laborales: {
    titulo:   '✊ Conflicto laboral: técnicos amenazan huelga por salario mínimo',
    impacto:  [
      'Reputación −1 punto (solo con salario mínimo)',
      'Tasa de error en reparaciones +15% → más retrabajos',
      'Alta rotación: coste de formación nuevos técnicos',
    ],
    respuesta:'<strong>Hipótesis F</strong> (salario justo 1.600 €): activa ODS 8, reduce rotación, mejora calidad. El sobrecoste (+9 €/ud) se compensa combinando con <strong>Hip. A</strong>.',
    afecta:   ['ctrl-f', 'ctrl-a'],
  },
};

const CRISIS_STATE_MAP = {
  energia:     'crisisEnergia',
  reputacional:'crisisReputacional',
  leyes:       'crisisLeyes',
  transporte:  'crisisTransporte',
  consumidores:'crisisConsumidores',
  laborales:   'crisisLaborales',
};


// ════════════════════════════════════════════════════════════
// MOTOR DE CÁLCULO
// ════════════════════════════════════════════════════════════
function calcular() {
  const { canibalizacion, transporte, programaSocial, unidades, proveedor, salario } = STATE;
  const canibPct = canibalizacion / 100;
  const ud = unidades;

  /* ── RAEE ── */
  const raee_kg    = Math.round(((ud / 100) * 100) * (1 - canibPct) * 10) / 10;
  const raee_coste = Math.round(raee_kg * 0.5 * 10) / 10;
  const multa      = STATE.crisisLeyes && raee_kg > 60 ? Math.round((raee_kg - 60) * 2) : 0;

  /* ── CO₂ ── */
  const co2_bruto  = ud * 63;
  const logMap     = { diesel: 50, electrico: 8, bicicleta: 1 };
  const emision_log = Math.round((ud / 100) * logMap[transporte]);
  const ahorro_prov = proveedor === 'local' ? Math.round((ud / 100) * 200) : 0;
  const co2_evitado = Math.max(0, co2_bruto - emision_log + ahorro_prov);

  /* ── Agua y materias ── */
  const agua     = ud * 76540;
  const materias = ud * 251;

  /* ── Margen ── */
  let ingresos = programaSocial ? 112 : 120;
  let costes   = 102;                                           // base → margen 18 €
  costes -= (canibPct / 0.40) * 7;                             // A: ahorro piezas
  if (proveedor === 'local')          costes += 10;            // E: proveedor local
  if (salario   === 'medio')          costes +=  4;            // F: salario medio
  else if (salario === 'justo')       costes +=  9;            // F: salario justo
  if (transporte === 'electrico')     costes +=  1;            // B: coste flota eléctrica
  else if (transporte === 'bicicleta')costes +=  2;            // B: coste mensajería bici
  if (STATE.crisisEnergia)            costes +=  5;            // crisis energía
  if (STATE.crisisTransporte) {
    costes += ({ diesel: 4, electrico: 1, bicicleta: 0 })[transporte];
  }
  if (STATE.crisisLaborales && salario === 'minimo') costes += 3;

  const margen_ud = Math.round((ingresos - costes) * 10) / 10;

  /* ── Reputación ── */
  let rep = 5;
  if (transporte === 'electrico')         rep += 1.5;
  else if (transporte === 'bicicleta')    rep += 2.0;
  if (programaSocial)                     rep += 4.0;
  if (proveedor === 'local')              rep += 1.0;
  if (salario === 'medio')                rep += 0.5;
  else if (salario === 'justo')           rep += 1.5;
  if (canibPct >= 0.4)                    rep += 0.5;
  else if (canibPct >= 0.2)              rep += 0.25;
  if (STATE.crisisReputacional)           rep -= 2.0;
  if (STATE.crisisLaborales && salario === 'minimo') rep -= 1.0;
  if (STATE.crisisLeyes && raee_kg > 60) rep -= 0.5;
  rep = Math.round(Math.max(1, Math.min(10, rep)) * 10) / 10;

  /* ── Volumen efectivo (crisis consumidores) ── */
  let ud_ef = ud;
  if (STATE.crisisConsumidores) {
    ud_ef = rep < 7 ? Math.round(ud * 0.80) : Math.round(ud * 1.12);
  }

  const margen_total = Math.round(margen_ud * ud_ef);
  const personas_mes = programaSocial ? Math.round(ud_ef * 0.10) : 0;

  /* ── ODS ── */
  const ods = {
    ods12: canibPct >= 0.3 ? 'favorable' : canibPct > 0 ? 'neutral' : 'riesgo',
    ods13: co2_evitado > 8000 ? 'favorable' : co2_evitado > 5000 ? 'neutral' : 'riesgo',
    ods9:  'favorable',
    ods10: programaSocial ? 'favorable' : 'neutral',
    ods8:  salario === 'justo' ? 'favorable' : salario === 'medio' ? 'neutral' : 'riesgo',
  };

  return { raee_kg, raee_coste, multa, co2_evitado, emision_log, agua, materias, margen_ud, margen_total, ud_ef, rep, personas_mes, ods };
}


// ════════════════════════════════════════════════════════════
// HELPERS
// ════════════════════════════════════════════════════════════
const fmt    = n => Math.round(n).toLocaleString('es-ES');
const fmtDec = (n, d = 1) => n.toFixed(d).replace('.', ',');

function deltaHtml(curr, init, lowerIsBetter = false) {
  const diff = curr - init;
  if (Math.abs(diff / init) < 0.005) return '<span class="neu">— Sin cambio respecto al inicio</span>';
  const pct  = Math.round(Math.abs(diff / init) * 100);
  const good = lowerIsBetter ? diff < 0 : diff > 0;
  const arrow = diff > 0 ? '▲' : '▼';
  return `<span class="${good ? 'pos' : 'neg'}">${arrow} ${pct}% respecto a la situación inicial</span>`;
}

function fillColor(val, type) {
  if (type === 'raee')   return val <= 60 ? '#059669' : val <= 80 ? '#d97706' : '#dc2626';
  if (type === 'margen') return val >= 18 ? '#059669' : val >= 8  ? '#d97706' : '#dc2626';
  return { co2: '#0d9488', agua: '#2563eb' }[type] || '#0d9488';
}

function repBarsHtml(rep) {
  const palette = ['#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#10b981','#14b8a6','#0891b2','#2563eb'];
  const color   = palette[Math.round(rep) - 1] || '#e2e8f0';
  return Array.from({ length: 10 }, (_, i) => {
    const h      = 8 + (i + 1) * 2.8;
    const filled = i < Math.round(rep);
    return `<div class="rep-bar" style="height:${h}px;background:${filled ? color : '#e2e8f0'}"></div>`;
  }).join('');
}

function odsHtml(ods) {
  const items = [
    { num:'12', name:'Consumo responsable',    k:'ods12' },
    { num:'13', name:'Acción por el clima',    k:'ods13' },
    { num:'9',  name:'Industria e innovación', k:'ods9'  },
    { num:'10', name:'Reducción desigualdades',k:'ods10' },
    { num:'8',  name:'Trabajo decente',        k:'ods8'  },
  ];
  const icon = { favorable:'✅', neutral:'➖', riesgo:'⚠️' };
  return items.map(({ num, name, k }) =>
    `<div class="ods-item ${ods[k]}">
       <span class="ods-num">ODS ${num}</span>
       <span class="ods-name">${name}</span>
       ${icon[ods[k]]}
     </div>`
  ).join('');
}

function flash(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('value-flash');
  void el.offsetWidth;                   // fuerza reflow
  el.classList.add('value-flash');
}

function setEl(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }


// ════════════════════════════════════════════════════════════
// RENDER
// ════════════════════════════════════════════════════════════
function render() {
  const r = calcular();

  /* ── RAEE ── */
  setEl('raee-kg', fmt(r.raee_kg));
  setEl('raee-coste', fmtDec(r.raee_coste) + ' €/mes' + (r.multa > 0 ? ` + ${r.multa}€ multa UE` : ''));
  document.getElementById('raee-delta').innerHTML = deltaHtml(r.raee_kg, INITIAL.raee_kg, true);
  const raeeBar = document.getElementById('raee-bar');
  raeeBar.style.width      = Math.max(5, Math.round(r.raee_kg / INITIAL.raee_kg * 100)) + '%';
  raeeBar.style.background = fillColor(r.raee_kg, 'raee');
  document.getElementById('card-raee').classList.toggle('crisis-on', STATE.crisisLeyes && r.raee_kg > 60);
  flash('raee-kg');

  /* ── CO₂ ── */
  setEl('co2-val', fmt(r.co2_evitado));
  setEl('co2-logist', `Logística: −${fmt(r.emision_log)} kg CO₂`);
  document.getElementById('co2-delta').innerHTML = deltaHtml(r.co2_evitado, INITIAL.co2);
  document.getElementById('co2-bar').style.width = Math.min(100, Math.round(r.co2_evitado / 12600 * 100)) + '%';
  flash('co2-val');

  /* ── Agua ── */
  const aguaM = fmtDec(r.agua / 1e6, 2);
  setEl('agua-val', aguaM + 'M');
  setEl('materias-val', `Materias primas: ${fmt(r.materias)} kg/mes`);
  document.getElementById('agua-delta').innerHTML = deltaHtml(r.agua, INITIAL.agua);
  document.getElementById('agua-bar').style.width = Math.min(100, Math.round(r.agua / (200 * 76540) * 100)) + '%';
  flash('agua-val');

  /* ── Margen ── */
  const margenEl = document.getElementById('margen-val');
  margenEl.textContent  = fmtDec(r.margen_ud);
  margenEl.style.color  = fillColor(r.margen_ud, 'margen');
  setEl('margen-total', fmt(r.margen_total) + ' €/mes' + (r.ud_ef !== STATE.unidades ? ` (${r.ud_ef} ud efectivas)` : ''));
  document.getElementById('margen-delta').innerHTML = deltaHtml(r.margen_ud, INITIAL.margen_ud);
  const margenBar = document.getElementById('margen-bar');
  margenBar.style.width      = Math.max(5, Math.min(100, Math.round(r.margen_ud / 35 * 100))) + '%';
  margenBar.style.background = fillColor(r.margen_ud, 'margen');
  document.getElementById('card-margen').classList.toggle('crisis-on', r.margen_ud < 8);
  flash('margen-val');

  /* ── Reputación ── */
  const repEl = document.getElementById('rep-val');
  repEl.textContent = fmtDec(r.rep);
  repEl.style.color = r.rep >= 7 ? '#059669' : r.rep >= 5 ? '#d97706' : '#dc2626';
  document.getElementById('rep-bars').innerHTML = repBarsHtml(r.rep);
  document.getElementById('rep-delta').innerHTML = deltaHtml(r.rep, INITIAL.rep);
  setEl('social-personas', fmt(r.personas_mes));
  flash('rep-val');

  /* ── ODS ── */
  document.getElementById('ods-grid').innerHTML = odsHtml(r.ods);

  /* ── Status bar ── */
  setEl('sb-raee',   fmt(r.raee_kg) + ' kg');
  setEl('sb-co2',    fmt(r.co2_evitado) + ' kg');
  setEl('sb-margen', fmtDec(r.margen_ud) + ' €/ud');
  setEl('sb-rep',    fmtDec(r.rep) + '/10');
  document.getElementById('dot-raee').className   = 'sb-dot ' + (r.raee_kg <= 60 ? 'green' : r.raee_kg <= 80 ? 'orange' : 'red');
  document.getElementById('dot-co2').className    = 'sb-dot ' + (r.co2_evitado > 8000 ? 'green' : r.co2_evitado > 5000 ? 'orange' : 'red');
  document.getElementById('dot-margen').className = 'sb-dot ' + (r.margen_ud >= 15 ? 'green' : r.margen_ud >= 8 ? 'orange' : 'red');
  document.getElementById('dot-rep').className    = 'sb-dot ' + (r.rep >= 7 ? 'green' : r.rep >= 5 ? 'orange' : 'red');

  const nc = Object.values(CRISIS_STATE_MAP).filter(k => STATE[k]).length;
  setEl('sb-crisis', nc === 0 ? 'Ninguna' : `${nc} activa${nc > 1 ? 's' : ''}`);

  /* ── Comparador ── */
  const tMap = { diesel:'Diésel', electrico:'Eléctrico', bicicleta:'Bicicleta' };
  const sMap = { minimo:'1.134 €/mes', medio:'1.400 €/mes', justo:'1.600 €/mes' };
  setEl('c-canib', STATE.canibalizacion + '%');
  setEl('c-trans', tMap[STATE.transporte]);
  setEl('c-social', STATE.programaSocial ? 'Sí' : 'No');
  setEl('c-prov', STATE.proveedor === 'local' ? 'Local/Europeo' : 'Asiático');
  setEl('c-sal', sMap[STATE.salario]);
  setEl('c-unid', r.ud_ef + (r.ud_ef !== STATE.unidades ? ' (ajustado por crisis)' : ''));
  setEl('c-raee', `${fmt(r.raee_kg)} kg → ${fmtDec(r.raee_coste)} €/mes`);
  setEl('c-co2', `~${fmt(r.co2_evitado)} kg`);
  setEl('c-agua', `~${aguaM}M L`);
  setEl('c-margen', `~${fmtDec(r.margen_ud)} €`);
  setEl('c-margen-total', `~${fmt(r.margen_total)} €`);
  setEl('c-rep', fmtDec(r.rep) + '/10');
  setEl('c-impacto', fmt(r.personas_mes) + ' personas/mes');
}


// ════════════════════════════════════════════════════════════
// CRISIS
// ════════════════════════════════════════════════════════════
function toggleCrisis(key) {
  STATE[CRISIS_STATE_MAP[key]] = !STATE[CRISIS_STATE_MAP[key]];
  document.querySelector(`[data-crisis="${key}"]`).classList.toggle('active', STATE[CRISIS_STATE_MAP[key]]);
  updateCrisisAlert();
  render();
}

function updateCrisisAlert() {
  const activeKeys = Object.keys(CRISIS_STATE_MAP).filter(k => STATE[CRISIS_STATE_MAP[k]]);
  const alert = document.getElementById('crisisAlert');

  // Quitar destacados
  document.querySelectorAll('.ctrl-card').forEach(el => el.classList.remove('highlighted'));

  if (activeKeys.length === 0) {
    alert.classList.add('hidden');
    return;
  }

  // Mostrar info de la última crisis activada
  const last = activeKeys[activeKeys.length - 1];
  const d = CRISIS[last];
  const extra = activeKeys.length > 1 ? ` <span style="opacity:.6;font-weight:400">+ ${activeKeys.length - 1} más activa${activeKeys.length > 2 ? 's' : ''}</span>` : '';

  document.getElementById('crisisTitle').innerHTML   = d.titulo + extra;
  document.getElementById('crisisImpacts').innerHTML = d.impacto.map(i => `<li>${i}</li>`).join('');
  document.getElementById('crisisResponse').innerHTML = d.respuesta;
  alert.classList.remove('hidden');

  // Destacar controles relevantes
  d.afecta.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('highlighted');
  });
}


// ════════════════════════════════════════════════════════════
// EVENTOS
// ════════════════════════════════════════════════════════════
function initEvents() {

  /* Sliders */
  document.getElementById('canibalizacion').addEventListener('input', e => {
    STATE.canibalizacion = +e.target.value;
    document.getElementById('val-canib').textContent = STATE.canibalizacion + '%';
    render();
  });
  document.getElementById('unidades').addEventListener('input', e => {
    STATE.unidades = +e.target.value;
    document.getElementById('val-unid').textContent = STATE.unidades;
    render();
  });

  /* Toggle programa social */
  document.getElementById('programaSocial').addEventListener('change', e => {
    STATE.programaSocial = e.target.checked;
    render();
  });

  /* Botones segmentados (transporte, proveedor, salario) */
  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.group;
      const val   = btn.dataset.val;
      document.querySelectorAll(`.seg-btn[data-group="${group}"]`).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (group === 'transporte') STATE.transporte = val;
      if (group === 'proveedor')  STATE.proveedor  = val;
      if (group === 'salario')    STATE.salario    = val;
      render();
    });
  });

  /* Crisis chips */
  document.querySelectorAll('.crisis-chip').forEach(chip => {
    chip.addEventListener('click', () => toggleCrisis(chip.dataset.crisis));
  });

  /* Tabs */
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });
}


// ════════════════════════════════════════════════════════════
// ARRANQUE
// ════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  render();
});
