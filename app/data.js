// DompetKeluarga — seed data for the Miller Family, Austin, Texas.
// Every figure on the site is computed from this file: the dashboard stats,
// the budget bars, the six-month report chart and the emergency-fund maths
// all read the same transactions, so the pages can never disagree.

export const FAMILY_NAME = 'The Miller Family';
export const CITY = 'Austin, Texas';
export const MONTH_LABEL = 'November 2026';

// Monthly household income: salary $6,200 + side work $600.
export const INCOME_MONTHLY = 6800;
export const INCOME_SOURCES = [
  { label: 'Salary — Daniel Miller', amount: 6200 },
  { label: 'Side work — weekend catering', amount: 600 },
];

// The month the dashboard reports on. Transactions carry their own dates;
// anything dated in this month counts toward the November figures.
export const CURRENT_MONTH = '2026-11';

// Eight spending categories, each with a fixed chart colour used by the
// donut, the budget bars and the report chart alike.
export const CATEGORIES = [
  { name: 'Groceries', color: '#2e7d5b' },
  { name: 'Bills', color: '#3366cc' },
  { name: 'Education', color: '#7b5ea7' },
  { name: 'Transport', color: '#c77700' },
  { name: 'Dining Out', color: '#c0392b' },
  { name: 'Savings', color: '#0f766e' },
  { name: 'Health', color: '#0284c7' },
  { name: 'Entertainment', color: '#db2777' },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export function categoryColor(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#64748b';
}

// Monthly budget per category. Total: $6,500.
export const SEED_BUDGETS = {
  Groceries: 1395,
  Bills: 1650,
  Education: 750,
  Transport: 620,
  'Dining Out': 580,
  Savings: 520,
  Health: 480,
  Entertainment: 505,
};

// Seed transactions: [date, description, category, amount].
// June–September exist so the Reports chart is computed from real rows,
// not from hard-coded monthly totals. October has 16 rows, November 24.
// November sums to $6,140: Groceries $1,480 (over its $1,395 budget by
// $85), Bills $1,610, Education $690, Transport $585, Dining Out $540,
// Savings $520, Health $445, Entertainment $270.
const SEED_ROWS = [
  // ---- June 2026 (10 rows, $5,720.00) ----
  ['2026-06-01', 'Rent — Miller Family', 'Bills', 1150.0],
  ['2026-06-04', 'H-E-B Supermarket', 'Groceries', 512.4],
  ['2026-06-06', 'Austin Energy', 'Bills', 168.2],
  ['2026-06-09', 'Whole Foods Market', 'Groceries', 386.55],
  ['2026-06-12', 'Shell Gas & Tolls', 'Transport', 214.3],
  ['2026-06-14', 'Kumon & Piano Lessons', 'Education', 420.0],
  ['2026-06-18', 'Costco Wholesale', 'Groceries', 402.75],
  ['2026-06-20', 'Transfer to Emergency Fund', 'Savings', 480.0],
  ['2026-06-24', 'Health Insurance & Pharmacy', 'Health', 812.45],
  ['2026-06-27', 'Summer Camp Deposit', 'Education', 1173.35],
  // ---- July 2026 (13 rows, $6,040.00) ----
  ['2026-07-01', 'Rent — Miller Family', 'Bills', 1150.0],
  ['2026-07-03', 'H-E-B Supermarket', 'Groceries', 498.6],
  ['2026-07-05', 'Austin Energy', 'Bills', 201.45],
  ['2026-07-08', 'Whole Foods Market', 'Groceries', 372.8],
  ['2026-07-12', 'Costco Wholesale', 'Groceries', 388.15],
  ['2026-07-15', 'Shell Gas Station', 'Transport', 186.4],
  ['2026-07-16', 'Kumon Learning Center', 'Education', 240.0],
  ['2026-07-18', 'AT&T Internet & Mobile', 'Bills', 178.99],
  ['2026-07-20', 'Transfer to Emergency Fund', 'Savings', 520.0],
  ['2026-07-24', 'Dining Out — Family Dinner', 'Dining Out', 402.35],
  ['2026-07-27', 'CVS Pharmacy', 'Health', 341.26],
  ['2026-07-29', 'Movie Night & Arcade', 'Entertainment', 560.0],
  ['2026-07-30', 'Back-to-School Shopping', 'Education', 1000.0],
  // ---- August 2026 (13 rows, $5,890.00) ----
  ['2026-08-01', 'Rent — Miller Family', 'Bills', 1150.0],
  ['2026-08-03', 'H-E-B Supermarket', 'Groceries', 486.2],
  ['2026-08-05', 'Austin Energy', 'Bills', 189.75],
  ['2026-08-09', 'Whole Foods Market', 'Groceries', 358.4],
  ['2026-08-13', 'Costco Wholesale', 'Groceries', 371.65],
  ['2026-08-14', 'Kumon Learning Center', 'Education', 240.0],
  ['2026-08-16', 'Shell Gas Station', 'Transport', 174.85],
  ['2026-08-18', 'AT&T Internet', 'Bills', 89.99],
  ['2026-08-20', 'Transfer to Emergency Fund', 'Savings', 520.0],
  ['2026-08-23', 'Dining Out — BBQ Night', 'Dining Out', 296.4],
  ['2026-08-26', 'CVS Pharmacy', 'Health', 287.55],
  ['2026-08-29', 'Zilker Park — Family Tickets', 'Entertainment', 225.21],
  ['2026-08-30', 'New Washer — Home Depot', 'Bills', 1500.0],
  // ---- September 2026 (14 rows, $6,110.00) ----
  ['2026-09-01', 'Rent — Miller Family', 'Bills', 1150.0],
  ['2026-09-03', 'H-E-B Supermarket', 'Groceries', 501.35],
  ['2026-09-05', 'Austin Energy', 'Bills', 176.6],
  ['2026-09-08', 'Whole Foods Market', 'Groceries', 369.25],
  ['2026-09-12', 'Costco Wholesale', 'Groceries', 394.8],
  ['2026-09-14', 'Kumon Learning Center', 'Education', 240.0],
  ['2026-09-16', 'Shell Gas Station', 'Transport', 168.9],
  ['2026-09-18', 'AT&T Internet', 'Bills', 89.99],
  ['2026-09-20', 'Transfer to Emergency Fund', 'Savings', 520.0],
  ['2026-09-23', 'Dining Out — Tex-Mex Night', 'Dining Out', 318.75],
  ['2026-09-26', 'Austin Family Clinic', 'Health', 402.1],
  ['2026-09-27', 'Piano Lessons — Ms. Alvarez', 'Education', 180.0],
  ['2026-09-29', 'Alamo Drafthouse — Movie Night', 'Entertainment', 98.26],
  ['2026-09-30', 'Fall Soccer & After-School Program', 'Education', 1500.0],
  // ---- October 2026 (16 rows, $4,905.99) ----
  ['2026-10-01', 'Rent — Miller Family', 'Bills', 1150.0],
  ['2026-10-03', 'H-E-B Supermarket', 'Groceries', 298.4],
  ['2026-10-05', 'Austin Energy', 'Bills', 172.85],
  ['2026-10-08', 'Whole Foods Market', 'Groceries', 241.6],
  ['2026-10-10', 'Toyota Financial — Car Payment', 'Transport', 486.0],
  ['2026-10-12', 'Kumon Learning Center', 'Education', 240.0],
  ['2026-10-13', 'AT&T Internet', 'Bills', 89.99],
  ['2026-10-15', "Trader Joe's", 'Groceries', 176.25],
  ['2026-10-16', 'Geico Car Insurance', 'Transport', 142.0],
  ['2026-10-18', 'Costco Wholesale', 'Groceries', 264.8],
  ['2026-10-19', 'Health Insurance Premium', 'Health', 612.0],
  ['2026-10-20', 'School Lunch Program', 'Education', 85.0],
  ['2026-10-21', 'Salt Lick BBQ — Family Dinner', 'Dining Out', 214.35],
  ['2026-10-22', 'CVS Pharmacy', 'Health', 96.75],
  ['2026-10-25', 'Transfer to Emergency Fund', 'Savings', 480.0],
  ['2026-10-27', 'Zilker Park — Family Tickets', 'Entertainment', 156.0],
  // ---- November 2026 (24 rows, $6,140.00) ----
  ['2026-11-01', 'Rent — Miller Family', 'Bills', 1150.0],
  ['2026-11-02', 'H-E-B Supermarket', 'Groceries', 312.4],
  ['2026-11-03', 'Shell Gas Station', 'Transport', 128.45],
  ['2026-11-03', 'Austin Energy', 'Bills', 186.4],
  ['2026-11-04', 'Kumon Learning Center', 'Education', 240.0],
  ['2026-11-05', 'AT&T Internet', 'Bills', 89.99],
  ['2026-11-06', 'Whole Foods Market', 'Groceries', 268.75],
  ['2026-11-07', 'School Lunch Program', 'Education', 85.0],
  ['2026-11-08', 'City of Austin Water', 'Bills', 94.61],
  ['2026-11-10', 'Geico Car Insurance', 'Transport', 142.0],
  ['2026-11-11', 'H-E-B Supermarket', 'Groceries', 198.6],
  ['2026-11-12', 'Spectrum Mobile', 'Bills', 89.0],
  ['2026-11-13', 'Barnes & Noble — Books & Art', 'Education', 185.0],
  ['2026-11-15', "Trader Joe's", 'Groceries', 154.2],
  ['2026-11-17', 'Piano Lessons — Ms. Alvarez', 'Education', 180.0],
  ['2026-11-17', 'Jiffy Lube — Oil & Tires', 'Transport', 246.55],
  ['2026-11-19', 'Costco Wholesale', 'Groceries', 286.45],
  ['2026-11-20', 'Olive Garden — Family Dinner', 'Dining Out', 212.6],
  ['2026-11-21', 'Transfer to Emergency Fund', 'Savings', 520.0],
  ['2026-11-22', 'Chipotle & Pizza Night', 'Dining Out', 327.4],
  ['2026-11-22', 'Uber Rides', 'Transport', 68.0],
  ['2026-11-23', 'Austin Family Clinic — Checkups', 'Health', 445.0],
  ['2026-11-24', 'Austin FC — Family Tickets', 'Entertainment', 270.0],
  ['2026-11-25', 'H-E-B Supermarket', 'Groceries', 259.6],
];

export const SEED_TRANSACTIONS = SEED_ROWS.map(([date, description, category, amount], i) => ({
  id: `seed-${i + 1}`,
  date,
  description,
  category,
  amount,
}));

// Savings goals shown on the Plans & Savings page.
export const SEED_GOALS = [
  { id: 'goal-car', name: 'New Family Car', target: 8000, saved: 3150, note: 'Replace the 2012 sedan before next summer.' },
  { id: 'goal-vacation', name: 'Summer Vacation — Gulf Coast', target: 2400, saved: 1120, note: 'A week at the beach for all four of us.' },
  { id: 'goal-college', name: "Kids' College Fund", target: 10000, saved: 2400, note: 'A little every month adds up over the years.' },
];

// Emergency fund balance at the start of November.
export const EMERGENCY_START = 2860;

// Target savings rate the family is working toward.
export const SAVINGS_TARGET_RATE = 0.15;

// The people behind the budget.
export const FAMILY_MEMBERS = [
  { name: 'Daniel', role: 'Dad — salary & weekend catering' },
  { name: 'Maria', role: 'Mom — runs the household budget' },
  { name: 'Sofia', role: 'Daughter, 11 — Kumon & piano' },
  { name: 'Leo', role: 'Son, 8 — soccer & school lunch' },
];

// One practical tip per category, shown on the dashboard next to the
// category that needs the most attention this month.
export const MONEY_TIPS = {
  Groceries: 'Meal-plan Sundays and shop H-E-B once a week — the family’s impulse trips to Whole Foods added $268.75 in November.',
  Bills: 'Austin Energy offers a free home energy check; a 10% cut would save about $19 a month.',
  Education: 'Kumon and piano are fixed, but library books are free — swap one Barnes & Noble trip a month for the library.',
  Transport: 'Batch errands into one drive and keep tires at the right pressure; it saves roughly a tank of gas a month.',
  'Dining Out': 'One home taco night a week instead of Chipotle would save about $130 a month.',
  Savings: 'Pay the emergency fund first, on payday — even $25 more a week reaches the 15% target within a year.',
  Health: 'Use the CVS generic list and the clinic’s family plan to keep checkups under $400.',
  Entertainment: 'Austin FC family nights are worth it — matinee movies at Alamo cost half as much as evening shows.',
};

export function buildSeedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SEED_BUDGETS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
    emergencyFund: EMERGENCY_START,
    incomeMonthly: INCOME_MONTHLY,
  };
}
