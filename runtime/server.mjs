import http from "node:http";
import https from "node:https";
import net from "node:net";
import dns from "node:dns/promises";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import { promisify } from "node:util";

const inflateRaw = promisify(zlib.inflateRaw);
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.join(ROOT, "dist");
const PAGE_ZIP = "https://github.com/Aditya1404Sal/wasmdroid/releases/download/v0.0.1/wasmdroid-page.zip";
const RELEASE = "https://github.com/Aditya1404Sal/wasmdroid/releases/download/v0.0.1/";
const IMAGE = "android-25b3694716302df8.erofs";
const SNAPSHOTS = new Set([
  "set-1080-4cpus-data.kwsparse.gz","set-1080-4cpus-home.kwsnap.gz",
  "set-1080-8cpus-data.kwsparse.gz","set-1080-8cpus-home.kwsnap.gz",
  "set-1440-4cpus-data.kwsparse.gz","set-1440-4cpus-home.kwsnap.gz",
  "set-1440-8cpus-data.kwsparse.gz","set-1440-8cpus-home.kwsnap.gz"
]);
const HOST = process.env.PUBLIC_HOST || "wasmdroid-mh-916ea8.subhub.tr";
const ISOLATION = {
  "Cross-Origin-Opener-Policy":"same-origin",
  "Cross-Origin-Embedder-Policy":"require-corp",
  "Cross-Origin-Resource-Policy":"same-origin",
  "X-Wasmdroid":"1"
};
const MAX_STREAMS=5, CREDIT=128;
const packet=(type,id,payload=Buffer.alloc(0))=>{
  const b=Buffer.alloc(5+payload.length); b[0]=type; b.writeUInt32LE(id,1); payload.copy(b,5); return b;
};
function headers(res,extra={}) { for(const [k,v] of Object.entries({...ISOLATION,...extra})) res.setHeader(k,v); }
function privateIP(ip) {
  if(net.isIPv4(ip)) {
    const a=ip.split(".").map(Number);
    return a[0]===0||a[0]===10||a[0]===127||a[0]>=224||
      (a[0]===169&&a[1]===254)||(a[0]===172&&a[1]>=16&&a[1]<=31)||
      (a[0]===192&&a[1]===168)||(a[0]===100&&a[1]>=64&&a[1]<=127);
  }
  const x=ip.toLowerCase();
  return x==="::"||x==="::1"||x.startsWith("fc")||x.startsWith("fd")||
    /^fe[89ab]/.test(x)||x.startsWith("::ffff:")||x.startsWith("2001:db8:");
}
async function publicAddress(host) {
  const h=host.replace(/^\[|\]$/g,"").toLowerCase();
  if(!h||h==="localhost"||h.endsWith(".localhost")||h.endsWith(".local")) throw Error("blocked");
  if(net.isIP(h)) { if(privateIP(h)) throw Error("blocked"); return h; }
  if(!/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(h)) throw Error("blocked");
  const records=await dns.lookup(h,{all:true,verbatim:true});
  if(!records.length||records.some(r=>privateIP(r.address))) throw Error("blocked");
  return records[0].address;
}
async function ensureDist() {
  try { await fs.access(path.join(DIST,"index.html")); return; } catch {}
  await fs.mkdir(DIST,{recursive:true});
  const zipPath=path.join(os.tmpdir(),"wasmdroid-page.zip");
  const response=await fetch(PAGE_ZIP,{redirect:"follow"});
  if(!response.ok) throw Error("WasmDroid page download failed: "+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes.length>150*1024*1024) throw Error("Page archive unexpectedly large");
  await fs.writeFile(zipPath,bytes);
  const zip=await fs.readFile(zipPath);
  let eocd=-1;
  for(let i=zip.length-22;i>=Math.max(0,zip.length-65557);i--) if(zip.readUInt32LE(i)===0x06054b50){eocd=i;break;}
  if(eocd<0) throw Error("Invalid page ZIP (directory missing)");
  const count=zip.readUInt16LE(eocd+10), cdOffset=zip.readUInt32LE(eocd+16);
  let p=cdOffset;
  for(let n=0;n<count;n++) {
    if(zip.readUInt32LE(p)!==0x02014b50) throw Error("Invalid ZIP directory");
    const method=zip.readUInt16LE(p+10), csize=zip.readUInt32LE(p+20);
    const nlen=zip.readUInt16LE(p+28), elen=zip.readUInt16LE(p+30), clen=zip.readUInt16LE(p+32);
    const local=zip.readUInt32LE(p+42), name=zip.subarray(p+46,p+46+nlen).toString("utf8");
    p+=46+nlen+elen+clen;
    if(!name||name.startsWith("/")||name.split("/").some(s=>s===".."||s==="")) continue;
    if(name.endsWith("/")) { await fs.mkdir(path.join(DIST,name),{recursive:true}); continue; }
    if(zip.readUInt32LE(local)!==0x04034b50) throw Error("Invalid ZIP entry");
    const ln=zip.readUInt16LE(local+26), le=zip.readUInt16LE(local+28);
    const start=local+30+ln+le, compressed=zip.subarray(start,start+csize);
    let data;
    if(method===0) data=compressed;
    else if(method===8) data=await inflateRaw(compressed);
    else throw Error("Unsupported ZIP compression method");
    const target=path.join(DIST,name);
    await fs.mkdir(path.dirname(target),{recursive:true});
    await fs.writeFile(target,data);
  }
  await fs.rm(zipPath,{force:true});
  await patchWisp(DIST);
}
async function patchWisp(dir) {
  for(const entry of await fs.readdir(dir,{withFileTypes:true})) {
    const file=path.join(dir,entry.name);
    if(entry.isDirectory()) { await patchWisp(file); continue; }
    if(entry.isSymbolicLink()) continue;
    const st=await fs.stat(file); if(st.size>40*1024*1024) continue;
    let data; try { data=await fs.readFile(file); if(data.includes(0)) continue; } catch { continue; }
    const text=data.toString("utf8");
    const replaced=text.replaceAll("ws://127.0.0.1:8497/wisp/","wss://"+HOST+"/wisp/");
    if(replaced!==text) await fs.writeFile(file,replaced);
  }
}
const MIME={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".wasm":"application/wasm",".ico":"image/x-icon",".woff2":"font/woff2"};
async function proxyAsset(req,res,name) {
  const target=new URL(encodeURIComponent(name),RELEASE);
  const h={}; for(const k of ["range","if-range","if-none-match","if-modified-since"]) if(req.headers[k]) h[k]=req.headers[k];
  const upstream=await fetch(target,{method:req.method,headers:h,redirect:"follow"});
  res.statusCode=upstream.status;
  headers(res,{"Cache-Control":"public, max-age=31536000, immutable","Content-Type":"application/octet-stream"});
  for(const k of ["content-length","content-range","accept-ranges","etag","last-modified"]) { const v=upstream.headers.get(k); if(v) res.setHeader(k,v); }
  if(req.method==="HEAD"||!upstream.body){res.end();return;}
  for await(const chunk of upstream.body) { if(res.destroyed) break; if(!res.write(Buffer.from(chunk))) await new Promise(r=>res.once("drain",r)); }
  res.end();
}
function staticFile(req,res,urlPath) {
  let decoded; try { decoded=decodeURIComponent(urlPath); } catch { res.writeHead(400,ISOLATION).end("Bad path"); return; }
  if(decoded.includes("\0")||decoded.split("/").includes("..")) {res.writeHead(400,ISOLATION).end("Bad path");return;}
  let file=path.join(DIST,decoded===" /"?"index.html":decoded.replace(/^\/+/,""));
  if(decoded==="/"||decoded.endsWith("/")) file=path.join(DIST,decoded.replace(/^\/+/,""),"index.html");
  fs.stat(file).then(st=>{
    if(!st.isFile()) throw Error("not file");
    headers(res,{"Content-Type":MIME[path.extname(file).toLowerCase()]||"application/octet-stream","Cache-Control":file.endsWith(".html")?"no-cache":"public, max-age=3600","Content-Length":st.size});
    if(req.method==="HEAD"){res.end();return;}
    fs.createReadStream(file).on("error",()=>res.destroy()).pipe(res);
  }).catch(()=>{res.writeHead(404,{...ISOLATION,"Content-Type":"text/plain"}).end("Not found");});
}
function websocket(req,socket,head) {
  const origin=req.headers.origin;
  let originHost=""; try { originHost=new URL(origin).host; } catch {}
  if(originHost!==req.headers.host||req.headers["sec-websocket-version"]!=="13"||!req.headers["sec-websocket-key"]) {socket.write("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");socket.destroy();return;}
  const accept=crypto.createHash("sha1").update(req.headers["sec-websocket-key"]+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  socket.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+accept+"\r\n\r\n");
  let buf=Buffer.from(head||[]), ended=false, fragments=[],fragOpcode=0;
  const streams=new Map();
  const send=(data,opcode=2)=>{if(ended||socket.destroyed)return;const b=Buffer.from(data);let h;if(b.length<126){h=Buffer.from([0x80|opcode,b.length]);}else if(b.length<65536){h=Buffer.alloc(4);h[0]=0x80|opcode;h[1]=126;h.writeUInt16BE(b.length,2);}else{h=Buffer.alloc(10);h[0]=0x80|opcode;h[1]=127;h.writeBigUInt64BE(BigInt(b.length),2);}socket.write(Buffer.concat([h,b]));};
  const closeStream=(id,reason=2)=>{const state=streams.get(id);if(!state)return;streams.delete(id);state.socket.destroy();send(packet(4,id,Buffer.from([reason])));};
  const shutdown=()=>{if(ended)return;ended=true;for(const s of streams.values())s.destroy();streams.clear();socket.destroy();};
  function handleMessage(m) {
    if(m.length<5)return;const type=m[0],id=m.readUInt32LE(1),s=streams.get(id);
    if(type===1){
      if(m.length<9||id===0||s){send(packet(4,id,Buffer.from([0x41])));return;}
      const at=m[5],port=m.readUInt16LE(6),host=m.subarray(8).toString("utf8").trim();
      if(at!==1||![80,443].includes(port)||!host||host.length>253){send(packet(4,id,Buffer.from([0x48])));return;}
      if(streams.size>=MAX_STREAMS){send(packet(4,id,Buffer.from([0x42])));return;}
      (async()=>{let address;try{address=await publicAddress(host);}catch{send(packet(4,id,Buffer.from([0x48])));return;}
        if(ended)return;
        const conn=net.connect({host:address,port});const state={socket:conn,used:0};streams.set(id,state);
        conn.on("connect",()=>{if(streams.get(id)!==state)return;});
        conn.on("data",d=>send(packet(2,id,d)));
        conn.on("error",()=>closeStream(id,3));
        conn.on("close",()=>{if(streams.get(id)===state)closeStream(id,2);});
      })();return;
    }
    if(!s)return;
    if(type===2){const data=m.subarray(5);if(data.length)s.socket.write(data);if(++s.used>=CREDIT/2){s.used=0;send(packet(3,id,Buffer.from([CREDIT&255,CREDIT>>8,0,0])));}}
    else if(type===4)closeStream(id,2);
  }
  function parse() {
    while(buf.length>=2){
      const a=buf[0],b=buf[1],fin=!!(a&0x80),opcode=a&15,masked=!!(b&0x80);let len=b&127,off=2;
      if(!masked){shutdown();return;}
      if(len===126){if(buf.length<4)return;len=buf.readUInt16BE(2);off=4;}
      else if(len===127){if(buf.length<10)return;const big=buf.readBigUInt64BE(2);if(big>16n*1024n*1024n){shutdown();return;}len=Number(big);off=10;}
      if(buf.length<off+4+len)return;
      const mask=buf.subarray(off,off+4);off+=4;const payload=Buffer.from(buf.subarray(off,off+len));buf=buf.subarray(off+len);
      for(let i=0;i<payload.length;i++)payload[i]^=mask[i&3];
      if(opcode===8){send(Buffer.alloc(0),8);shutdown();return;}
      if(opcode===9){send(payload,10);continue;}
      if(opcode===10)continue;
      if(opcode===2){if(fin)handleMessage(payload);else{fragOpcode=2;fragments=[payload];}}
      else if(opcode===0&&fragOpcode===2){fragments.push(payload);if(fin){handleMessage(Buffer.concat(fragments));fragments=[];fragOpcode=0;}}
      else if(opcode===1){shutdown();return;}
    }
  }
  socket.on("data",d=>{buf=Buffer.concat([buf,d]);parse();});
  socket.on("close",shutdown);socket.on("error",shutdown);
  send(packet(3,0,Buffer.from([CREDIT&255,CREDIT>>8,0,0])));
  if(buf.length)parse();
}
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,"http://localhost");
  if(u.pathname==="/healthz"){headers(res,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"});res.end("ok\n");return;}
  if(u.pathname==="/session"&&req.method==="POST"){headers(res,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end('{"ok":true}');return;}
  if(!["GET","HEAD"].includes(req.method)){res.writeHead(405,{...ISOLATION,"Allow":"GET, HEAD, POST"}).end("Method not allowed");return;}
  const im=/^\/files\/distros\/(android-[0-9a-f]{16}\.erofs)$/.exec(u.pathname);
  if(im&&im[1]===IMAGE){try{await proxyAsset(req,res,IMAGE);}catch{res.writeHead(502,ISOLATION).end("Image source unavailable");}return;}
  if(u.pathname.startsWith("/lineage/v6/")&&!u.pathname.endsWith(".json")){
    const name=u.pathname.split("/").pop();if(SNAPSHOTS.has(name)){try{await proxyAsset(req,res,name);}catch{res.writeHead(502,ISOLATION).end("Snapshot source unavailable");}return;}
  }
  staticFile(req,res,u.pathname);
});
server.on("upgrade",(req,socket,head)=>{if(new URL(req.url,"http://localhost").pathname!=="/wisp/"){socket.destroy();return;}websocket(req,socket,head);});
const port=Number(process.env.PORT||3000);
ensureDist().then(()=>server.listen(port,"0.0.0.0",()=>console.log("WasmDroid runtime listening on "+port+"; public host "+HOST))).catch(e=>{console.error(e);process.exit(1);});
