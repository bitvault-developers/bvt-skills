// Firestore rules tests: four people try every door. Run with: npm run test:emulator
import { test, before, after, beforeEach } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs } from "firebase/firestore";

let env;
const anon = () => env.unauthenticatedContext().firestore();                   // nobody signed in
const as = (uid, claims = {}) => env.authenticatedContext(uid, claims).firestore();
const alice = () => as("alice");                                               // the owner
const bob = () => as("bob");                                                   // another signed-in user
const admin = () => as("admin", { admin: true });                              // custom claim set by your server

before(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-bvt-rules", firestore: { rules: readFileSync("firestore.rules", "utf8") } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "users/alice"), { name: "Alice" });
    await setDoc(doc(db, "posts/pub"), { ownerId: "alice", title: "Hello", body: "Hi", published: true });
    await setDoc(doc(db, "posts/draft"), { ownerId: "alice", title: "Draft", body: "Soon", published: false });
  });
});

test("profile: only the owner and an admin can read it", async () => {
  await assertSucceeds(getDoc(doc(alice(), "users/alice")));
  await assertSucceeds(getDoc(doc(admin(), "users/alice")));
  await assertFails(getDoc(doc(bob(), "users/alice")));
  await assertFails(getDoc(doc(anon(), "users/alice")));
});

test("profile: nobody can list all users", async () => {
  await assertFails(getDocs(collection(bob(), "users")));
  await assertFails(getDocs(collection(alice(), "users")));
});

test("profile: the owner writes known fields only", async () => {
  await assertSucceeds(setDoc(doc(as("carol"), "users/carol"), { name: "Carol", bio: "hi" }));
  await assertFails(setDoc(doc(as("carol"), "users/carol"), { name: "Carol", role: "admin" }));   // no making yourself admin
  await assertFails(setDoc(doc(as("carol"), "users/carol"), { name: "x".repeat(61) }));          // too long
  await assertFails(setDoc(doc(bob(), "users/alice"), { name: "Hacked" }));                       // someone else's profile
  await assertFails(setDoc(doc(anon(), "users/zed"), { name: "Zed" }));
});

test("posts: published ones are public, drafts are not", async () => {
  await assertSucceeds(getDoc(doc(anon(), "posts/pub")));
  await assertFails(getDoc(doc(anon(), "posts/draft")));
  await assertFails(getDoc(doc(bob(), "posts/draft")));
  await assertSucceeds(getDoc(doc(alice(), "posts/draft")));
  await assertSucceeds(getDocs(query(collection(anon(), "posts"), where("published", "==", true))));
  await assertFails(getDocs(collection(anon(), "posts")));                                      // an unfiltered list would show drafts
});

test("posts: you can only create posts in your own name, with valid fields", async () => {
  await assertSucceeds(setDoc(doc(bob(), "posts/b1"), { ownerId: "bob", title: "Mine", body: "", published: false }));
  await assertFails(setDoc(doc(bob(), "posts/b2"), { ownerId: "alice", title: "Fake", body: "", published: true }));
  await assertFails(setDoc(doc(bob(), "posts/b3"), { ownerId: "bob", title: "Extra", body: "", published: true, likes: 9999 }));
  await assertFails(setDoc(doc(anon(), "posts/a1"), { ownerId: "anon", title: "x", body: "", published: true }));
});

test("posts: the owner edits, nobody can take a post over", async () => {
  await assertSucceeds(updateDoc(doc(alice(), "posts/draft"), { title: "Ready", published: true }));
  await assertFails(updateDoc(doc(alice(), "posts/pub"), { ownerId: "bob" }));
  await assertFails(updateDoc(doc(bob(), "posts/pub"), { title: "Hacked" }));
});

test("posts: the owner or an admin deletes", async () => {
  await assertFails(deleteDoc(doc(bob(), "posts/pub")));
  await assertSucceeds(deleteDoc(doc(admin(), "posts/pub")));
  await assertSucceeds(deleteDoc(doc(alice(), "posts/draft")));
});

test("everything else is closed", async () => {
  await assertFails(setDoc(doc(alice(), "secrets/x"), { a: 1 }));
  await assertFails(getDoc(doc(admin(), "secrets/x")));
});
