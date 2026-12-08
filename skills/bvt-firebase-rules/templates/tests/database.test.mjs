// Realtime Database rules tests. Run with: npm run test:emulator
import { test, before, after, beforeEach } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { ref, set, get } from "firebase/database";

let env;
const rtdb = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).database();

before(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-bvt-rules", database: { rules: readFileSync("database.rules.json", "utf8") } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); });

test("each user reads and writes only their own node, with a valid name", async () => {
  await assertSucceeds(set(ref(rtdb("alice"), "users/alice"), { name: "Alice" }));
  await assertSucceeds(get(ref(rtdb("alice"), "users/alice")));
  await assertFails(get(ref(rtdb("bob"), "users/alice")));
  await assertFails(set(ref(rtdb("bob"), "users/alice"), { name: "Hacked" }));
  await assertFails(set(ref(rtdb(null), "users/alice"), { name: "Anon" }));
  await assertFails(set(ref(rtdb("alice"), "users/alice"), { name: "Alice", admin: true }));   // unknown field
  await assertFails(get(ref(rtdb("alice"), "/")));                                           // no reading the whole database
});
