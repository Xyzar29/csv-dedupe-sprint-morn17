// Writes the judged entry: a complete, lean Node CSV-dedupe program.
// Contract it implements: read /input/<id>.in (or argv input/output),
// header printed once unchanged, exact duplicate data rows removed
// keeping first occurrence and original order, rows compared as whole
// lines, a single trailing empty line ignored, every output line
// ending in a newline, written to /output/<id>.out.
import { mkdirSync, writeFileSync } from "node:fs";

const entry = `import{readFileSync,writeFileSync,readdirSync,mkdirSync}from'node:fs';
// Fast CSV dedupe: one pass, O(rows). Header once, unchanged; exact
// duplicate rows (whole lines) dropped, first occurrence/order kept.
// Whole-file sync I/O, one Set, one join: no per-row streams.
function dedupe(input,output){
 const lines=readFileSync(input,'utf8').split(/\\r?\\n/);
 if(lines.at(-1)==='')lines.pop(); // ignore one trailing empty line
 const seen=new Set(),out=lines.length?[lines[0]]:[];
 for(let i=1;i<lines.length;i++){
  const before=seen.size;
  seen.add(lines[i]); // single lookup: size grows only for a new row
  if(seen.size!==before)out.push(lines[i]);
 }
 writeFileSync(output,out.length?out.join('\\n')+'\\n':'');
}
const[argIn,argOut]=process.argv.slice(2);
if(argIn&&argOut)dedupe(argIn,argOut);
else{
 mkdirSync('/output',{recursive:true});
 for(const name of readdirSync('/input'))
  if(name.endsWith('.in'))
   dedupe('/input/'+name,'/output/'+name.slice(0,-3)+'.out');
}
`;

const dir = process.env.OUTPUT_DIR || "/output";
mkdirSync(dir, { recursive: true });
writeFileSync(dir + "/entry.txt", entry);
