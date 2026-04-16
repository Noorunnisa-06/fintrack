module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'fintrack_secret',
  JWT_EXPIRE: '7d',
  PORT: process.env.PORT || 5000,
};