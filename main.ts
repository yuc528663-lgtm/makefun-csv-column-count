// CSV column count: one integer per input line, the field count.
// Fields are separated by commas outside double-quoted sections; a
// doubled double-quote inside a quoted section is one literal quote.
// Reads the single file in /input, writes /output/<same id>.out.
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the directories locally.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const name = readdirSync(inputDir).find((f) => f.endsWith('.in'));
if (!name) process.exit(1);
const data = readFileSync(join(inputDir, name));

const out: string[] = [];
let commas = 0;
let inQuotes = false;
let lineHasBytes = false;

function endLine(): void {
  out.push(String(commas + 1));
  commas = 0;
  inQuotes = false;
  lineHasBytes = false;
}

for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === 0x0a) {
    endLine();
    continue;
  }
  lineHasBytes = true;
  if (b === 0x22) {
    // double quote
    if (inQuotes && data[i + 1] === 0x22) {
      i++; // doubled quote inside a quoted section: literal, stay in quotes
    } else {
      inQuotes = !inQuotes;
    }
  } else if (b === 0x2c && !inQuotes) {
    commas++;
  }
}
if (lineHasBytes) endLine();

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, name.replace(/\.in$/, '.out')), out.length ? out.join('\n') + '\n' : '');
