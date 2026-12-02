// One-time move of the website content into Supabase + ImageKit.
// Usage: npm run seed:content
//
// Reads scripts/seed/content.json (the content the site was launched with), uploads each photo
// in src/assets once to ImageKit (/newsngo/...), and fills every content table that is still
// empty. Tables that already have rows are left alone, so it is safe to run again.
// Uploads are remembered in scripts/seed/.uploads.json, so a re-run after a failure doesn't
// upload the same photo twice.
import fs from "node:fs";
import path from "node:path";
import ImageKit, { toFile } from "@imagekit/nodejs";
import pg from "pg";

process.loadEnvFile(".env");
for (const k of ["Direct_connection_str", "IMAGEKIT_PRIVATE_KEY", "NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT"]) {
  if (!process.env[k]) {
    console.error(`${k} is missing from .env`);
    process.exit(1);
  }
}

const root = process.cwd();
const content = JSON.parse(fs.readFileSync(path.join(root, "scripts/seed/content.json"), "utf8"));
const cachePath = path.join(root, "scripts/seed/.uploads.json");
const uploads = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};

// The icon each launch programme uses (see src/lib/program-icons.ts).
const ICONS = { skills: "laptop", women: "user-round", remedial: "book-open", health: "heart-pulse", env: "sprout" };

const ik = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });
const db = new pg.Client({ connectionString: process.env.Direct_connection_str, ssl: { rejectUnauthorized: false } });

/** Tiny blurred copy for next/image's placeholder, fetched from ImageKit's own resizer. */
async function blurFor(src, width, height) {
  const blurWidth = 8;
  const blurHeight = Math.max(1, Math.round((blurWidth * height) / width));
  const res = await fetch(`${src}?tr=w-${blurWidth},h-${blurHeight},q-50,f-jpg`);
  if (!res.ok) throw new Error(`blur fetch failed (${res.status}) for ${src}`);
  const b64 = Buffer.from(await res.arrayBuffer()).toString("base64");
  return { blurDataURL: `data:image/jpeg;base64,${b64}`, blurWidth, blurHeight };
}

/** "@asset:photos/g-1.jpg" → Photo object (uploads on first use). */
async function photo(ref, folder) {
  if (!ref.startsWith("@asset:")) throw new Error(`Unexpected image reference ${ref}`);
  const rel = ref.slice("@asset:".length);
  if (uploads[rel]) return uploads[rel];

  const file = path.join(root, "src/assets", rel);
  const res = await ik.files.upload({
    file: await toFile(fs.readFileSync(file), path.basename(file)),
    fileName: path.basename(file),
    folder: `/newsngo/${folder}`,
    useUniqueFileName: true,
  });
  const p = { fileId: res.fileId, src: res.url, width: res.width, height: res.height };
  Object.assign(p, await blurFor(p.src, p.width, p.height));
  uploads[rel] = p;
  fs.writeFileSync(cachePath, JSON.stringify(uploads, null, 2));
  console.log(`  uploaded ${rel}`);
  return p;
}

async function isEmpty(table) {
  const { rows } = await db.query(`select count(*)::int as n from public.${table}`);
  return rows[0].n === 0;
}

async function seed(table, fn) {
  if (!(await isEmpty(table))) {
    console.log(`${table}: already has rows, skipped`);
    return;
  }
  console.log(`${table}:`);
  await db.query("begin");
  try {
    const n = await fn();
    await db.query("commit");
    console.log(`  ${n} row(s) added`);
  } catch (err) {
    await db.query("rollback");
    throw err;
  }
}

await db.connect();
try {
  await seed("settings", async () => {
    const { org, whatsappNumber, offices, registrations } = content;
    await db.query("insert into public.settings (id, data) values (1, $1)", [
      JSON.stringify({ org, whatsappNumber, offices, registrations }),
    ]);
    return 1;
  });

  await seed("programs", async () => {
    for (const [i, p] of content.programs.entries()) {
      const cover = await photo(p.cover, "programs");
      const images = [];
      for (const img of p.images) images.push(await photo(img, "programs"));
      await db.query(
        `insert into public.programs
           (slug, icon, sort_order, title, short, tagline, accent, gallery_cat, cover, images, paragraphs, list_title, list)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [p.slug, ICONS[p.key] ?? "sparkles", i, p.title, p.short, p.tagline, p.accent, p.galleryCat, cover, JSON.stringify(images), p.paragraphs, p.listTitle, p.list],
      );
    }
    return content.programs.length;
  });

  await seed("gallery", async () => {
    for (const [i, g] of content.gallery.entries()) {
      await db.query(
        "insert into public.gallery (photo, caption, category, featured, sort_order) values ($1, $2, $3, $4, $5)",
        [await photo(g.src, "gallery"), g.alt, g.cat, g.featured, i],
      );
    }
    return content.gallery.length;
  });

  await seed("site_photos", async () => {
    const entries = Object.entries(content.sitePhotos);
    for (const [slot, s] of entries) {
      await db.query("insert into public.site_photos (slot, photo) values ($1, $2)", [
        slot,
        { ...(await photo(s.src, "site")), alt: s.alt },
      ]);
    }
    return entries.length;
  });

  await seed("partners", async () => {
    for (const [i, p] of content.partners.entries()) {
      await db.query("insert into public.partners (name, logo, sort_order) values ($1, $2, $3)", [
        p.name,
        await photo(p.logo, "partners"),
        i,
      ]);
    }
    return content.partners.length;
  });

  console.log("Done.");
} finally {
  await db.end();
}
