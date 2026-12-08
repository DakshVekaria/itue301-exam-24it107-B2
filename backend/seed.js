require('dotenv').config();

const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seedHubs() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  for (const hubData of HUBS) {
    await Hub.findOneAndUpdate({ name: hubData.name }, hubData, {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
    });
  }

  const allHubs = await Hub.find().sort({ name: 1 });
  console.log(`Seeded ${allHubs.length} hubs:`);
  allHubs.forEach((h) => {
    console.log(
      `- ${h.name} (${h.city}, ${h.pincode}) | isOperational: ${h.isOperational}`
    );
  });

  await mongoose.disconnect();
}

seedHubs().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});

