// PROTÓTIPO DESCARTÁVEL: servidor estático mínimo para abrir o Contador no iPhone pela rede local.
// Uso: node prototypes/contador-PROTOTYPE/serve.mjs   (porta: PORT=xxxx, padrão 4321)
import http from "node:http";
import { readFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 4321;

http
  .createServer(async (req, res) => {
    const path = new URL(req.url, "http://x").pathname;
    if (path !== "/" && path !== "/index.html") {
      res.writeHead(404).end("404");
      return;
    }
    const body = await readFile(join(dir, "index.html"));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(body);
  })
  .listen(port, "0.0.0.0", () => {
    console.log("Contador (PROTÓTIPO) servindo em:");
    console.log(`  neste PC:  http://localhost:${port}`);
    for (const [nome, addrs] of Object.entries(networkInterfaces())) {
      for (const a of addrs ?? []) {
        if (a.family === "IPv4" && !a.internal) console.log(`  na rede:   http://${a.address}:${port}   (${nome})`);
      }
    }
  });
