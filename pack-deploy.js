// 打包脚本：把静态站点文件打成一个 zip，供 EdgeOne Pages 上传
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SRC = 'E:/Embedded_Projects/02_Code_Projects/AI_Coding_Projects/AI_JYang_Blog';
const OUT = path.join(SRC, 'edgeone-deploy.zip');
const INCLUDE = ['index.html', 'about.md', 'css', 'js', 'posts', '.nojekyll', 'README.md'];

// ---------- 收集文件 ----------
const entries = [];
function collect(p, rel) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    for (const name of fs.readdirSync(p)) collect(path.join(p, name), rel + '/' + name);
  } else {
    entries.push({ rel, full: p, size: st.size });
  }
}
for (const item of INCLUDE) {
  const full = path.join(SRC, item);
  if (fs.existsSync(full)) collect(full, item);
}

// ---------- ZIP 写入 ----------
const buffers = [];
const central = [];
let offset = 0;

function dosDateTime(d) {
  const time = ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((d.getSeconds() / 2) & 0x1f);
  const date = (((d.getFullYear() - 1980) & 0x7f) << 9) | (((d.getMonth() + 1) & 0x0f) << 5) | (d.getDate() & 0x1f);
  return { time, date };
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = (crc ^ buf[i]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const now = new Date();
const { time, date } = dosDateTime(now);

for (const e of entries) {
  const data = fs.readFileSync(e.full);
  const isText = /\.(html|css|js|md|json|txt)$/i.test(e.rel) || e.rel === '.nojekyll';
  const stored = isText ? zlib.deflateRawSync(data, { level: 9 }) : data;
  const useDeflate = isText && stored.length < data.length;
  const body = useDeflate ? stored : data;
  const method = useDeflate ? 8 : 0;
  const crc = crc32(data);
  const nameBuf = Buffer.from(e.rel, 'utf8');

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0, 6);
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(date, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);

  buffers.push(local, nameBuf, body);

  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0);
  cen.writeUInt16LE(20, 4);
  cen.writeUInt16LE(20, 6);
  cen.writeUInt16LE(0, 8);
  cen.writeUInt16LE(method, 10);
  cen.writeUInt16LE(time, 12);
  cen.writeUInt16LE(date, 14);
  cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(body.length, 20);
  cen.writeUInt32LE(data.length, 24);
  cen.writeUInt16LE(nameBuf.length, 28);
  cen.writeUInt16LE(0, 30);
  cen.writeUInt16LE(0, 32);
  cen.writeUInt16LE(0, 34);
  cen.writeUInt16LE(0, 36);
  cen.writeUInt32LE(0, 38);
  cen.writeUInt32LE(offset, 42);
  central.push(cen, nameBuf);

  offset += local.length + nameBuf.length + body.length;
}

const cenBuf = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(0, 4);
end.writeUInt16LE(0, 6);
end.writeUInt16LE(entries.length, 8);
end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(cenBuf.length, 12);
end.writeUInt32LE(offset, 16);
end.writeUInt16LE(0, 20);

fs.writeFileSync(OUT, Buffer.concat([...buffers, cenBuf, end]));

const total = entries.reduce((s, e) => s + e.size, 0);
console.log('files: ' + entries.length);
console.log('raw:   ' + (total / 1024).toFixed(1) + ' KB');
console.log('zip:   ' + (fs.statSync(OUT).size / 1024).toFixed(1) + ' KB');
console.log('out:   ' + OUT);
console.log('--- 文件清单 ---');
for (const e of entries) console.log('  ' + e.rel + '  (' + e.size + ' B)');