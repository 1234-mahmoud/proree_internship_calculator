// Discount tiers: the highest tier whose min is reached applies.
const TIERS = [
  { min: 1, rate: 0 },
  { min: 10, rate: 0.05 },
  { min: 50, rate: 0.10 },
  { min: 100, rate: 0.15 }
];

const els = {
  price: document.getElementById('price'),
  quantity: document.getElementById('quantity'),
  currency: document.getElementById('currency'),
  tax: document.getElementById('tax'),
  customTax: document.getElementById('custom-tax'),
  customTaxField: document.getElementById('custom-tax-field'),
  priceError: document.getElementById('price-error'),
  quantityError: document.getElementById('quantity-error'),
  taxError: document.getElementById('tax-error'),
  subtotal: document.getElementById('subtotal'),
  discount: document.getElementById('discount'),
  discountLabel: document.getElementById('discount-label'),
  afterDiscount: document.getElementById('after-discount'),
  taxAmount: document.getElementById('tax-amount'),
  taxLabel: document.getElementById('tax-label'),
  total: document.getElementById('total'),
  hint: document.getElementById('hint'),
  tierRows: document.querySelectorAll('#tiers tbody tr')
};

function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: els.currency.value
  }).format(value);
}

function getDiscountRate(quantity) {
  let rate = 0;
  for (const tier of TIERS) {
    if (quantity >= tier.min) rate = tier.rate;
  }
  return rate;
}

function getNextTier(quantity) {
  return TIERS.find(tier => tier.min > quantity) || null;
}

function getTaxRate() {
  if (els.tax.value === 'custom') return parseFloat(els.customTax.value);
  return parseFloat(els.tax.value);
}

function setError(input, errorEl, message) {
  errorEl.textContent = message;
  input.classList.toggle('invalid', Boolean(message));
}

function readInputs() {
  const price = parseFloat(els.price.value);
  const quantity = parseInt(els.quantity.value, 10);
  const taxRate = getTaxRate();
  let valid = true;

  if (isNaN(price) || price < 0) {
    setError(els.price, els.priceError, 'Enter a price of 0 or more.');
    valid = false;
  } else {
    setError(els.price, els.priceError, '');
  }

  if (isNaN(quantity) || quantity < 1) {
    setError(els.quantity, els.quantityError, 'Quantity must be at least 1.');
    valid = false;
  } else {
    setError(els.quantity, els.quantityError, '');
  }

  if (isNaN(taxRate) || taxRate < 0 || taxRate > 100) {
    setError(els.customTax, els.taxError, 'Tax must be between 0 and 100.');
    valid = false;
  } else {
    setError(els.customTax, els.taxError, '');
  }

  return { price, quantity, taxRate, valid };
}

function showEmpty() {
  [els.subtotal, els.discount, els.afterDiscount, els.taxAmount, els.total]
    .forEach(el => { el.textContent = '—'; });
  els.hint.textContent = '';
  els.tierRows.forEach(row => row.classList.remove('active'));
}

function highlightTier(quantity) {
  let activeRow = null;
  els.tierRows.forEach(row => {
    row.classList.remove('active');
    if (quantity >= Number(row.dataset.min)) activeRow = row;
  });
  if (activeRow) activeRow.classList.add('active');
}

function calculate() {
  els.customTaxField.hidden = els.tax.value !== 'custom';

  const { price, quantity, taxRate, valid } = readInputs();
  if (!valid) {
    showEmpty();
    return;
  }

  const discountRate = getDiscountRate(quantity);
  const subtotal = price * quantity;
  const discount = subtotal * discountRate;
  const afterDiscount = subtotal - discount;
  const tax = afterDiscount * (taxRate / 100);
  const total = afterDiscount + tax;

  els.subtotal.textContent = formatMoney(subtotal);
  els.discount.textContent = discount > 0 ? '− ' + formatMoney(discount) : formatMoney(0);
  els.discountLabel.textContent = discountRate > 0
    ? `Volume discount (${discountRate * 100}%)`
    : 'Volume discount';
  els.afterDiscount.textContent = formatMoney(afterDiscount);
  els.taxAmount.textContent = formatMoney(tax);
  els.taxLabel.textContent = `Tax (${taxRate}%)`;
  els.total.textContent = formatMoney(total);

  highlightTier(quantity);

  const next = getNextTier(quantity);
  if (next) {
    const needed = next.min - quantity;
    els.hint.textContent = `Add ${needed} more ${needed === 1 ? 'unit' : 'units'} to get ${next.rate * 100}% off.`;
  } else {
    els.hint.textContent = 'You have the biggest discount available.';
  }
}

function changeQuantity(step) {
  const current = parseInt(els.quantity.value, 10) || 0;
  els.quantity.value = Math.max(1, current + step);
  calculate();
}

function resetForm() {
  els.price.value = 250;
  els.quantity.value = 12;
  els.currency.value = 'EGP';
  els.tax.value = '14';
  els.customTax.value = 10;
  calculate();
}

['price', 'quantity', 'customTax'].forEach(key => els[key].addEventListener('input', calculate));
['currency', 'tax'].forEach(key => els[key].addEventListener('change', calculate));
document.getElementById('plus').addEventListener('click', () => changeQuantity(1));
document.getElementById('minus').addEventListener('click', () => changeQuantity(-1));
document.getElementById('reset').addEventListener('click', resetForm);

calculate();
