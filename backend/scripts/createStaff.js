require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Customer = require('../models/Customer');

const ALLOWED_ROLES = ['agent', 'admin', 'customer'];

async function main() {
  const [, , emailArg, passwordArg, roleArg = 'agent', nameArg] = process.argv;

  if (!emailArg || !passwordArg) {
    console.error(
      'Usage: node scripts/createStaff.js <email> <password> [agent|admin|customer] [name]'
    );
    process.exit(1);
  }

  if (!ALLOWED_ROLES.includes(roleArg)) {
    console.error(`Role must be one of: ${ALLOWED_ROLES.join(', ')}`);
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  const email = emailArg.trim().toLowerCase();
  const hashedPassword = await bcrypt.hash(passwordArg, 10);
  const name = nameArg || `${roleArg.charAt(0).toUpperCase() + roleArg.slice(1)} User`;

  const user = await Customer.findOneAndUpdate(
    { email },
    {
      name,
      email,
      password: hashedPassword,
      role: roleArg,
    },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );

  console.log(`Saved ${user.role} account directly in MongoDB:`, {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  });

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Failed to create user:', err.message);
  process.exit(1);
});

