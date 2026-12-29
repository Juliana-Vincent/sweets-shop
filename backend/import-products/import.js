/**
 * Imports the sweets in products.json (with photos) into Strapi.
 *
 * Run from the backend folder:
 *   node import-products/import.js --check     only shows what would happen
 *   node import-products/import.js             creates everything as DRAFTS
 *   node import-products/import.js --publish   the same, then publishes
 *
 * Safe to run again: anything that already exists is kept as it is,
 * including texts and prices you changed in the admin.
 */
const fs = require('node:fs');
const path = require('node:path');
const { createStrapi, compileStrapi } = require('@strapi/strapi');

const CHECK = process.argv.includes('--check');
const PUBLISH = process.argv.includes('--publish');
const LOCALES = ['cs', 'en', 'uk'];
const DIR = __dirname;

const PRODUCT = 'api::product.product';
const CATEGORY = 'api::category.category';
const ALLERGEN = 'api::allergen.allergen';
const LINE = 'api::product-line.product-line';

const count = { created: 0, kept: 0, published: 0 };

/** Finds the first language version that matches, and returns its documentId. */
async function findDocument(strapi, uid, where) {
  // db.query sees every language and both drafts and published versions
  const row = await strapi.db.query(uid).findOne({ where });
  return row?.documentId ?? null;
}

/**
 * Makes sure a document exists in all languages.
 * A document is one entry; each language is a version of it with the same documentId.
 */
async function ensure(strapi, uid, label, documentId, dataFor) {
  for (const locale of LOCALES) {
    const existing =
      documentId && (await strapi.documents(uid).findOne({ documentId, locale, fields: ['id'] }));
    if (existing) {
      count.kept++;
      continue;
    }

    count.created++;
    console.log(`  + ${label} [${locale}]`);
    if (CHECK) continue;

    const data = await dataFor(locale);
    if (documentId) {
      // update() with a new locale adds that language version
      await strapi.documents(uid).update({ documentId, locale, data });
    } else {
      documentId = (await strapi.documents(uid).create({ locale, data })).documentId;
    }
  }
  return documentId;
}

/** Uploads a photo once. A second run finds it in the media library by name. */
async function uploadImage(strapi, fileName) {
  const found = await strapi.db.query('plugin::upload.file').findOne({ where: { name: fileName } });
  if (found) return found.id;

  const filepath = path.join(DIR, 'images', fileName);
  const [file] = await strapi.plugin('upload').service('upload').upload({
    // No alt text on purpose: the site then uses the product name in the visitor's language
    data: { fileInfo: { name: fileName } },
    files: {
      filepath,
      originalFilename: fileName,
      mimetype: 'image/jpeg',
      size: fs.statSync(filepath).size,
    },
  });
  return file.id;
}

/** Publishes only the languages that are not live yet, so later edits stay drafts. */
async function publish(strapi, uid, label, documentId) {
  for (const locale of LOCALES) {
    const live = await strapi
      .documents(uid)
      .findOne({ documentId, locale, status: 'published', fields: ['id'] });
    if (live) continue;
    await strapi.documents(uid).publish({ documentId, locale });
    count.published++;
    console.log(`  published ${label} [${locale}]`);
  }
}

async function run(strapi) {
  const data = JSON.parse(fs.readFileSync(path.join(DIR, 'products.json'), 'utf8'));

  const { client, connection } = strapi.config.get('database.connection');
  let target = connection.filename ?? `${connection.host}/${connection.database}`;
  if (connection.connectionString) {
    const url = new URL(connection.connectionString);
    target = url.host + url.pathname; // never print the password
  }
  console.log(`\nDatabase: ${client} ${target}`);
  console.log(CHECK ? 'Check only, nothing is saved.\n' : '\n');

  const known = (await strapi.plugin('i18n').service('locales').find()).map((l) => l.code);
  const missing = LOCALES.filter((l) => !known.includes(l));
  if (missing.length) {
    throw new Error(
      `Add these languages first in Strapi, Settings > Internationalization: ${missing.join(', ')}`,
    );
  }
  for (const p of data.products) {
    if (!fs.existsSync(path.join(DIR, 'images', p.image))) throw new Error(`Missing photo: ${p.image}`);
  }

  console.log('Allergens');
  const allergens = {};
  for (const a of data.allergens) {
    const id = await findDocument(strapi, ALLERGEN, { code: a.code });
    allergens[a.code] = await ensure(strapi, ALLERGEN, `${a.code} ${a.locales.en}`, id, (l) => ({
      name: a.locales[l],
      code: a.code,
    }));
  }

  console.log('Categories and product lines');
  const categories = {};
  const lines = {};
  for (const c of data.categories) {
    const names = LOCALES.map((l) => c.locales[l].name);
    const slugs = LOCALES.map((l) => c.locales[l].slug);

    const categoryId = await findDocument(strapi, CATEGORY, {
      $or: [{ slug: { $in: slugs } }, ...names.map((n) => ({ name: { $eqi: n } }))],
    });
    categories[c.key] = await ensure(strapi, CATEGORY, `category ${c.locales.en.name}`, categoryId, (l) => c.locales[l]);

    // A product line connects the flavours, so the "other flavours" switcher works
    const lineId = await findDocument(strapi, LINE, { $or: names.map((n) => ({ name: { $eqi: n } })) });
    lines[c.key] = await ensure(strapi, LINE, `product line ${c.locales.en.name}`, lineId, (l) => ({
      name: c.locales[l].name,
    }));
  }

  console.log('Products');
  const products = [];
  for (const p of data.products) {
    const slugs = LOCALES.map((l) => p.locales[l].slug);
    const id = await findDocument(strapi, PRODUCT, { slug: { $in: slugs } });
    const documentId = await ensure(strapi, PRODUCT, p.locales.en.name, id, async (l) => ({
      ...p.locales[l],
      available: true,
      category: categories[p.category],
      productLine: lines[p.category],
      allergens: p.allergens.map((code) => allergens[code]),
      // Price and photo are shared by all languages. Only set them on a new product.
      ...(id ? {} : { price: p.price, images: [await uploadImage(strapi, p.image)] }),
    }));
    products.push([p.locales.en.name, documentId]);
  }

  if (PUBLISH && !CHECK) {
    // Allergens and categories go first: a live product can only point to live ones
    console.log('Publishing');
    for (const a of data.allergens) await publish(strapi, ALLERGEN, a.locales.en, allergens[a.code]);
    for (const c of data.categories) await publish(strapi, CATEGORY, c.locales.en.name, categories[c.key]);
    for (const [name, id] of products) await publish(strapi, PRODUCT, name, id);
  }

  console.log(
    `\n${CHECK ? 'Would create' : 'Created'}: ${count.created}, already there: ${count.kept}, published: ${count.published}`,
  );
  if (!CHECK && !PUBLISH) console.log('New products are drafts. Check them in the admin before publishing.');
}

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    await run(app);
  } finally {
    await app.destroy();
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`\nImport stopped: ${error.message}`);
    if (error.details?.errors) console.error(JSON.stringify(error.details.errors, null, 2));
    process.exit(1);
  });
