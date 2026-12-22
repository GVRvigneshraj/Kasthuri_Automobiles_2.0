import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG_PRODUCTS } from '../data/catalog';
import {
  buildWhatsAppUrl,
  calculateBulkEstimate,
  computeShowroomCameraState,
  filterProducts,
  generateEnquiryReference,
  getTierDiscountForQuantity,
  validateEnquiryForm,
} from './catalogLogic';

test('filterProducts returns full list for all category and empty search', () => {
  const result = filterProducts(CATALOG_PRODUCTS, 'all', '');
  assert.equal(result.length, CATALOG_PRODUCTS.length);
});

test('filterProducts narrows by category and search keyword accurately', () => {
  const batteries = filterProducts(CATALOG_PRODUCTS, 'batteries', '');
  assert.ok(batteries.length >= 2);
  assert.ok(batteries.every((p) => p.category === 'batteries'));

  const agmOnly = filterProducts(CATALOG_PRODUCTS, 'batteries', 'AGM');
  assert.equal(agmOnly.length, 1);
  assert.equal(agmOnly[0].sku, 'KA-BAT-AGM80');
});

test('getTierDiscountForQuantity resolves correct wholesale slab', () => {
  assert.equal(getTierDiscountForQuantity(10).discountPercent, 0);
  assert.equal(getTierDiscountForQuantity(25).discountPercent, 8);
  assert.equal(getTierDiscountForQuantity(100).discountPercent, 14);
  assert.equal(getTierDiscountForQuantity(300).discountPercent, 20);
});

test('calculateBulkEstimate computes savings and net unit price accurately', () => {
  const est = calculateBulkEstimate(10000, 100);
  assert.equal(est.tierName, 'Gold Partner');
  assert.equal(est.discountPercent, 14);
  assert.equal(est.savings, 140000);
  assert.equal(est.subtotal, 860000);
  assert.equal(est.unitPriceAfterDiscount, 8600);
});

test('validateEnquiryForm rejects missing or malformed fields', () => {
  const invalid = validateEnquiryForm({
    businessName: '',
    contactName: 'A',
    email: 'not-an-email',
    phone: '123',
    category: 'Tyres',
    quantity: '0',
    productRef: '',
    message: '',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.businessName);
  assert.ok(invalid.errors.contactName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.quantity);
});

test('validateEnquiryForm accepts valid dealer enquiry input', () => {
  const valid = validateEnquiryForm({
    businessName: 'Sri Murugan Tyre House',
    contactName: 'Karthik Raj',
    email: 'karthik@srimurugantyres.in',
    phone: '+91 98422 11223',
    category: 'Tyres',
    quantity: '40',
    productRef: 'Pilot Sport 4S Radial',
    message: 'Need monthly dispatch schedule.',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildWhatsAppUrl encodes message safely with product reference', () => {
  const url = buildWhatsAppUrl('+91 98422 49810', {
    productRef: 'PowerCore AGM 80Ah',
    quantity: '25',
    businessName: 'Metro Auto Care',
  });
  assert.ok(url.startsWith('https://wa.me/919842249810?text='));
  assert.ok(url.includes(encodeURIComponent('PowerCore AGM 80Ah')));
  assert.ok(url.includes(encodeURIComponent('Metro Auto Care')));
});

test('generateEnquiryReference produces deterministic structured code', () => {
  const ref = generateEnquiryReference(Date.UTC(2026, 11, 22, 10, 0, 0));
  assert.match(ref, /^KA-261222-\d{4}$/);
});

test('computeShowroomCameraState responds smoothly to scroll and presets', () => {
  const top = computeShowroomCameraState(0, 'showroom');
  const scrolled = computeShowroomCameraState(1, 'showroom');
  assert.ok(scrolled.turntableYaw > top.turntableYaw);
  assert.ok(scrolled.explodeFactor > top.explodeFactor);

  const exploded = computeShowroomCameraState(0, 'exploded');
  assert.equal(exploded.explodeFactor, 1.0);

  const battery = computeShowroomCameraState(0, 'battery');
  assert.ok(battery.lookAt[0] > 1.0);
});
