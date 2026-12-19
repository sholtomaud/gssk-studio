import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Household budget', {
  description:
    'Pay into the bank; every bill and renewal is paid out across the household’s boundary to whoever is paid, packed into nested groups (FR-GRP-001).',
  tStart: 0,
  tEnd: 36,
  dt: 0.05,
  method: 'rk4',
});

// Symbols
const salary = new ener.Source(m, 'Salary', { value: 5200, at: [100, 300] });
const bank = new ener.Storage(m, 'Bank account', {
  id: 'bank',
  value: 2000,
  at: [340, 300],
  capacity: 25000,
});
const savings = new ener.Storage(m, 'Savings', { value: 0, at: [340, 520], capacity: 50000 });
const rent = new ener.Storage(m, 'Landlord: Rent', { id: 'rent', value: 0, at: [640, 90] });
const electricity = new ener.Storage(m, 'Power company: Electricity', {
  id: 'electricity',
  value: 0,
  at: [760, 90],
});
const water = new ener.Storage(m, 'Water utility: Water', { id: 'water', value: 0, at: [880, 90] });
const phone = new ener.Storage(m, 'Phone company: Phone', {
  id: 'phone',
  value: 0,
  at: [640, 250],
});
const internet = new ener.Storage(m, 'Internet provider: Internet', {
  id: 'internet',
  value: 0,
  at: [760, 250],
});
const groceries = new ener.Storage(m, 'Supermarket: Groceries', {
  id: 'groceries',
  value: 0,
  at: [640, 410],
});
const eatingOut = new ener.Storage(m, 'Cafés: Eating out', {
  id: 'eating_out',
  value: 0,
  at: [760, 410],
});
const clothes = new ener.Storage(m, 'Clothes shop: Clothes', {
  id: 'clothes',
  value: 0,
  at: [880, 410],
});
const shoes = new ener.Storage(m, 'Shoe shop: Shoes', { id: 'shoes', value: 0, at: [1000, 410] });
const carInsurance = new ener.Storage(m, 'Insurer: Car insurance', {
  id: 'car_insurance',
  value: 0,
  at: [640, 570],
});
const computer = new ener.Storage(m, 'Computer shop: Computer', {
  id: 'computer',
  value: 0,
  at: [760, 570],
});
const shoeShop = new ener.Source(m, 'Shoes due, every 6 months', {
  id: 'shoe_shop',
  value: 150,
  at: [1000, 250],
  forcing: {
    waveform: 'table',
    times: [0, 1, 6],
    values: [150, 0, 0],
    interpolation: 'step',
    extrapolation: 'cycle',
  },
});
const insurer = new ener.Source(m, 'Insurance due, yearly', {
  id: 'insurer',
  value: 1200,
  at: [640, 690],
  forcing: {
    waveform: 'table',
    times: [0, 1, 12],
    values: [1200, 0, 0],
    interpolation: 'step',
    extrapolation: 'cycle',
  },
});
const computerShop = new ener.Source(m, 'Computer due, every 3 years', {
  id: 'computer_shop',
  value: 2400,
  at: [760, 690],
  forcing: {
    waveform: 'table',
    times: [0, 1, 36],
    values: [2400, 0, 0],
    interpolation: 'step',
    extrapolation: 'cycle',
  },
});
const month = new ener.Constant(m, 'Paid over one month', {
  id: 'month',
  value: 1,
  at: [480, 690],
});

// Flows
new ener.Flow(m, salary, bank, ener.linear(1), { id: 'pay' });
new ener.Flow(m, bank, savings, ener.linear(0.1), { id: 'save' });
new ener.Flow(m, bank, rent, ener.constant(1800), { id: 'rent_bill' });
new ener.Flow(m, bank, electricity, ener.constant(150), { id: 'electricity_bill' });
new ener.Flow(m, bank, water, ener.constant(60), { id: 'water_bill' });
new ener.Flow(m, bank, phone, ener.constant(50), { id: 'phone_bill' });
new ener.Flow(m, bank, internet, ener.constant(70), { id: 'internet_bill' });
new ener.Flow(m, bank, groceries, ener.constant(700), { id: 'groceries_bill' });
new ener.Flow(m, bank, eatingOut, ener.constant(250), { id: 'eating_out_bill' });
new ener.Flow(m, bank, clothes, ener.constant(120), { id: 'clothes_bill' });
new ener.Flow(m, bank, shoes, ener.ratio(1, month, { numerator: shoeShop }), { id: 'shoes_bill' });
new ener.Flow(m, bank, carInsurance, ener.ratio(1, month, { numerator: insurer }), {
  id: 'car_insurance_bill',
});
new ener.Flow(m, bank, computer, ener.ratio(1, month, { numerator: computerShop }), {
  id: 'computer_bill',
});

// Boundaries
new ener.Boundary(m, 'Household', { id: 'household', x: 220, y: 200, w: 260, h: 420 });

// Groups
const expenses = new ener.Group(m, 'Expenses', [], { id: 'expenses', collapsed: true });
new ener.Group(m, 'Housing', [rent, electricity, water], { id: 'housing', parent: expenses });
new ener.Group(m, 'Phone and internet', [phone, internet], { id: 'comms', parent: expenses });
new ener.Group(m, 'Living', [groceries, eatingOut, clothes, shoes], {
  id: 'living',
  parent: expenses,
});
new ener.Group(m, 'Renewals', [carInsurance, computer, shoeShop, insurer, computerShop, month], {
  id: 'renewals',
  parent: expenses,
  collapsed: true,
});

export default m;
