import { guestSchema, normalizeGuestName } from "@/lib/wedding-rules";
export function parseGuestRows(input: unknown[][]) {
  const rows = input.filter(row => row.some(cell => String(cell ?? "").trim()));
  if (!rows.length) throw new Error("O arquivo está vazio.");
  const header = (rows[0] ?? []).map(cell => normalizeGuestName(String(cell ?? "")));
  const nameIndex = header.findIndex(v => ["nome", "nome completo", "convidado"].includes(v));
  const companionIndex = header.findIndex(v => ["acompanhantes", "qtdacompanhantes", "qtd acompanhantes", "acompanhantes permitidos"].includes(v));
  const data = nameIndex >= 0 ? rows.slice(1) : rows;
  const seen = new Set<string>();
  return data.map((row,i) => {
    const name = String(row[nameIndex >= 0 ? nameIndex : 0] ?? "").trim();
    const raw = String(row[companionIndex >= 0 ? companionIndex : 1] ?? "").trim();
    if (raw && !/^\d+$/.test(raw)) throw new Error(`Linha ${i+1}: acompanhantes inválidos.`);
    const guest = guestSchema.safeParse({ full_name:name, allowed_companions: raw ? Number(raw) : 0 });
    if (!guest.success) throw new Error(`Linha ${i+1}: confira o nome completo e acompanhantes.`);
    const normalized = normalizeGuestName(name);
    if (seen.has(normalized)) throw new Error(`Nome repetido no arquivo: ${name}.`);
    seen.add(normalized); return guest.data;
  });
}
export function parseGuestText(text: string) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  return parseGuestRows(lines.map(line => {
    const delimiter = line.includes(";") ? ";" : ",";
    const cells: string[] = []; let cell = ""; let quoted = false;
    for (let i=0;i<line.length;i++) { const char=line[i]; if(char==='"'){if(quoted && line[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(char===delimiter && !quoted){cells.push(cell);cell="";}else cell+=char; }
    cells.push(cell); return cells;
  }));
}
export async function readGuestFile(file: File) {
  if (file.size > 10*1024*1024) throw new Error("Envie um arquivo de até 10 MB.");
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "csv" || extension === "txt") return parseGuestText(await file.text());
  if (extension !== "xlsx" && extension !== "xls") throw new Error("Use CSV, TXT, XLSX ou XLS.");
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(await file.arrayBuffer(), { type:"array", cellFormula:false, cellHTML:false });
  const sheetName = workbook.SheetNames[0]; const sheet = sheetName ? workbook.Sheets[sheetName] : undefined;
  if (!sheet) throw new Error("Nenhuma planilha encontrada.");
  return parseGuestRows(XLSX.utils.sheet_to_json<unknown[]>(sheet, { header:1, defval:"" }));
}