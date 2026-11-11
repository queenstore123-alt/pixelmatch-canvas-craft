/**
 * Queen Store — backend security check (RLS, roles, storage, auth).
 *
 * Creates throwaway test accounts and rows, runs real requests as a visitor,
 * two customers and an admin, prints PASS/FAIL per rule, then deletes everything.
 * Needs SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SERVICE_ROLE_KEY in the
 * environment (available only in the Lovable sandbox / server, never in the browser).
 *
 *   bun scripts/security-check.ts
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../src/integrations/supabase/types";

const URL_ = process.env["SUPABASE_URL"]!;
const PUB = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
const SERVICE = process.env["SUPABASE_SERVICE_ROLE_KEY"]!;
if (!URL_ || !PUB || !SERVICE) throw new Error("Missing backend environment variables");

type DB = SupabaseClient<Database>;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient<Database>(URL_, SERVICE, opts);
const anon = (): DB => createClient<Database>(URL_, PUB, opts);

const run = Date.now().toString(36);
const pwd = `T3st-${crypto.randomUUID()}`;
const emails = { a: `qs-sec-a-${run}@example.com`, b: `qs-sec-b-${run}@example.com`, admin: `qs-sec-admin-${run}@example.com` };
const results: { name: string; ok: boolean; detail?: string }[] = [];
const check = (name: string, ok: boolean, detail?: string) => results.push({ name, ok, ...(detail ? { detail } : {}) });
const denied = (r: { error: unknown; data?: unknown }) => !!r.error || (Array.isArray(r.data) && r.data.length === 0) || r.data == null;

const created = { users: [] as string[], products: [] as string[], orders: [] as string[], files: [] as { bucket: string; path: string }[], contactEmail: `qs-sec-contact-${run}@example.com` };

async function makeUser(email: string, meta: Record<string, unknown> = {}) {
  const { data, error } = await service.auth.admin.createUser({ email, password: pwd, email_confirm: true, user_metadata: meta });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  created.users.push(data.user.id);
  return data.user.id;
}
async function signedIn(email: string): Promise<DB> {
  const c = anon();
  const { error } = await c.auth.signInWithPassword({ email, password: pwd });
  if (error) throw error;
  return c;
}
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 13, 73, 68, 65, 84, 120, 156, 99, 248, 15, 4, 0, 9, 251, 3, 253, 227, 85, 244, 120, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);
const pngBlob = () => new Blob([png], { type: "image/png" });

async function main() {
  // ---------- Setup ----------
  const aId = await makeUser(emails.a, { full_name: "Amel Test", role: "admin", is_admin: true });
  const bId = await makeUser(emails.b, { full_name: "Bilel Test" });
  const adminId = await makeUser(emails.admin, { full_name: "Admin Test" });

  const roleA = await service.from("user_roles").select("role").eq("user_id", aId);
  check("Signup trigger gives CUSTOMER role only (even with role:admin in signup metadata)", JSON.stringify(roleA.data?.map((r) => r.role)) === '["customer"]', JSON.stringify(roleA.data));
  const profA = await service.from("profiles").select("full_name").eq("id", aId).single();
  check("Signup trigger creates the profile", profA.data?.full_name === "Amel Test");

  const promote = await service.rpc("promote_to_admin", { _email: emails.admin });
  check("Trusted procedure promote_to_admin works for a confirmed account", !promote.error, promote.error?.message);

  const unconfirmedEmail = `qs-sec-unconfirmed-${run}@example.com`;
  const unconf = await service.auth.admin.createUser({ email: unconfirmedEmail, password: pwd, email_confirm: false });
  if (unconf.data.user) created.users.push(unconf.data.user.id);
  const promoteUnconf = await service.rpc("promote_to_admin", { _email: unconfirmedEmail });
  check("promote_to_admin refuses an unverified email", !!promoteUnconf.error);

  const brand = await service.from("brands").select("id").eq("slug", "apple").single();
  const cat = await service.from("categories").select("id").eq("slug", "refurbished").single();
  const pub = await service.from("products").insert({ slug: `sec-pub-${run}`, name: "SEC published", brand_id: brand.data!.id, category_id: cat.data!.id, condition: "good", price: 100, status: "published", published_at: new Date().toISOString() }).select("id").single();
  const draft = await service.from("products").insert({ slug: `sec-draft-${run}`, name: "SEC draft", brand_id: brand.data!.id, category_id: cat.data!.id, condition: "good", price: 200, status: "draft" }).select("id").single();
  const other = await service.from("products").insert({ slug: `sec-other-${run}`, name: "SEC other", brand_id: brand.data!.id, category_id: cat.data!.id, condition: "good", price: 300, status: "published", published_at: new Date().toISOString() }).select("id").single();
  created.products.push(pub.data!.id, draft.data!.id, other.data!.id);
  const variant = await service.from("product_variants").insert({ product_id: pub.data!.id, storage_gb: 128, color: "black", stock: 0 }).select("id").single();
  const order = await service.from("orders").insert({ user_id: aId, status: "delivered", customer_name: "Amel", customer_phone: "000", shipping_address: "x", city: "x", governorate: "x", subtotal: 100, total: 100 }).select("id").single();
  created.orders.push(order.data!.id);
  await service.from("order_items").insert({ order_id: order.data!.id, product_id: pub.data!.id, variant_id: variant.data!.id, product_name: "SEC published", unit_price: 100, quantity: 1, line_total: 100 });

  const v = anon();
  const A = await signedIn(emails.a);
  const B = await signedIn(emails.b);
  const ADMIN = await signedIn(emails.admin);

  // ---------- Auth ----------
  const wrong = await anon().auth.signInWithPassword({ email: emails.a, password: "wrong-password" });
  check("Login with a wrong password is rejected", !!wrong.error);
  const tmp = await signedIn(emails.b);
  await tmp.auth.signOut();
  const afterOut = await tmp.from("profiles").select("id");
  check("After logout the session no longer reads private data", denied(afterOut));

  // ---------- Visitors ----------
  const vp = await v.from("products").select("id, status").in("id", [pub.data!.id, draft.data!.id]);
  check("Visitor sees published products only (not drafts)", vp.data?.length === 1 && vp.data[0]!.status === "published", JSON.stringify(vp.data));
  check("Visitor cannot read profiles", denied(await v.from("profiles").select("id")));
  check("Visitor cannot read roles", denied(await v.from("user_roles").select("id")));
  check("Visitor cannot read orders", denied(await v.from("orders").select("id")));
  check("Visitor cannot read order items", denied(await v.from("order_items").select("id")));
  check("Visitor cannot read contact messages", denied(await v.from("contact_messages").select("id")));
  check("Visitor cannot read discount codes", denied(await v.from("discount_codes").select("id")));
  check("Visitor cannot read inventory movements", denied(await v.from("inventory_movements").select("id")));
  check("Visitor cannot read notifications", denied(await v.from("notifications").select("id")));
  const vs = await v.from("store_settings").select("store_name");
  check("Visitor can read public store settings", vs.data?.length === 1);
  const directContact = await v.from("contact_messages").insert({ name: "x", email: created.contactEmail, message: "direct insert attempt" });
  check("Visitor cannot insert contact messages directly", !!directContact.error);
  const c1 = await v.rpc("submit_contact_message", { _name: "Sec Test", _email: created.contactEmail, _message: "Bonjour, ceci est un test de sécurité." });
  check("Visitor can submit a contact message through the protected procedure", !c1.error, c1.error?.message);
  const bad = await v.rpc("submit_contact_message", { _name: "S", _email: "not-an-email", _message: "short" });
  check("Contact procedure rejects invalid input", !!bad.error);
  await v.rpc("submit_contact_message", { _name: "Sec Test", _email: created.contactEmail, _message: "Deuxième message de test." });
  await v.rpc("submit_contact_message", { _name: "Sec Test", _email: created.contactEmail, _message: "Troisième message de test." });
  const c4 = await v.rpc("submit_contact_message", { _name: "Sec Test", _email: created.contactEmail, _message: "Quatrième message de test." });
  check("Contact procedure rate-limits (4th message in an hour refused)", !!c4.error && c4.error.message.includes("rate_limited"));
  check("Visitor cannot call promote_to_admin", !!(await v.rpc("promote_to_admin", { _email: emails.b })).error);

  // ---------- Customers ----------
  const ap = await A.from("profiles").select("id");
  check("Customer reads only their own profile", ap.data?.length === 1 && ap.data[0]!.id === aId);
  const upOwn = await A.from("profiles").update({ full_name: "Amel T" }).eq("id", aId).select("id");
  check("Customer can update own name", upOwn.data?.length === 1, upOwn.error?.message);
  const upOther = await A.from("profiles").update({ full_name: "hacked" }).eq("id", bId).select("id");
  check("Customer cannot update another customer's profile", denied(upOther));
  const upId = await A.from("profiles").update({ created_at: "2000-01-01" } as never).eq("id", aId).select("id");
  check("Customer cannot change protected profile fields", !!upId.error);

  check("Customer cannot add the ADMIN role to themselves", !!(await A.from("user_roles").insert({ user_id: aId, role: "admin" })).error);
  const upRole = await A.from("user_roles").update({ role: "admin" }).eq("user_id", aId).select("id");
  check("Customer cannot change their role", denied(upRole));
  const delRole = await A.from("user_roles").delete().eq("user_id", aId).select("id");
  check("Customer cannot delete their role", denied(delRole));
  check("Customer cannot call promote_to_admin", !!(await A.rpc("promote_to_admin", { _email: emails.a })).error);
  const isAdminA = await A.rpc("is_admin");
  check("Customer is_admin() is false", isAdminA.data === false);
  const rolesNow = await service.from("user_roles").select("role").eq("user_id", aId);
  check("Customer still has only CUSTOMER after all attempts", JSON.stringify(rolesNow.data?.map((r) => r.role)) === '["customer"]');

  const ao = await A.from("orders").select("id");
  check("Customer reads their own orders", ao.data?.length === 1);
  const bo = await B.from("orders").select("id");
  check("Customer cannot read another customer's orders", bo.data?.length === 0);
  check("Customer cannot read another customer's order items", (await B.from("order_items").select("id")).data?.length === 0);
  const upTotal = await A.from("orders").update({ total: 1 }).eq("id", order.data!.id).select("id");
  check("Customer cannot change an order total", denied(upTotal));
  check("Customer cannot create orders directly", !!(await A.from("orders").insert({ user_id: aId, customer_name: "x", customer_phone: "x", shipping_address: "x", city: "x", governorate: "x", subtotal: 0, total: 0 })).error);
  const upPrice = await A.from("products").update({ price: 1 }).eq("id", pub.data!.id).select("id");
  check("Customer cannot change product prices", denied(upPrice));
  const upStock = await A.from("product_variants").update({ stock: 999 }).eq("id", variant.data!.id).select("id");
  check("Customer cannot change stock", denied(upStock));
  check("Customer cannot record inventory movements", !!(await A.from("inventory_movements").insert({ variant_id: variant.data!.id, movement_type: "restock", quantity_change: 50, created_by: aId })).error);
  check("Customer cannot read draft products", (await A.from("products").select("id").eq("id", draft.data!.id)).data?.length === 0);
  check("Customer cannot read contact messages", denied(await A.from("contact_messages").select("id")));

  check("Customer can add to own wishlist", !(await A.from("wishlists").insert({ user_id: aId, product_id: pub.data!.id })).error);
  check("Customer cannot add to someone else's wishlist", !!(await A.from("wishlists").insert({ user_id: bId, product_id: pub.data!.id })).error);
  check("Customer cannot read someone else's wishlist", (await B.from("wishlists").select("id")).data?.length === 0);

  check("Customer cannot submit an already-approved review", !!(await A.from("reviews").insert({ product_id: pub.data!.id, user_id: aId, rating: 5, comment: "Excellent", status: "approved" })).error);
  check("Customer cannot review a product they did not receive", !!(await A.from("reviews").insert({ product_id: other.data!.id, user_id: aId, rating: 5, comment: "Excellent" })).error);
  check("Non-buyer cannot review the product", !!(await B.from("reviews").insert({ product_id: pub.data!.id, user_id: bId, rating: 1, comment: "Fake review" })).error);
  const okReview = await A.from("reviews").insert({ product_id: pub.data!.id, user_id: aId, rating: 5, comment: "Très bon téléphone" }).select("status, author_name").single();
  check("Eligible buyer can submit a review (stays pending)", okReview.data?.status === "pending", okReview.error?.message);
  check("Reviewer name is taken from the profile, not typed", okReview.data?.author_name === "Amel T.", okReview.data?.author_name);
  check("Visitors do not see pending reviews", (await v.from("reviews").select("id").eq("product_id", pub.data!.id)).data?.length === 0);
  const selfApprove = await A.from("reviews").update({ status: "approved" }).eq("user_id", aId).select("id");
  check("Customer cannot approve their own review", denied(selfApprove));

  // ---------- Admin ----------
  check("Admin is_admin() is true", (await ADMIN.rpc("is_admin")).data === true);
  check("Admin reads all profiles", ((await ADMIN.from("profiles").select("id").in("id", [aId, bId, adminId])).data?.length ?? 0) === 3);
  check("Admin reads contact messages", ((await ADMIN.from("contact_messages").select("id").eq("email", created.contactEmail)).data?.length ?? 0) === 3);
  check("Admin gets a notification for new contact messages", ((await ADMIN.from("notifications").select("id").eq("audience", "admin")).data?.length ?? 0) >= 3);
  check("Customer does not see admin notifications", (await A.from("notifications").select("id")).data?.length === 0);
  check("Admin can update prices", ((await ADMIN.from("products").update({ price: 120 }).eq("id", pub.data!.id).select("id")).data?.length ?? 0) === 1);
  const mv = await ADMIN.from("inventory_movements").insert({ variant_id: variant.data!.id, movement_type: "restock", quantity_change: 4, created_by: adminId });
  const stock = await service.from("product_variants").select("stock").eq("id", variant.data!.id).single();
  check("Admin restock updates stock through the movement log", !mv.error && stock.data?.stock === 4, mv.error?.message);
  const neg = await ADMIN.from("inventory_movements").insert({ variant_id: variant.data!.id, movement_type: "sale", quantity_change: -10, created_by: adminId });
  check("Stock can never go below zero", !!neg.error);
  check("Admin can approve a review", ((await ADMIN.from("reviews").update({ status: "approved" }).eq("user_id", aId).select("id")).data?.length ?? 0) === 1);
  check("Visitors see approved reviews", (await v.from("reviews").select("id").eq("product_id", pub.data!.id)).data?.length === 1);
  check("Even an admin cannot grant roles from the app", !!(await ADMIN.from("user_roles").insert({ user_id: bId, role: "admin" })).error);

  // ---------- Storage ----------
  const pPath = `sec/${run}/phone.png`;
  check("Customer cannot upload product images", !!(await A.storage.from("product-images").upload(`sec/${run}/hack.png`, pngBlob())).error);
  check("Visitor cannot upload product images", !!(await v.storage.from("product-images").upload(`sec/${run}/hack2.png`, pngBlob())).error);
  const up = await ADMIN.storage.from("product-images").upload(pPath, pngBlob(), { contentType: "image/png" });
  if (!up.error) created.files.push({ bucket: "product-images", path: pPath });
  check("Admin can upload a product image", !up.error, up.error?.message);
  const bad1 = await ADMIN.storage.from("product-images").upload(`sec/${run}/script.html`, new Blob(["<script>"], { type: "text/html" }));
  if (!bad1.error) created.files.push({ bucket: "product-images", path: `sec/${run}/script.html` });
  check("Non-image files are refused", !!bad1.error);
  const big = await ADMIN.storage.from("product-images").upload(`sec/${run}/big.png`, new Blob([new Uint8Array(6 * 1024 * 1024)], { type: "image/png" }));
  if (!big.error) created.files.push({ bucket: "product-images", path: `sec/${run}/big.png` });
  check("Images over the size limit (5 MB) are refused", !!big.error);
  const beforeAttach = await v.storage.from("product-images").createSignedUrl(pPath, 60);
  check("Visitor cannot view an image not attached to a published product", !!beforeAttach.error);
  await service.from("product_images").insert({ product_id: pub.data!.id, storage_path: pPath, sort_order: 0 });
  const afterAttach = await v.storage.from("product-images").createSignedUrl(pPath, 60);
  check("Visitor can view images of published products", !afterAttach.error && !!afterAttach.data?.signedUrl, afterAttach.error?.message);
  check("Customer cannot delete store images", ((await A.storage.from("product-images").remove([pPath])).data?.length ?? 0) === 0);

  const avA = `${aId}/avatar.png`;
  const avUp = await A.storage.from("avatars").upload(avA, pngBlob(), { contentType: "image/png" });
  if (!avUp.error) created.files.push({ bucket: "avatars", path: avA });
  check("Customer can upload their own avatar", !avUp.error, avUp.error?.message);
  check("Customer cannot upload into another customer's avatar folder", !!(await A.storage.from("avatars").upload(`${bId}/x.png`, pngBlob())).error);
  check("Customer cannot view another customer's avatar", !!(await B.storage.from("avatars").createSignedUrl(avA, 60)).error);
  check("Visitor cannot view avatars", !!(await v.storage.from("avatars").createSignedUrl(avA, 60)).error);
}

async function cleanup() {
  for (const f of created.files) await service.storage.from(f.bucket).remove([f.path]);
  if (created.orders.length) await service.from("orders").delete().in("id", created.orders);
  if (created.products.length) await service.from("products").delete().in("id", created.products);
  await service.from("contact_messages").delete().eq("email", created.contactEmail);
  await service.from("notifications").delete().eq("type", "contact_message").like("title", "%Sec Test%");
  for (const id of created.users) await service.auth.admin.deleteUser(id);
}

try {
  await main();
} catch (e) {
  check("Script ran to completion", false, e instanceof Error ? e.message : String(e));
} finally {
  await cleanup();
}
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${!r.ok && r.detail ? `  (${r.detail})` : ""}`);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
