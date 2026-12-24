import assert from 'node:assert/strict';
import { getProductCategories, hasProductCategory, parseProductCategories } from '../src/lib/productCategories';
import { findProductInCategory, getCollectionProductPath } from '../src/lib/routes';

assert.deepEqual(parseProductCategories(' Original  Retrofit\r\nOthers\nOriginal Retrofit\n'), ['Original Retrofit', 'Others']);
assert.deepEqual(parseProductCategories(''), ['Uncategorized']);
assert.deepEqual(getProductCategories({ category: 'Original Retrofit' }), ['Original Retrofit']);
const product = { id: 'charger', slug: 'charger', category: 'Original Retrofit', categories: ['Original Retrofit', 'Others'] };
assert.equal(hasProductCategory(product, 'Others'), true);
assert.equal(hasProductCategory(product, 'Gear Knob'), false);
assert.equal(findProductInCategory([product], 'others', 'charger'), product);
assert.equal(findProductInCategory([product], 'gear-knob', 'charger'), undefined);
assert.equal(getCollectionProductPath(product), '/collections/original-retrofit/charger');
console.log('productCategories tests passed');
