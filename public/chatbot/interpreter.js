// Intérprete de intenciones de dominio cerrado. Nunca genera ni ejecuta SQL.
export const clean = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[¿?¡!]/g, '').replace(/\s+/g, ' ').trim();
const unquote = s => s.trim().replace(/^["«“']|["»”']$/g, '').trim();
export function field(value, max, label) {
  const text = unquote(value);
  if (!text || text.length > max) throw new Error(`${label}: escribe entre 1 y ${max} caracteres.`);
  return text;
}
export function interpret(message) {
  const raw = message.trim().replace(/[?.!]$/, '').replace(/^por favor[, ]*/i, '').trim();
  const text = clean(raw);
  if (!text || raw.length > 500) return {type:'invalid'};
  if (/^(hola|buenas|ayuda|que puedes hacer|como funciona)$/.test(text)) return {type:'help'};
  if (/^(si|si, confirmar|confirmar|confirmo|adelante|hazlo)$/.test(text)) return {type:'confirm'};
  if (/^(no|cancelar|cancela|mejor no)$/.test(text)) return {type:'cancel'};
  let match;
  if ((match = /^(?:agrega|agregar|crea|crear|anade|añade|registra|registrar)\s+(?:una\s+|la\s+)?tarea\s*(.*)$/iu.exec(raw))) {
    const rest = match[1].replace(/^[: ]+/, '');
    const pieces = /^(.*?)\s+(?:para el curso|del curso|en el curso|en|para)\s+(.+)$/iu.exec(rest);
    return {type:'create',title:pieces ? unquote(pieces[1]) : unquote(rest),course:pieces ? unquote(pieces[2]) : ''};
  }
  if ((match = /^(?:renombra|renombrar|cambia el (?:nombre|titulo) de|cambiar el (?:nombre|titulo) de)\s+(?:la\s+)?tarea\s+(.+?)\s+(?:a|por)\s+(.+)$/iu.exec(raw))) return {type:'update',target:unquote(match[1]),patch:{title:unquote(match[2])}};
  if ((match = /^(?:cambia|cambiar)\s+(?:el\s+)?curso de\s+(?:la\s+)?tarea\s+(.+?)\s+a\s+(.+)$/iu.exec(raw))) return {type:'update',target:unquote(match[1]),patch:{course:unquote(match[2])}};
  if ((match = /^(?:marca|marcar)\s+(?:la\s+)?tarea\s+(.+?)\s+como\s+(completada|pendiente)$/iu.exec(raw))) return {type:'update',target:unquote(match[1]),patch:{done:clean(match[2]) === 'completada'}};
  if ((match = /^(?:completa|completar|termina|terminar)\s+(?:la\s+)?tarea\s+(.+)$/iu.exec(raw))) return {type:'update',target:unquote(match[1]),patch:{done:true}};
  if ((match = /^(?:elimina|eliminar|borra|borrar|quita)\s+(?:la\s+)?tarea\s+(.+)$/iu.exec(raw))) return {type:'delete',target:unquote(match[1])};
  if (/\b(tareas?|pendientes|completadas)\b/.test(text) && /^(muestra|mostrar|dime|ver|lista|listar|busca|buscar|que|cuales|cuantas|cuenta|tengo|mis|todas|resumen)/.test(text)) {
    const course = /\b(?:del curso|en el curso|de|en)\s+(.+)$/.exec(text)?.[1] || '';
    return {type:/^(cuantas|cuenta)/.test(text) ? 'count' : 'list',done:text.includes('pendiente') ? false : text.includes('completada') ? true : null,course};
  }
  return {type:'unknown'};
}
export function selectTasks(tasks, intent) {
  return tasks.filter(t => (intent.done == null || t.done === intent.done) && (!intent.course || clean(t.course).includes(clean(intent.course))));
}
export function resolveTask(tasks, target, displayedIds) {
  if (/^#?\d+$/.test(target)) {
    const id = displayedIds[Number(target.replace('#','')) - 1];
    return id ? tasks.filter(t => t.id === id) : [];
  }
  const exact = tasks.filter(t => clean(t.title) === clean(target));
  return exact.length ? exact : tasks.filter(t => clean(t.title).includes(clean(target)));
}
export function validatePatch(patch) {
  const result = {};
  if ('title' in patch) result.title = field(patch.title,120,'Título');
  if ('course' in patch) result.course = field(patch.course,60,'Curso');
  if ('done' in patch && typeof patch.done === 'boolean') result.done = patch.done;
  if (!Object.keys(result).length) throw new Error('El cambio no contiene campos permitidos.');
  return result;
}
