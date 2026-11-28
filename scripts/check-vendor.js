const crypto = require('node:crypto');
const fs = require('node:fs');

const expected = new Map([
  ['vendor/pdf-lib/pdf-lib.min.js', '0f9a5cad07941f0826586c94e089d89b918c46e5c17cf2d5a3c6f666e3bc694f'],
  ['vendor/pdfjs/pdf.min.mjs', '44ec6f011027ee77791386b66c14876a5fc29e20bf0433c07c6726fff7212b72'],
  ['vendor/pdfjs/pdf.worker.min.mjs', 'bd88805178a26c729db8c0107a5b630cb900ec070f4d8c7529a3e45530afd41d'],
]);

for (const [file, wanted] of expected) {
  const bytes = fs.readFileSync(file);
  const actual = crypto.createHash('sha256').update(bytes).digest('hex');
  if (actual !== wanted) throw new Error(`${file} checksum changed; regenerate intentionally and update scripts/check-vendor.js`);
}

const pdfVersion = require('pdfjs-dist/package.json').version;
const pdfEngine = fs.readFileSync('vendor/pdfjs/pdf.min.mjs', 'utf8');
const pdfWorker = fs.readFileSync('vendor/pdfjs/pdf.worker.min.mjs', 'utf8');
if (pdfVersion !== '4.10.38' || !pdfEngine.includes(`apiVersion:"${pdfVersion}"`) || !pdfWorker.includes(`c="${pdfVersion}"`)) {
  throw new Error(`PDF.js API/worker version pairing is invalid (package ${pdfVersion})`);
}

console.log(`Pinned vendor checksums and PDF.js ${pdfVersion} pairing: OK`);
