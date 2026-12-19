// Unit test validasi target + batas baca proxy gambar (anti-SSRF redirect).
// Jalan lokal tanpa network: node --test tests/img-proxy.test.ts
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isAllowedImageTarget, readBoundedBody } from "../src/lib/img-proxy.ts";

const ok = (u: string) => isAllowedImageTarget(new URL(u));

describe("isAllowedImageTarget", () => {
  it("mengizinkan https host publik", () => {
    assert.equal(ok("https://cdn.example.com/foto.jpg"), true);
    assert.equal(ok("https://images.media.co.id/a/b.webp?x=1"), true);
  });
  it("menolak redirect ke host internal/IP/localhost", () => {
    assert.equal(ok("https://169.254.169.254/latest/meta-data"), false);
    assert.equal(ok("https://127.0.0.1/admin"), false);
    assert.equal(ok("https://localhost/x.jpg"), false);
    assert.equal(ok("https://foo.localhost./x.jpg"), false);
    assert.equal(ok("https://db.internal/x.jpg"), false);
    assert.equal(ok("https://printer.local/x.jpg"), false);
    assert.equal(ok("https://evil.vercel.app/x.jpg"), false);
    assert.equal(ok("https://[::1]/x.jpg"), false);
  });
  it("menolak http, port non-standar, kredensial, host tanpa titik", () => {
    assert.equal(ok("http://cdn.example.com/foto.jpg"), false);
    assert.equal(ok("https://cdn.example.com:8443/foto.jpg"), false);
    assert.equal(ok("https://user:pass@cdn.example.com/foto.jpg"), false);
    assert.equal(ok("https://intranet/foto.jpg"), false);
  });
});

describe("readBoundedBody", () => {
  it("membaca body di bawah batas", async () => {
    const res = new Response(new Uint8Array([1, 2, 3, 4]));
    const buf = await readBoundedBody(res, 10);
    assert.equal(buf?.length, 4);
  });
  it("menolak Content-Length di atas batas tanpa membaca", async () => {
    const res = new Response(new Uint8Array(4), {
      headers: { "content-length": "99999999" },
    });
    assert.equal(await readBoundedBody(res, 10), null);
  });
  it("membatalkan streaming begitu melewati batas (chunked tanpa length)", async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(8));
        controller.enqueue(new Uint8Array(8));
        controller.enqueue(new Uint8Array(8));
        controller.close();
      },
    });
    const res = new Response(stream);
    assert.equal(await readBoundedBody(res, 10), null);
  });
});
