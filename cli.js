import { readFile } from 'node:fs/promises';
import { priceSku } from './pricing.js';

try {
  const [inputPath, ...extra] = process.argv.slice(2);
  if (!inputPath || extra.length) throw new TypeError('Usage: node cli.js <batch.json>');
  const input = JSON.parse(await readFile(inputPath, 'utf8'));
  if (!Array.isArray(input?.items) || input.items.length === 0) {
    throw new TypeError('items must be a nonempty array');
  }
  const results = input.items.map((item, index) => {
    try {
      if (typeof item?.sku !== 'string' || !item.sku.trim()) throw new TypeError('sku is required');
      return { sku: item.sku, ...priceSku(item.costCents, input.rule) };
    } catch (error) {
      throw new Error(`items[${index}]: ${error.message}`, { cause: error });
    }
  });
  console.log(JSON.stringify(results, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
