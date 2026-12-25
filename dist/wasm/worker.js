// The compiler has its own in-memory filesystem. Student binaries receive only
// the restricted WASI imports below, with a fresh instance for each test.
importScripts("assets/shared.js");

async function loadAsset(name) {
  const response = await fetch(`assets/${name}.gz`);
  if (!response.ok) throw new Error(`Missing compiler asset: ${name}`);
  if (response.headers.get("content-encoding") === "gzip") return response.arrayBuffer();
  return new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

async function compile(code) {
  const modules = new Map(["clang", "lld", "memfs"].map(name =>
    [name, loadAsset(name).then(bytes => WebAssembly.compile(bytes))]));
  const root = loadAsset("sysroot.tar");
  await Promise.all([...modules.values(), root]);
  let diagnostics = "";
  const api = new API({
    compileStreaming: name => modules.get(name),
    readBuffer: () => root,
    hostWrite: text => { if (diagnostics.length < 32768) diagnostics += text; },
  });
  await api.ready;
  api.hostLog = () => {};
  api.hostLogAsync = (_, task) => task;
  api.clangCommonArgs.push("-std=c++17");
  // Provide common contest headers without rewriting source or line numbers.
  const headers = "algorithm array bitset cassert cctype climits cmath cstdio cstdlib cstring deque functional iomanip iostream iterator limits list map memory numeric queue random set sstream stack string tuple unordered_map unordered_set utility vector";
  api.memfs.addDirectory("include/bits");
  api.memfs.addFile("include/bits/stdc++.h", headers.split(" ").map(h => `#include <${h}>\n`).join(""));
  const run = api.run.bind(api);
  api.run = (mod, name, ...args) => {
    if (name === "wasm-ld") args.push("--max-memory=134217728", "lib/clang/8.0.1/lib/wasi/libclang_rt.builtins-wasm32.a");
    return run(mod, name, ...args);
  };
  diagnostics = "";
  try {
    await api.compile({input: "main.cpp", obj: "main.o", contents: new TextEncoder().encode(code)});
    await api.link("main.o", "main.wasm");
  } catch (error) {
    const message = new TextDecoder().decode(Uint8Array.from(diagnostics, c => c.charCodeAt(0)))
      .replace(/\x1b\[[0-9;]*m/g, "").trim();
    if (error.code && /error:/.test(message) && !/file not found|unknown argument|undefined symbol|unsupported|not supported|__int128/i.test(message)) {
      postMessage({result: {status: {id: 6}, compile_output: message}});
      return;
    }
    throw new Error(message ? "本機編譯器不支援此程式" : error.message);
  }
  return WebAssembly.compile(api.memfs.getFileContents("main.wasm"));
}

function execute(module, input) {
  const stdin = new TextEncoder().encode(input);
  let offset = 0, size = 0, memory;
  const streams = [null, [], []];
  const exit = {};
  const bytes = () => new Uint8Array(memory.buffer);
  const view = () => new DataView(memory.buffer);
  const put = (addr, value) => view().setUint32(addr, value, true);
  function transfer(fd, vec, count, written, read) {
    if (read ? fd !== 0 : fd !== 1 && fd !== 2) return 8; // EBADF
    let total = 0;
    for (let i = 0; i < count; i++, vec += 8) {
      const ptr = view().getUint32(vec, true);
      const len = view().getUint32(vec + 4, true);
      if (read) {
        const chunk = stdin.subarray(offset, offset + len);
        bytes().set(chunk, ptr);
        total += chunk.length;
        offset += chunk.length;
        if (chunk.length < len) break;
      } else {
        size += len;
        if (size > 1048576 || streams[fd].length >= 65536) throw new Error("輸出超過限制");
        streams[fd].push(bytes().slice(ptr, ptr + len));
        total += len;
      }
    }
    put(written, total);
    return 0;
  }
  const wasi = {
    fd_read: (...args) => transfer(...args, true),
    fd_write: (...args) => transfer(...args, false),
    fd_prestat_get: () => 8, fd_prestat_dir_name: () => 8,
    fd_seek: () => 70, fd_close: () => 0,
    fd_fdstat_get(fd, ptr) {
      if (fd > 2) return 8;
      bytes().fill(0, ptr, ptr + 24);
      bytes()[ptr] = 2;
      return 0;
    },
    environ_sizes_get(a, b) { put(a, 0); put(b, 0); return 0; },
    environ_get: () => 0,
    args_sizes_get(a, b) { put(a, 1); put(b, 2); return 0; },
    args_get(a, b) { put(a, b); bytes().set([97, 0], b); return 0; },
    proc_exit(code) { if (code) throw new Error(`exit ${code}`); throw exit; },
  };
  const instance = new WebAssembly.Instance(module, {wasi_unstable: wasi});
  memory = instance.exports.memory;
  try {
    instance.exports._start();
  } catch (error) {
    if (error !== exit) return {status: {id: 11}, stderr: error.message};
  }
  const decoder = new TextDecoder();
  const stdout = streams[1].map(chunk => decoder.decode(chunk, {stream: true})).join("") + decoder.decode();
  return {status: {id: 3}, stdout};
}

let program;
onmessage = async ({data}) => {
  try {
    if ("code" in data) {
      program = await compile(data.code);
      if (program) postMessage({ready: true});
    } else {
      postMessage({result: execute(program, data.input)});
    }
  } catch (error) {
    postMessage({failure: error.message || String(error)});
  }
};
