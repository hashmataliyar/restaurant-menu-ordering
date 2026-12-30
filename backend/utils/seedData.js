const bcrypt = require("bcryptjs");
const User = require("../models/User");
const MenuItem = require("../models/MenuItem");

// Dummy data only, for the assignment demo. Never use real customer data here.
const dishes = [
  ["Zinger Burger","Crispy chicken fillet, lettuce and house sauce",450,"Burgers","https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800",true],
  ["Chicken Burger","Grilled chicken with cheese and fresh salad",380,"Burgers","https://images.unsplash.com/photo-1550547660-d9450f859349?w=800",true],
  ["Chicken Tikka Pizza","Chicken tikka, onions, capsicum and mozzarella",999,"Pizza","https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",true],
  ["Pepperoni Pizza","Loaded pepperoni and mozzarella cheese",1199,"Pizza","https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800",true],
  ["Chicken Biryani","Fragrant rice with chicken and raita",350,"Desi","https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800",true],
  ["Chicken Karahi","Desi ghee karahi, serves 2-3",1450,"Desi","https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800",true],
  ["Loaded Fries","Cheese sauce, chicken chunks and jalapenos",399,"Sides","https://images.unsplash.com/photo-1585109649139-366815a0d713?w=800",true],
  ["Crispy Wings (6 pc)","Spicy crispy wings with dip",449,"Sides","https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=800",false],
  ["Mint Margarita","Fresh mint, lemon and soda",199,"Drinks","https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800",true],
  ["Cold Drink 345ml","Chilled soft drink can",120,"Drinks","https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=800",true]
].map(([name,description,price,category,imageUrl,isAvailable]) => ({name,description,price,category,imageUrl,isAvailable}));

const testAccounts = [
  { name: "Test Staff", email: "staff@example.com", password: "Staff1234", role: "staff" },
  { name: "Test Customer", email: "customer@example.com", password: "Customer1234", role: "customer" }
];

// Fills the dummy menu + test accounts.
// onlyIfEmpty=true (used by AUTO_SEED on deploy): does nothing when the menu
// already has dishes, so staff edits are never overwritten on a restart.
async function seedDatabase({ onlyIfEmpty = false } = {}) {
  if (onlyIfEmpty && (await MenuItem.countDocuments()) > 0) {
    console.log("AUTO_SEED: menu already has dishes, skipping dummy data");
    return false;
  }
  for (const d of dishes) await MenuItem.updateOne({ name: d.name }, { $set: d }, { upsert: true });
  for (const a of testAccounts) {
    if (!(await User.findOne({ email: a.email })))
      await User.create({ ...a, password: await bcrypt.hash(a.password, 10) });
  }
  console.log("Seed complete: dummy menu + test staff/customer accounts ready");
  return true;
}

module.exports = { dishes, testAccounts, seedDatabase };
