// Storage rules tests. Run with: npm run test:emulator
import { test, before, after, beforeEach } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { ref, uploadBytes, getBytes, deleteObject } from "firebase/storage";

let env;
const store = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).storage();
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

before(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-bvt-rules", storage: { rules: readFileSync("storage.rules", "utf8") } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearStorage(); });

test("only the owner uploads an avatar, as a small image", async () => {
  await assertSucceeds(uploadBytes(ref(store("alice"), "users/alice/avatar/me.png"), png, { contentType: "image/png" }));
  await assertFails(uploadBytes(ref(store("bob"), "users/alice/avatar/me.png"), png, { contentType: "image/png" }));
  await assertFails(uploadBytes(ref(store(null), "users/alice/avatar/me.png"), png, { contentType: "image/png" }));
  await assertFails(uploadBytes(ref(store("alice"), "users/alice/avatar/run.html"), png, { contentType: "text/html" }));
  await assertFails(uploadBytes(ref(store("alice"), "users/alice/avatar/big.png"), new Uint8Array(6 * 1024 * 1024), { contentType: "image/png" }));
});

test("others cannot read or delete it", async () => {
  await uploadBytes(ref(store("alice"), "users/alice/avatar/me.png"), png, { contentType: "image/png" });
  await assertSucceeds(getBytes(ref(store("alice"), "users/alice/avatar/me.png")));
  await assertFails(getBytes(ref(store("bob"), "users/alice/avatar/me.png")));
  await assertFails(deleteObject(ref(store("bob"), "users/alice/avatar/me.png")));
  await assertFails(uploadBytes(ref(store("alice"), "public/anything.png"), png, { contentType: "image/png" }));
});
