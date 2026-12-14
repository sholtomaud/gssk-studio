import * as ener from '../../../../src/sdk/energese/index.ts';

const m = new ener.Model('Household bills (calibrate me)', {
  description:
    'Guessed bills and an opening balance, with three years of synthetic bills and bank statements to calibrate them against.',
  tStart: 0,
  tEnd: 36,
  dt: 0.05,
  method: 'rk4',
});

// Symbols
const salary = new ener.Source(m, 'Salary', { value: 5200, at: [100, 260] });
const bank = new ener.Storage(m, 'Bank account', {
  id: 'bank',
  value: 2000,
  at: [360, 260],
  capacity: 8000,
});
const retailer = new ener.Source(m, 'Electricity retailer', {
  id: 'retailer',
  value: 150,
  at: [100, 480],
});
const month = new ener.Constant(m, 'Paid over one month', {
  id: 'month',
  value: 1,
  at: [360, 600],
});
const rent = new ener.HeatSink(m, 'Rent', { value: 0, at: [640, 120] });
const groceries = new ener.HeatSink(m, 'Groceries', { value: 0, at: [640, 260] });
const electricity = new ener.HeatSink(m, 'Electricity', { value: 0, at: [640, 400] });
const savings = new ener.HeatSink(m, 'Savings', { value: 0, at: [360, 460] });

// Flows
new ener.Flow(m, salary, bank, ener.linear(1), { id: 'pay' });
new ener.Flow(m, bank, rent, ener.constant(1800), { id: 'rent_bill' });
new ener.Flow(m, bank, groceries, ener.constant(600), { id: 'groceries_bill' });
new ener.Flow(m, bank, electricity, ener.ratio(1, month, { numerator: retailer }), {
  id: 'electricity_bill',
});
new ener.Flow(m, bank, savings, ener.linear(0.5), { id: 'save' });

export default m;
