// Subconjunto para la muestra web. No persiste ni sincroniza contactos.
export const MAX_INPUT_LENGTH = 5000;

export function normalizePhone(phone) {
  // Se limita a ASCII: no mezclar sistemas de dígitos silenciosamente.
  if (/[^\x00-\x7f]/u.test(phone)) return null;
  const uid = phone.replace(/[^0-9]/g, "");
  return uid.length >= 8 ? uid : null;
}

export function parseContacts(text) {
  if (typeof text !== "string" || text.length > MAX_INPUT_LENGTH) {
    throw new Error("Cada lista admite como máximo 5000 caracteres.");
  }
  return text.split(/\r?\n/).flatMap((line, index) => {
    if (!line.trim()) return [];
    const parts = line.split(";");
    const name = (parts[0] || "").trim();
    const phone = (parts[1] || "").trim();
    const uid = normalizePhone(phone);
    return [{line: index + 1, name, phone, uid,
      valid: parts.length === 2 && Boolean(name) && Boolean(uid)}];
  });
}

export function compareContacts(masterText, incomingText) {
  const masterRows = parseContacts(masterText);
  const invalidMaster = masterRows.find((row) => !row.valid);
  if (invalidMaster) {
    throw new Error(`Revisa la línea ${invalidMaster.line} de la lista maestra: usa Nombre; teléfono con al menos 8 dígitos ASCII.`);
  }
  const master = new Map();
  for (const row of masterRows) {
    if (master.has(row.uid)) {
      throw new Error(`La lista maestra repite el teléfono de la línea ${row.line}. Corrige la maestra antes de comparar.`);
    }
    master.set(row.uid, row);
  }
  const summary = {added: 0, existing: 0, review: 0};
  const rows = parseContacts(incomingText).map((row) => {
    let status, detail;
    if (!row.valid) {
      status = "review";
      detail = "Formato incompleto o menos de 8 dígitos ASCII. No se agrega.";
    } else if (master.has(row.uid)) {
      const previous = master.get(row.uid);
      if (previous.name === row.name) {
        status = "existing";
        detail = "El teléfono y el nombre ya aparecen en la lista. No se agrega.";
      } else {
        status = "review";
        detail = `El teléfono ya corresponde a ${previous.name}. Revisa el nombre; no se agrega.`;
      }
    } else {
      status = "added";
      detail = "Teléfono nuevo en esta comparación. Se agregaría una vez.";
      master.set(row.uid, row);
    }
    summary[status] += 1;
    return {...row, status, detail};
  });
  return {rows, summary, masterSize: master.size};
}
