const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const User      = require('../models/User');
const Expense   = require('../models/Expense');
const Budget    = require('../models/Budget');
const Project   = require('../models/Project');
const Epic      = require('../models/Epic');
const Feature   = require('../models/Feature');
const UserStory = require('../models/UserStory');
const Task      = require('../models/Task');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fintrack';

const categories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Utilities', 'Rent', 'Subscriptions'];
const merchants = {
  Food:          ['Swiggy', 'Zomato', 'McDonalds', 'Dominos', 'Cafe Coffee Day'],
  Transport:     ['Uber', 'Ola', 'IRCTC', 'MakeMyTrip', 'Bus Pass'],
  Shopping:      ['Amazon', 'Flipkart', 'Myntra', 'Reliance Trends', 'DMart'],
  Entertainment: ['Netflix', 'BookMyShow', 'Spotify', 'Steam', 'PVR Cinemas'],
  Health:        ['PharmEasy', 'Apollo Pharmacy', 'Cultfit', 'Practo'],
  Utilities:     ['BESCOM', 'Jio', 'Airtel', 'ACT Broadband'],
  Rent:          ['House Rent'],
  Subscriptions: ['Netflix', 'Spotify', 'Adobe', 'GitHub Pro', 'Notion'],
};
const amounts = {
  Food: [80, 650], Transport: [50, 800], Shopping: [200, 5000],
  Entertainment: [99, 1500], Health: [200, 3000], Utilities: [400, 2500],
  Rent: [8000, 8000], Subscriptions: [99, 999],
};

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randItem(arr)     { return arr[Math.floor(Math.random() * arr.length)]; }
function randDate(monthsAgo) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(randInt(1, 28));
  return d;
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([User, Expense, Budget, Project, Epic, Feature, UserStory, Task].map(m => m.deleteMany({})));
  console.log('Cleared existing data');

  const [alice, bob, charlie] = await User.create([
    { name: 'Alice Kumar',  email: 'alice@fintrack.com',   password: 'password123', currency: 'INR' },
    { name: 'Bob Sharma',   email: 'bob@fintrack.com',     password: 'password123', currency: 'INR' },
    { name: 'Charlie Nair', email: 'charlie@fintrack.com', password: 'password123', currency: 'INR' },
  ]);
  console.log('Users created');

  const expenses = [];
  for (let month = 0; month < 6; month++) {
    const txCount = randInt(25, 40);
    for (let i = 0; i < txCount; i++) {
      const category = randItem(categories);
      const [min, max] = amounts[category];
      expenses.push({
        user: alice._id,
        title: `${randItem(merchants[category])} payment`,
        amount: randInt(min, max),
        category,
        type: 'debit',
        merchant: randItem(merchants[category]),
        date: randDate(month),
      });
    }
    expenses.push({ user: alice._id, title: 'Salary credit', amount: 45000, category: 'Other', type: 'credit', date: randDate(month) });
  }
  await Expense.insertMany(expenses);
  console.log(`${expenses.length} expenses created`);

  const now = new Date();
  await Budget.insertMany(
    categories.map(cat => ({
      user: alice._id, category: cat,
      limit: cat === 'Rent' ? 10000 : randInt(2000, 8000),
      month: now.getMonth() + 1, year: now.getFullYear(), alertAt: 80,
    }))
  );
  console.log('Budgets created');

  const project = await Project.create({
    name: 'FinTrack Development',
    description: 'Full-stack expense + project management app',
    owner: alice._id,
    members: [bob._id, charlie._id],
    status: 'active',
    startDate: new Date(),
  });

  const [epic1, epic2] = await Epic.create([
    { project: project._id, title: 'Expense Management', owner: alice._id, status: 'in-progress', priority: 'high' },
    { project: project._id, title: 'Project Tracker',    owner: bob._id,   status: 'planned',     priority: 'medium' },
  ]);

  const [f1, f2, f3] = await Feature.create([
    { epic: epic1._id, project: project._id, title: 'Transaction CRUD',  status: 'done',        priority: 'high' },
    { epic: epic1._id, project: project._id, title: 'Budget alerts',      status: 'in-progress', priority: 'high' },
    { epic: epic2._id, project: project._id, title: 'Backlog management', status: 'planned',     priority: 'medium' },
  ]);

  const [s1, s2, s3, s4] = await UserStory.create([
    { feature: f1._id, project: project._id, title: 'Add expense',       assignee: alice._id,   status: 'done',        storyPoints: 3 },
    { feature: f1._id, project: project._id, title: 'Filter expenses',   assignee: bob._id,     status: 'done',        storyPoints: 2 },
    { feature: f2._id, project: project._id, title: 'Set budget limits', assignee: alice._id,   status: 'in-progress', storyPoints: 3 },
    { feature: f3._id, project: project._id, title: 'View backlog',      assignee: charlie._id, status: 'backlog',      storyPoints: 2 },
  ]);

  await Task.create([
    { story: s1._id, project: project._id, title: 'Build POST /expenses route', assignee: alice._id,   status: 'done' },
    { story: s1._id, project: project._id, title: 'Build expense form UI',      assignee: bob._id,     status: 'done' },
    { story: s2._id, project: project._id, title: 'Add filter query params',    assignee: alice._id,   status: 'done' },
    { story: s3._id, project: project._id, title: 'Build budget model',         assignee: alice._id,   status: 'in-progress' },
    { story: s3._id, project: project._id, title: 'Build budget UI',            assignee: bob._id,     status: 'todo' },
    { story: s4._id, project: project._id, title: 'Design backlog page',        assignee: charlie._id, status: 'todo' },
  ]);

  console.log('Project data seeded');
  console.log('\n✅ Seed complete!');
  console.log('Login with: alice@fintrack.com / password123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });