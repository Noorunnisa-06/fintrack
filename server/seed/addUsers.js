const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config({ path: "../.env" });

const User = require("../models/User");
const Expense = require("../models/Expense");
const Budget = require("../models/Budget");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/fintrack";

const profiles = {
  "alice@fintrack.com": {
    name: "Alice Kumar",
    salary: [42000, 48000],
    city: "Chennai",
    lifestyle: "moderate",
    spending: {
      Food: {
        merchants: ["Swiggy", "Zomato", "Meesho Kitchen", "Dominos", "KFC", "Subway", "Starbucks", "Saravana Bhavan", "Hotel Murugan Idli"],
        amounts: [120, 180, 250, 350, 480, 650, 890],
        frequency: 12,
      },
      Transport: {
        merchants: ["Uber", "Ola", "Chennai Metro", "IRCTC", "IndiGo Airlines", "Rapido", "MTC Bus Pass"],
        amounts: [50, 80, 120, 200, 350, 800, 2200],
        frequency: 8,
      },
      Shopping: {
        merchants: ["Amazon", "Flipkart", "Myntra", "DMart", "Nykaa", "Ajio"],
        amounts: [299, 499, 850, 1200, 2500, 4500],
        frequency: 5,
      },
      Entertainment: {
        merchants: ["Netflix", "Hotstar", "BookMyShow", "PVR Cinemas", "Spotify"],
        amounts: [99, 149, 249, 350, 499, 850],
        frequency: 4,
      },
      Health: {
        merchants: ["PharmEasy", "Apollo Pharmacy", "1mg", "Practo", "Cult.fit"],
        amounts: [150, 280, 450, 800, 1200, 2500],
        frequency: 3,
      },
      Utilities: {
        merchants: ["TNEB", "Jio Fiber", "Airtel", "ACT Broadband"],
        amounts: [350, 499, 699, 899, 1200],
        frequency: 4,
      },
      Rent: {
        merchants: ["House Rent - Adyar"],
        amounts: [12000],
        frequency: 1,
      },
      Subscriptions: {
        merchants: ["Netflix", "Spotify", "Adobe", "GitHub Pro", "Notion"],
        amounts: [99, 149, 299, 499, 649],
        frequency: 3,
      },
    },
    credits: [
      { title: "Salary - TCS Chennai", amounts: [42000, 43000, 44000, 45000, 46000, 48000] },
      { title: "Freelance - Web Design", amounts: [8000, 12000, 15000, 18000, 22000] },
      { title: "Cashback - HDFC Card", amounts: [120, 250, 380, 500, 680] },
      { title: "UPI Received - Family", amounts: [1000, 2000, 3000, 5000] },
      { title: "Refund - Amazon", amounts: [299, 499, 850, 1200] },
      { title: "Interest - Savings Account", amounts: [450, 520, 600] },
    ]
  },
  "noor@fintrack.com": {
    name: "Noor",
    salary: [35000, 42000],
    city: "Chennai",
    lifestyle: "moderate",
    spending: {
      Food: {
        merchants: ["Swiggy", "Zomato", "Biryani Blues", "Burger King", "CCD", "Chaayos", "Paradise Biryani", "Anjappar"],
        amounts: [80, 150, 220, 320, 480, 580, 750],
        frequency: 10,
      },
      Transport: {
        merchants: ["Uber", "Ola", "Rapido", "Chennai Metro", "Bus Pass", "IRCTC"],
        amounts: [30, 60, 100, 180, 350, 650],
        frequency: 9,
      },
      Shopping: {
        merchants: ["Amazon", "Flipkart", "Myntra", "H&M", "Zara", "Westside", "Lifestyle"],
        amounts: [500, 899, 1299, 2499, 3999, 5999],
        frequency: 6,
      },
      Entertainment: {
        merchants: ["Netflix", "Amazon Prime", "Hotstar", "Spotify", "BookMyShow", "PVR"],
        amounts: [99, 149, 199, 299, 499, 750],
        frequency: 5,
      },
      Health: {
        merchants: ["Apollo Pharmacy", "PharmEasy", "Cult.fit", "Gym Membership", "Practo"],
        amounts: [200, 350, 500, 800, 1500, 2500],
        frequency: 3,
      },
      Utilities: {
        merchants: ["TNEB", "Jio", "Airtel Postpaid", "ACT Broadband"],
        amounts: [400, 499, 699, 999, 1299],
        frequency: 4,
      },
      Rent: {
        merchants: ["House Rent - Anna Nagar"],
        amounts: [10000],
        frequency: 1,
      },
      Subscriptions: {
        merchants: ["Netflix", "Spotify", "Canva", "Notion", "GitHub"],
        amounts: [99, 199, 299, 499],
        frequency: 3,
      },
    },
    credits: [
      { title: "Salary Credit", amounts: [35000, 36000, 38000, 40000, 42000] },
      { title: "Freelance - Design Project", amounts: [5000, 8000, 12000, 15000, 18000] },
      { title: "UPI Received - Family", amounts: [1000, 2000, 3000, 5000, 8000] },
      { title: "Cashback - SBI Card", amounts: [80, 150, 250, 380, 500] },
      { title: "Bonus Credit", amounts: [3000, 5000, 8000] },
      { title: "Refund - Myntra", amounts: [399, 599, 899, 1299] },
      { title: "Interest Credit", amounts: [320, 410, 550] },
    ]
  },
  "sahana@fintrack.com": {
    name: "Sahana",
    salary: [55000, 70000],
    city: "Bangalore",
    lifestyle: "premium",
    spending: {
      Food: {
        merchants: ["Zomato", "Swiggy Instamart", "Fresh Menu", "Mainland China", "Social", "The Fatty Bao", "Smoke House Deli"],
        amounts: [350, 500, 750, 1200, 1800, 2500, 3500],
        frequency: 14,
      },
      Transport: {
        merchants: ["Uber Premium", "Ola Outstation", "IndiGo", "Air India", "IRCTC Tatkal", "Ola Electric"],
        amounts: [200, 350, 600, 1200, 3500, 8500, 12000],
        frequency: 8,
      },
      Shopping: {
        merchants: ["Amazon", "Apple Store", "Croma", "Reliance Digital", "Nykaa", "Sephora", "Tata Cliq"],
        amounts: [1000, 2500, 4999, 8999, 15000, 22000, 35000],
        frequency: 7,
      },
      Entertainment: {
        merchants: ["Netflix", "Apple TV+", "Hotstar Premium", "BookMyShow", "Hard Rock Cafe"],
        amounts: [299, 499, 999, 1500, 2500, 4500],
        frequency: 6,
      },
      Health: {
        merchants: ["Apollo Hospital", "Manipal Health", "Cult.fit Premium", "HealthifyMe"],
        amounts: [500, 1200, 2500, 4500, 8000, 12000],
        frequency: 4,
      },
      Utilities: {
        merchants: ["BESCOM", "Jio Fiber Max", "Airtel Xstream", "Piped Gas"],
        amounts: [800, 1200, 1800, 2500, 4000],
        frequency: 4,
      },
      Rent: {
        merchants: ["Apartment Rent - Koramangala"],
        amounts: [22000],
        frequency: 1,
      },
      Subscriptions: {
        merchants: ["Adobe Suite", "Microsoft 365", "Spotify Family", "Netflix 4K", "iCloud+", "Notion Team"],
        amounts: [199, 499, 699, 999, 1299, 1999],
        frequency: 5,
      },
      Education: {
        merchants: ["Coursera Plus", "Harvard Online", "LinkedIn Premium", "Udemy Business"],
        amounts: [1500, 2500, 4000, 6000, 8000],
        frequency: 2,
      },
    },
    credits: [
      { title: "Salary - Infosys Bangalore", amounts: [55000, 58000, 62000, 65000, 68000, 70000] },
      { title: "Consulting Fee", amounts: [20000, 28000, 35000, 42000, 50000] },
      { title: "Stock Dividend - Zerodha", amounts: [2000, 3500, 5000, 8000] },
      { title: "Rent Income", amounts: [15000] },
      { title: "Cashback - Amex Card", amounts: [500, 800, 1200, 2000, 3000] },
      { title: "UPI Received", amounts: [1000, 2000, 5000, 10000] },
      { title: "Bonus - Annual", amounts: [25000, 30000, 35000] },
    ]
  }
};

function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randDate(monthsAgo) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.floor(Math.random() * (monthsAgo === 0 ? Math.max(new Date().getDate(), 1) : 28)) + 1);
  return d;
}

async function addDataForUser(user) {
  const profile = profiles[user.email];
  if (!profile) { console.log(`No profile for ${user.email}, skipping`); return; }

  await Expense.deleteMany({ user: user._id });
  await Budget.deleteMany({ user: user._id });

  const expenses = [];
  const categories = Object.keys(profile.spending);

  for (let month = 0; month < 6; month++) {
    categories.forEach(category => {
      const cat = profile.spending[category];
      const count = cat.frequency + Math.floor(Math.random() * 3) - 1;
      for (let i = 0; i < count; i++) {
        expenses.push({
          user: user._id,
          title: `${randItem(cat.merchants)} payment`,
          amount: randItem(cat.amounts),
          category,
          type: "debit",
          merchant: randItem(cat.merchants),
          date: randDate(month),
          notes: "",
        });
      }
    });

    const creditCount = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < creditCount; i++) {
      const src = randItem(profile.credits);
      expenses.push({
        user: user._id,
        title: src.title,
        amount: randItem(src.amounts),
        category: "Other",
        type: "credit",
        merchant: "Bank Transfer",
        date: randDate(month),
      });
    }
  }

  await Expense.insertMany(expenses);
  console.log(`Added ${expenses.length} transactions for ${profile.name} (${user.email})`);

  const now = new Date();
  const budgetCategories = Object.keys(profile.spending);
  const budgets = budgetCategories.map(cat => {
    const cat_data = profile.spending[cat];
    const avgAmount = cat_data.amounts.reduce((a,b) => a+b, 0) / cat_data.amounts.length;
    const limit = Math.round(avgAmount * cat_data.frequency * 1.2 / 100) * 100;
    return {
      user: user._id,
      category: cat,
      limit: Math.max(limit, 500),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      alertAt: 80,
    };
  });

  await Budget.insertMany(budgets);
  console.log(`Budgets set for ${profile.name}`);
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");
  const users = await User.find({});
  console.log(`Found ${users.length} users`);
  for (const user of users) {
    await addDataForUser(user);
  }
  console.log("\nAll done! Realistic data seeded for all users.");
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
