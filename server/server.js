const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/budgets',  require('./routes/budgetRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/epics',    require('./routes/epicRoutes'));
app.use('/api/features', require('./routes/featureRoutes'));
app.use('/api/stories',  require('./routes/storyRoutes'));
app.use('/api/tasks',    require('./routes/taskRoutes'));
app.use('/api/foreign-accounts', require('./routes/foreignAccounts'));
app.use('/api/foreign-income',   require('./routes/foreignIncome'));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));