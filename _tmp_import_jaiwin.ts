import 'dotenv/config';
import * as fs from 'fs';
import db from './src/config/database';

const COMPANY_SLUG = process.argv[2] || 'sri-murugan';

type Section = { category: string; foodType: string; items: { ta: string; en: string }[] };

(async () => {
  const data: Section[] = JSON.parse(fs.readFileSync(__dirname + '/_jaiwin_menu.json', 'utf8'));

  const company = await db.company.findFirst({ where: { slug: COMPANY_SLUG } });
  if (!company) throw new Error('Company not found: ' + COMPANY_SLUG);
  const companyId = company.id;
  console.log('Importing into company:', company.name, `(${companyId})`);

  const catCache = new Map<string, string>();
  let catsCreated = 0;
  let itemsCreated = 0;
  let itemsSkipped = 0;
  let sortOrder = 100; // keep the Jaiwin sections after any existing categories

  for (const section of data) {
    let catId = catCache.get(section.category);
    if (!catId) {
      let cat = await db.category.findFirst({ where: { companyId, name: section.category } });
      if (!cat) {
        cat = await db.category.create({
          data: { companyId, name: section.category, sortOrder: sortOrder++ },
        });
        catsCreated++;
      }
      catId = cat.id;
      catCache.set(section.category, catId);
    }

    for (const it of section.items) {
      const existing = await db.menuItem.findFirst({
        where: { companyId, categoryId: catId, name: it.ta },
      });
      if (existing) {
        itemsSkipped++;
        continue;
      }
      await db.menuItem.create({
        data: {
          companyId,
          categoryId: catId,
          name: it.ta,
          description: it.en,
          foodType: section.foodType as any,
          isAvailable: true,
        },
      });
      itemsCreated++;
    }
  }

  console.log(`Categories created: ${catsCreated}`);
  console.log(`Menu items created: ${itemsCreated}; skipped (already existed): ${itemsSkipped}`);
  const total = await db.menuItem.count({ where: { companyId } });
  console.log(`Total menu items now for ${company.name}: ${total}`);
  await db.$disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
