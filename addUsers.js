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
    persona: "Working Professional - Software Engineer at TCS",
    spending: {
      Food: {
        merchants: ["Swiggy", "Zomato", "Saravana Bhavan", "Hotel Murugan Idli", "KFC", "Subway", "Starbucks", "Dominos", "CCD"],
        amounts: [120, 180, 220, 280, 350, 480, 650, 890],
        frequency: 14,
      },
      Transport: {
        merchants: ["Uber", "Ola", "Chennai Metro", "Rapido", "MTC Bus Pass", "IRCTC", "IndiGo"],
        amounts: [45, 80, 120, 180, 350, 650, 1800, 3200],
        frequency: 10,
      },
      Shopping: {
        merchants: ["Amazon", "Flipkart", "Myntra", "Nykaa", "DMart", "Ajio", "Westside"],
        amounts: [299, 499, 799, 1299, 2499, 3999, 5999],
        frequency: 6,
      },
      Entertainment: {
        merchants: ["Netflix", "Hotstar", "BookMyShow", "PVR Cinemas", "Spotify", "Amazon Prime"],
        amounts: [99, 149, 249, 399, 499, 750],
        frequency: 5,
      },
      Health: {
        merchants: ["PharmEasy", "Apollo Pharmacy", "1mg", "Cult.fit", "Practo"],
        amounts: [150, 280, 450, 800, 1200, 2500],
        frequency: 3,
      },
      Utilities: {
        merchants: ["TNEB", "Jio Fiber", "Airtel", "ACT Broadband", "Piped Gas"],
        amounts: [350, 499, 699, 899, 1200],
        frequency: 4,
      },
      Rent: {
        merchants: ["House Rent - Adyar Chennai"],
        amounts: [14000],
        frequency: 1,
      },
      Subscriptions: {
        merchants: ["Netflix", "Spotify", "Adobe Creative", "GitHub Pro", "Notion", "LinkedIn Premium"],
        amounts: [99, 149, 299, 499, 649, 999],
        frequency: 4,
      },
      Education: {
        merchants: ["Coursera", "Udemy", "LinkedIn Learning", "O'Reilly"],
        amounts: [499, 999, 1499, 2999],
        frequency: 2,
      },
    },
    credits: [
      { title: "Salary - TCS Chennai", amounts: [42000, 43500, 45000, 46000, 47500, 48000], frequency: 1 },
      { title: "Freelance - Web Project", amounts: [8000, 12000, 15000, 18000, 22000], frequency: 0.4 },
      { title: "Cashback - HDFC Millennia", amounts: [120, 250, 380, 520, 680], frequency: 0.7 },
      { title: "Refund - Amazon", amounts: [299, 499, 850, 1200], frequency: 0.3 },
      { title: "Interest - FD Maturity", amounts: [2400, 3200, 4500], frequency: 0.2 },
      { title: "Bonus - Performance", amounts: [15000, 20000, 25000], frequency: 0.15 },
    ]
  },

  "noor@fintrack.com": {
    name: "Noor",
    persona: "Student - Final Year Engineering + Part-time Freelancer",
    spending: {
      Food: {
        merchants: ["Swiggy", "Zomato", "College Canteen", "Biryani Blues", "Burger King", "CCD", "Chaayos", "Local Mess"],
        amounts: [40, 60, 80, 120, 180, 250, 320, 450],
        frequency: 18,
      },
      Transport: {
        merchants: ["Rapido", "Ola Auto", "Chennai Metro", "Bus Pass", "Uber Share", "IRCTC"],
        amounts: [20, 35, 50, 80, 120, 250, 500],
        frequency: 12,
      },
      Shopping: {
        merchants: ["Amazon", "Flipkart", "Meesho", "Myntra", "H&M", "Zara", "Lifestyle"],
        amounts: [199, 349, 599, 999, 1999, 3499, 5999],
        frequency: 5,
      },
      Entertainment: {
        merchants: ["Netflix", "Amazon Prime", "Hotstar", "Spotify", "BookMyShow", "Steam"],
        amounts: [99, 149, 199, 249, 399, 599],
        frequency: 4,
      },
      Health: {
        merchants: ["Apollo Pharmacy", "PharmEasy", "Gym Membership", "Practo"],
        amounts: [80, 150, 250, 450, 800],
        frequency: 2,
      },
      Utilities: {
        merchants: ["Jio Prepaid", "Airtel Prepaid", "WiFi Recharge"],
        amounts: [239, 299, 399, 599],
        frequency: 2,
      },
      Rent: {
        merchants: ["PG Rent - Velachery"],
        amounts: [6500],
        frequency: 1,
      },
      Subscriptions: {
        merchants: ["Spotify", "Canva Pro", "Notion", "GitHub Student", "Figma"],
        amounts: [0, 99, 199, 299],
        frequency: 3,
      },
      Education: {
        merchants: ["Coursera", "Udemy", "NPTEL", "College Fees", "Books & Stationery", "Internshala"],
        amounts: [199, 499, 999, 1499, 2999, 5000, 12000],
        frequency: 3,
      },
    },
    credits: [
      { title: "Pocket Money - Parents", amounts: [8000, 9000, 10000, 12000], frequency: 1 },
      { title: "Freelance - UI Design", amounts: [3000, 5000, 8000, 12000, 15000], frequency: 0.6 },
      { title: "Internship Stipend", amounts: [5000, 8000, 10000, 12000], frequency: 0.5 },
      { title: "Cashback - Paytm", amounts: [30, 50, 80, 120, 200], frequency: 0.8 },
      { title: "UPI Received - Friends", amounts: [100, 200, 300, 500, 800], frequency: 0.9 },
      { title: "Scholarship", amounts: [5000, 8000, 10000], frequency: 0.15 },
      { title: "Contest Prize", amounts: [2000, 5000, 10000], frequency: 0.1 },
    ]
  },

  "sahana@fintrack.com": {
    name: "Sahana",
    persona: "Entrepreneur - Co-founder of a D2C Startup in Bangalore",
    spending: {
      Food: {
        merchants: ["Zomato", "Swiggy Instamart", "Fresh Menu", "Mainland China", "Social", "The Fatty Bao", "Smoke House Deli", "Client Dinner - Taj", "Team Lunch"],
        amounts: [350, 600, 900, 1400, 2000, 3000, 4500, 8000, 12000],
        frequency: 16,
      },
      Transport: {
        merchants: ["Uber Premier", "Ola Outstation", "IndiGo Business", "Air India", "Rapido", "Ola Electric", "Airport Cab"],
        amounts: [200, 450, 800, 1500, 4000, 8500, 15000, 22000],
        frequency: 10,
      },
      Shopping: {
        merchants: ["Apple Store", "Croma", "Amazon Business", "Reliance Digital", "Nykaa Luxe", "Sephora", "Tata Cliq Luxury", "IKEA", "Office Supplies"],
        amounts: [999, 2500, 5000, 9999, 18000, 35000, 55000, 89000],
        frequency: 8,
      },
      Entertainment: {
        merchants: ["Netflix 4K", "Apple TV+", "Hotstar VIP", "BookMyShow Premium", "Hard Rock Cafe", "Impresario", "Team Outing"],
        amounts: [299, 699, 1500, 3000, 5000, 8000, 15000],
        frequency: 6,
      },
      Health: {
        merchants: ["Apollo Hospital", "Manipal Health", "Cult.fit Premium", "HealthifyMe", "Yoga Studio", "Nutritionist"],
        amounts: [500, 1200, 2500, 4500, 8000, 15000],
        frequency: 5,
      },
      Utilities: {
        merchants: ["BESCOM", "Jio Fiber Max", "Airtel Business", "Piped Gas", "Office Internet", "Cloud Services - AWS"],
        amounts: [800, 1500, 2500, 4000, 8000, 15000],
        frequency: 6,
      },
      Rent: {
        merchants: ["Apartment Rent - Koramangala"],
        amounts: [28000],
        frequency: 1,
      },
      Subscriptions: {
        merchants: ["Adobe Suite", "Microsoft 365 Business", "Slack Pro", "Zoom Business", "Notion Team", "Figma Pro", "HubSpot", "Canva Teams"],
        amounts: [499, 999, 1500, 2000, 2999, 4999, 8999],
        frequency: 8,
      },
      Education: {
        merchants: ["Coursera for Business", "Harvard Online", "LinkedIn Learning", "Industry Conference", "Masterclass", "Business Books"],
        amounts: [1500, 3000, 5000, 8000, 15000, 25000],
        frequency: 3,
      },
    },
    credits: [
      { title: "Startup Salary", amounts: [55000, 58000, 62000, 65000, 68000, 70000], frequency: 1 },
      { title: "Client Payment - Project", amounts: [25000, 35000, 50000, 75000, 100000], frequency: 0.8 },
      { title: "Investor Reimbursement", amounts: [15000, 25000, 40000], frequency: 0.3 },
      { title: "Consulting Fee", amounts: [20000, 30000, 45000, 60000], frequency: 0.4 },
      { title: "Cashback - Amex Platinum", amounts: [800, 1500, 2500, 4000], frequency: 0.8 },
      { title: "Rent Income - Property", amounts: [18000], frequency: 1 },
      { title: "Dividend - Zerodha", amounts: [2000, 3500, 5000, 8000, 12000], frequency: 0.4 },
      { title: "Angel Investment Return", amounts: [50000, 80000, 120000], frequency: 0.1 },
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
      const count = Math.max(1, cat.frequency + Math.floor(Math.random() * 3) - 1);
      for (let i = 0; i < count; i++) {
        expenses.push({
          user: user._id,
          title: `${randItem(cat.merchants)} payment`,
          amount: randItem(cat.amounts),
          category,
          type: "debit",
          merchant: randItem(cat.merchants),
          date: randDate(month),
        });
      }
    });

    profile.credits.forEach(src => {
      const roll = Math.random();
      if (roll < (src.frequency || 0.5)) {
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
    });
  }

  await Expense.insertMany(expenses);
  console.log(`Added ${expenses.length} transactions for ${profile.name} (${profile.persona})`);

  const now = new Date();
  const budgets = categories.map(cat => {
    const cat_data = profile.spending[cat];
    const avgAmount = cat_data.amounts.reduce((a,b) => a+b, 0) / cat_data.amounts.length;
    const limit = Math.round(avgAmount * cat_data.frequency * 1.15 / 100) * 100;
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
  console.log("\nAll done! Realistic persona-based data seeded!");
  console.log("Alice = Working Professional | Noor = Student | Sahana = Entrepreneur");
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
