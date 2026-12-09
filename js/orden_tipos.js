// ============================================================
//  ORDEN "POR TIPO DE PRODUCTO" DENTRO DE CADA MARCA
// ============================================================
//  Al entrar a una marca, los productos salen agrupados por tipo:
//  todos los shampoos juntos, todos los acondicionadores juntos,
//  todas las cremas de 1 kg juntas, etc. Cada grupo lleva su titulo.
//
//  - El tipo sale del NOMBRE real del producto (el texto del sistema)
//    y de la categoria que ya calcula taxonomy.js. No cambia nombres.
//  - Dentro de cada grupo: por tamano (de menor a mayor), luego por
//    linea de la marca (si tiene universo) y luego por nombre.
//  - El orden "Por linea" y los demas siguen disponibles en "Ordenar".
//
//  Cargar DESPUES de universos.js y ANTES de main.js.
// ============================================================

// Orden en que se muestran los grupos de cada categoria.
const TIPO_ORDEN = {
  'cabello': ['Tratamientos y cremas 1 kg', 'Tratamientos', 'Cremas para peinar', 'Shampoos', 'Acondicionadores',
    'Geles', 'Ceras', 'Peinado y definición', 'Aceites capilares', 'Mascarillas capilares', 'Ampollas y cápsulas',
    'Coloración', 'Sets y kits'],
  'skincare': ['Limpiadores', 'Agua micelar', 'Toallitas', 'Tónicos y pads', 'Sérums y ampollas',
    'Cremas e hidratación', 'Contorno de ojos', 'Mascarillas', 'Mascarillas para ojos', 'Protección solar', 'Sets y kits'],
  'cuidado-corporal': ['Exfoliantes', 'Baño y ducha', 'Cremas y mantequillas', 'Aceites corporales', 'Afeitado',
    'Brumas corporales', 'Cuidado de labios', 'Desodorantes', 'Toallitas corporales y de bebé'],
  'maquillaje': ['Bases y cushions', 'Correctores y polvos', 'Mejillas', 'Ojos y cejas', 'Labios']
};

function tipoNombre(p) { return String(p.name || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

// Tamano en gramos / mililitros (1 kg = 1000). 0 si el nombre no lo dice.
function tipoTamano(p) {
  if (p._tt !== undefined) return p._tt;
  const m = tipoNombre(p).match(/(\d+(?:[.,]\d+)?)\s*(KG|KILO|GRS?|G|ML|LTS?|L|OZ)\b/);
  let v = 0;
  if (m) {
    v = parseFloat(m[1].replace(',', '.'));
    if (/^(KG|KILO|L|LT|LTS)$/.test(m[2])) v *= 1000;
    if (m[2] === 'OZ') v *= 28.35;
  }
  return (p._tt = v);
}

// Grupo (tipo de producto) de cada articulo.
function tipoGrupo(p) {
  if (p._tg) return p._tg;
  const n = tipoNombre(p), t = p.tipo, c = p.cat;
  let g = t && t !== 'Otros' ? t : `Otros · ${catName(c)}`;
  if (c === 'cabello') {
    if (t === 'Sets capilares') g = 'Sets y kits';
    else if (/SHAMP|\bSHP\b|CHAMP/.test(n)) g = 'Shampoos';
    else if (/ACONDI|\bACD\b|CONDITIONER/.test(n)) g = 'Acondicionadores';
    else if (/\bGEL\b/.test(n)) g = 'Geles';
    else if (tipoTamano(p) >= 900 && /TRAT|CREMA|MASCARILLA|GELATINA/.test(n)) g = 'Tratamientos y cremas 1 kg';
    else if (t === 'Peinado y definición') {
      if (/\bGEL\b/.test(n)) g = 'Geles';
      else if (/PEINAR|PENTEAR|LEAVE/.test(n)) g = 'Cremas para peinar';
      else if (/\bCERA\b/.test(n)) g = 'Ceras';
    } else if (t === 'Tratamientos' || t === 'Otros') {
      if (tipoTamano(p) >= 900 && !/ACEITE|AMPOLL|CAPSULA/.test(n)) g = 'Tratamientos y cremas 1 kg';
      else if (/AMPOLL|AMPOLA|CAPSULA/.test(n)) g = 'Ampollas y cápsulas';
      else if (/MASCARILLA|MASK|MASCARA/.test(n)) g = 'Mascarillas capilares';
      else if (/ACEITE|\bOLEO\b|\bOIL\b/.test(n)) g = 'Aceites capilares';
      else if (/PEINAR|PENTEAR/.test(n)) g = 'Cremas para peinar';
      else g = 'Tratamientos';
    }
  } else if (c === 'skincare') {
    if (t === 'Limpieza') g = /TOALL|TOLLAS|WIPES/.test(n) ? 'Toallitas' : /MICELAR/.test(n) ? 'Agua micelar' : 'Limpiadores';
    else if (t === 'Mascarillas' && /OJOS|\bEYE/.test(n)) g = 'Mascarillas para ojos';
    else if (t !== 'Sets y kits' && t !== 'Mascarillas' && /CONTORNO|P\/OJOS|\bEYE CREAM/.test(n)) g = 'Contorno de ojos';
  } else if (c === 'cuidado-corporal') {
    if (/TOALL|WIPES/.test(n)) g = 'Toallitas corporales y de bebé';
  }
  return (p._tg = g);
}

// Departamento principal de la marca primero (el que tiene mas productos).
function tipoRangoCategorias(list) {
  const cuenta = {};
  list.forEach(p => { cuenta[p.cat] = (cuenta[p.cat] || 0) + 1; });
  const orden = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a] || catIndex({ cat: a }) - catIndex({ cat: b }));
  const r = {}; orden.forEach((c, i) => { r[c] = i; });
  return r;
}
function tipoRangoGrupo(p) {
  const orden = TIPO_ORDEN[p.cat];
  const g = tipoGrupo(p);
  if (orden) { const i = orden.indexOf(g); if (i >= 0) return i; }
  if (/^Otros · /.test(g)) return 999;
  return 100 + typeIndex(p);
}
function tipoRangoLinea(p) {
  if (typeof universoDe !== 'function') return 0;
  const u = universoDe(p.brand);
  if (!u) return 0;
  const i = uvOrden(u).indexOf(lineaDe(p));
  return i < 0 ? 999 : i;
}

SORT_OPTIONS.unshift(['tipo', 'Por tipo de producto', r => r.kind === 'brand']);

const _tpSortList = sortList;
sortList = function (list, sort) {
  if (sort !== 'tipo') return _tpSortList(list, sort);
  const rc = tipoRangoCategorias(list);
  return list.slice().sort((a, b) =>
    (rc[a.cat] - rc[b.cat]) ||
    (tipoRangoGrupo(a) - tipoRangoGrupo(b)) ||
    TEXT_ORDER.compare(tipoGrupo(a), tipoGrupo(b)) ||
    ((tipoTamano(a) || 1e9) - (tipoTamano(b) || 1e9)) ||
    (tipoRangoLinea(a) - tipoRangoLinea(b)) ||
    TEXT_ORDER.compare(prettyName(a), prettyName(b)));
};

const _tpDefaultSort = defaultSort;
defaultSort = function (r) {
  if (r.kind === 'brand') return 'tipo';
  return _tpDefaultSort(r);
};

// Titulo de cada grupo dentro del listado.
let tpUltimo = null;
const _tpGroupHeaders = groupHeadersHTML;
groupHeadersHTML = function (p) {
  if (listingState.sort !== 'tipo' || viewMode === 'list') return _tpGroupHeaders(p);
  if (filteredProducts[0] === p) tpUltimo = null;
  const k = p.cat + '|' + tipoGrupo(p);
  if (k === tpUltimo) return '';
  tpUltimo = k;
  const n = filteredProducts.filter(x => x.cat === p.cat && tipoGrupo(x) === tipoGrupo(p)).length;
  return `<div class="grid-group grid-tipo tone-${deptTone(p.dept)}"><i></i>${escapeHtml(tipoGrupo(p))}<span>${fmt(n)}</span></div>`;
};
