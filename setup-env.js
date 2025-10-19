import { writeFileSync } from 'fs';
import { join } from 'path';

console.log('🔧 BoltBoard Environment Setup');
console.log('================================\n');

console.log('Choose your MongoDB setup:');
console.log('1. MongoDB Atlas (Cloud - Recommended)');
console.log('2. Local MongoDB (Requires installation)');
console.log('');

// For now, let's set up with a placeholder that the user can update
const envContent = `# MongoDB Configuration
# Replace with your MongoDB Atlas connection string
# Get it from: https://www.mongodb.com/atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB=boltboard

# Google Gemini API (Already configured)
GEMINI_API_KEY=AIzaSyAmlnsmlHPkP8C0swbLuWMFGr86eAR8x50

# Server Configuration
PORT=3001
`;

const envPath = join(process.cwd(), 'server', '.env');

try {
  writeFileSync(envPath, envContent);
  console.log('✅ Created server/.env file');
  console.log('');
  console.log('📝 Next steps:');
  console.log('1. Go to https://www.mongodb.com/atlas');
  console.log('2. Create a free account and cluster');
  console.log('3. Get your connection string');
  console.log('4. Update MONGODB_URI in server/.env');
  console.log('5. Run: npm run test:db');
  console.log('');
  console.log('🚀 Or use the quick start script: npm run quick-start');
} catch (error) {
  console.error('❌ Error creating .env file:', error.message);
  console.log('');
  console.log('📝 Manual setup:');
  console.log('1. Create server/.env file');
  console.log('2. Add the environment variables from SETUP.md');
}
