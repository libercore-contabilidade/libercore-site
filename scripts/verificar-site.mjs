// Confere o site já gerado em dist/. Uso: npm run build && npm run verificar
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = "dist";
const SITE = "https://contalibercore.com";
const LIMITE_IMAGEM = 300 * 1024;
const erros = [];
const erro = (onde, texto) => erros.push(`${onde}: ${texto}`);

const listar = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listar(join(dir, e.name)) : [join(dir, e.name)],
  );
const arquivoDe = (caminho) => {
  const limpo = decodeURI(caminho.split(/[?#]/)[0]);
  return join(DIST, limpo.endsWith("/") ? `${limpo}index.html` : limpo);
};
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

for (const f of ["index.html", "404.html", "robots.txt", "sitemap.xml", "sitemap-index.xml", "sitemap-0.xml"]) {
  if (!existsSync(join(DIST, f))) erro(f, "não foi gerado");
}

const paginas = listar(DIST).filter((f) => f.endsWith(".html"));
for (const arquivo of paginas) {
  const nome = relative(DIST, arquivo).replaceAll("\\", "/");
  const html = readFileSync(arquivo, "utf8");

  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) erro(nome, `tem ${h1} títulos h1 (o certo é 1)`);
  if (!/<title>[^<]+<\/title>/.test(html)) erro(nome, "sem título");
  if (!/<meta name="description" content="[^"]+"/.test(html)) erro(nome, "sem descrição");

  if (nome !== "404.html") {
    const canonica = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const esperada = `${SITE}/${nome.replace(/index\.html$/, "")}`;
    if (canonica !== esperada) erro(nome, `endereço canônico é ${canonica}, esperado ${esperada}`);
  }

  const blocos = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)];
  if (blocos.length === 0) erro(nome, "sem dados estruturados");
  for (const [, texto] of blocos) {
    try {
      JSON.parse(texto);
    } catch (e) {
      erro(nome, `dados estruturados inválidos (${e.message})`);
    }
  }

  for (const [, destino] of html.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
    const arq = arquivoDe(destino);
    if (!existsSync(arq) || statSync(arq).isDirectory()) {
      erro(nome, `link quebrado ou sem a barra final: ${destino}`);
      continue;
    }
    const ancora = destino.split("#")[1];
    if (ancora && !ids(readFileSync(arq, "utf8")).has(ancora)) erro(nome, `âncora inexistente: ${destino}`);
  }

  for (const [, img] of html.matchAll(/(?:<img[^>]*src|<meta property="og:image" content)="([^"]+)"/g)) {
    const arq = arquivoDe(img.replace(SITE, ""));
    if (!existsSync(arq)) erro(nome, `imagem não existe: ${img}`);
    else if (statSync(arq).size > LIMITE_IMAGEM) erro(nome, `imagem acima de 300 KB: ${img}`);
  }
}

const noSitemap = existsSync(join(DIST, "sitemap-0.xml"))
  ? [...readFileSync(join(DIST, "sitemap-0.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  : [];
for (const url of noSitemap) if (!existsSync(arquivoDe(url.replace(SITE, "")))) erro("sitemap", `página não existe: ${url}`);
if (noSitemap.length !== paginas.length - 1) erro("sitemap", `${noSitemap.length} endereços para ${paginas.length - 1} páginas`);

if (erros.length) {
  console.error(`${erros.length} problema(s):\n- ${erros.join("\n- ")}`);
  process.exit(1);
}
console.log(`Tudo certo: ${paginas.length} páginas conferidas.`);
