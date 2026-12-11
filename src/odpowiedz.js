// Odpowiedź HTML strony dziennika z nagłówkiem długości treści w bajtach.
export function html(tresc) {
  const dlugosc = Buffer.byteLength(tresc, "utf8");
  return new Response(tresc, {
    headers: { "content-type": "text/html; charset=utf-8", "x-dlugosc-tresci": String(dlugosc) },
  });
}
