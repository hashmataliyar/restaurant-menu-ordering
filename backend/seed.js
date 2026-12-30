require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { seedDatabase } = require("./utils/seedData");
// Dummy data only. Run once: npm run seed  (safe to run again; it will not duplicate)
// On Render you can skip this command: set AUTO_SEED=true and the backend
// fills the dummy menu itself the first time it starts with an empty menu.
async function seed() {
  await connectDB();
  await seedDatabase();
  await mongoose.disconnect();
}
seed().catch(async e => { console.error(e); await mongoose.disconnect(); process.exit(1); });
