// GLSL surface -> node-shading (TSL) module for the map engine.
// node build.mjs in.glsl name out.js
// uniform/varying lines become inputs X.name; other top-level variables become shared vars (outputs);
// functions that touch shared vars are inlined, pure ones stay real shader functions.
import fs from 'fs';
import * as TSLM from 'three/tsl';
import GLSLDecoder from 'three/examples/jsm/transpiler/GLSLDecoder.js';
import TSLEncoder from 'three/examples/jsm/transpiler/TSLEncoder.js';
import Transpiler from 'three/examples/jsm/transpiler/Transpiler.js';
const [,, inp, name, out] = process.argv;
let src = fs.readFileSync(inp, 'utf8');
src = src.replace(/\/\*[\s\S]*?\*\//g, '');
// bare { } blocks are not read by the converter: make them if(true) blocks
src = src.split('\n').map(L => /^\s*(vec3|float|vec2|vec4|int|void)\s+\w+\(.*\)\{/.test(L) ? L : L.replace(/^(\s*)\{/, '$1if(true){').replace(/([;}])\{/g, '$1if(true){').replace(/\)\{\{/g, '){if(true){')).join('\n');
// split 'float a=1.,b=2.;' (and uniform/varying lists) into one declaration per statement: the converter reads only the first otherwise
{const TY=/^(?:(uniform|varying|attribute|flat varying)\s+)?(float|vec2|vec3|vec4|int|bool|mat2|mat3|sampler2D)\s+([A-Za-z_]\w*)\s*([=,;\[])/;let o='',i=0;
 while(i<src.length){const prev=o.replace(/\s+$/,'').slice(-1);const at=(i===0||';{}\n'.includes(prev)||o.endsWith('else '));const m=at?TY.exec(src.slice(i,i+200)):null;
  if(m){let j=i+m[0].length-1-0,d=0;const st=i+(m[1]?m[1].length+1:0)+0;let k=i;while(k<src.length){const c=src[k];if(c==='('||c==='[')d++;else if(c===')'||c===']')d--;else if(c===';'&&d===0)break;k++}
   const body=src.slice(i,k);const pre=(m[1]?m[1]+' ':'')+m[2]+' ';const rest=body.slice(body.indexOf(m[2])+m[2].length).trim();const parts=[];let dd=0,cur='';for(const c of rest){if(c==='('||c==='[')dd++;if(c===')'||c===']')dd--;if(c===','&&dd===0){parts.push(cur);cur=''}else cur+=c}parts.push(cur);
   o+=parts.map(x=>pre+x.trim()+';').join('');i=k+1;continue}
  o+=src[i];i++}
 src=o.replace(/flat varying/g,'varying');}
// GLSL variables named like node functions (mul, mod, ...) would hide them: rename
{const dec=new Set([...src.matchAll(/\b(?:float|vec2|vec3|vec4|int|bool|mat2)\s+([A-Za-z_]\w*)\s*[=;,)]/g)].map(m=>m[1]));for(const n of dec)if(typeof TSLM[n]==='function'&&!['main'].includes(n))src=src.replace(new RegExp('\\b'+n+'\\b(?!\\s*\\()','g'),'v_'+n);}
let js = new Transpiler(new GLSLDecoder(), new TSLEncoder()).parse(src);
const imp = (js.match(/import \{([^}]*)\} from 'three\/tsl';/) || [, ''])[1].split(',').map(s => s.trim()).filter(Boolean);
js = js.replace(/^\/\/.*\n/, '').replace(/import \{[^}]*\} from 'three\/tsl';\n/, '');
const inputs = [], shared = [];
js = js.replace(/^const (\w+) = (uniform|varying|attribute|texture)\(.*\);$/gm, (m, n) => { inputs.push(n); return `const ${n} = X.${n};`; });
js = js.replace(/^const (\w+) = (?!X\.)(.*);$/gm, (m, n, e) => { shared.push(n); return `const ${n} = ${e}.toVar('${n}');`; });
// split into functions
const fns = [];
js = js.replace(/export const (\w+) = \/\*@__PURE__\*\/ Fn\( (?:\( \[([^\]]*)\] \)|\(\)) => \{([\s\S]*?)\n\}, (\{[^}]*\}) \);/g, (m, n, args, body, lay) => { args = args || '';
  const usesShared = [...shared, ...inputs].some(s => new RegExp('\\b' + s + '\\b').test(body)) || /\b(linearToOutputTexel|inverseTransformDirection|transformDirection)\b/.test(body);
  // mutable locals: everything declared with const inside a function becomes a var
  // each value starts where it is declared (three builds a value lazily, at its first use, which may sit inside a branch)
  body = body.replace(/^(\t+)const (\w+) = (.*);$/gm, (mm, t, v, e) => /^property\(/.test(e) ? `${t}const ${v} = ${e}.toVar();` : `${t}const ${v} = ${e}.toVar(); ${v}.assign(${v});`);
  // shared values start at the top of every entry function
  if (/^(colorMain|normalMain|roughMain|metalMain|emissiveMain|smMain)/.test(n) && shared.length) body = '\n\t' + shared.map(x => `${x}.assign(${x});`).join('') + body;
  // GLSL passes values in by copy and lets a function change its copy; WebGPU's shading language does not: copy such inputs first
  { const ps = args.split(',').map(x => x.trim()).filter(Boolean); for (const p of ps) { if (new RegExp('\\b' + p + '(\\.[xyzw]+)?\\.(assign|addAssign|subAssign|mulAssign|divAssign)\\(').test(body)) { body = body.replace(new RegExp('\\b' + p + '\\b', 'g'), p + '_v'); args = args.replace(new RegExp('\\b' + p + '\\b'), p); body = `\n\tconst ${p}_v = ${p}.toVar(); ${p}_v.assign(${p}_v);` + body; } } }
  fns.push(n);
  return `const ${n} = Fn( ( [${args}] ) => {${body}\n}${usesShared ? '' : ', ' + lay} );`;
});
// the converter sometimes writes a bare number before a method call (.4.mul(x)): make it a node
js = js.replace(/(?<![\w)\].])- ?(\d*\.\d+|\d+\.\d*|\d+)\.(mul|div|pow)\(/g, 'float(-$1).$2(');
js = js.replace(/(?<![\w)\].])(\d*\.\d+|\d+\.\d*|\d+)\.(mul|add|sub|div|negate|pow)\(/g, 'float($1).$2(');
const all = [...new Set([...imp, 'Fn', 'sRGBTransferOETF', 'vec4', 'float'])];
const res = `/* generated by ng/build.mjs from ${inp.split('/').pop()}: do not edit by hand */\nwindow.NGS=window.NGS||{};NGS.${name}=(X)=>{const{${all.join(',')}}=TSL;\nconst linearToOutputTexel=c=>vec4(sRGBTransferOETF(c.xyz),c.w),inverseTransformDirection=(d,m)=>TSL.normalize(vec4(d,0).mul(m).xyz),transformDirection=(d,m)=>TSL.normalize(m.mul(vec4(d,0)).xyz);\n${js}\nreturn{${[...fns, ...shared].join(',')}};};\n`;
fs.writeFileSync(out, res);
console.log('inputs', inputs.join(' '), '| shared', shared.join(' '), '| fns', fns.join(' '));
