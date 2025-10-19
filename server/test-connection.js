import { MongoClient } from 'mongodb';

async function testConnection() {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const MONGODB_DB = process.env.MONGODB_DB || 'boltboard';

  try {
    console.log('Testing MongoDB connection...');
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    
    const db = client.db(MONGODB_DB);
    
    // Test basic operations
    const collections = await db.listCollections().toArray();
    console.log('✅ Connected to MongoDB successfully!');
    console.log(`📊 Database: ${MONGODB_DB}`);
    console.log(`📁 Collections: ${collections.length}`);
    
    // Create collections if they don't exist
    const requiredCollections = ['projects', 'tasks', 'ai_summaries'];
    
    for (const collectionName of requiredCollections) {
      const exists = collections.some(col => col.name === collectionName);
      if (!exists) {
        await db.createCollection(collectionName);
        console.log(`✅ Created collection: ${collectionName}`);
      } else {
        console.log(`✅ Collection exists: ${collectionName}`);
      }
    }
    
    await client.close();
    console.log('✅ Connection test completed successfully!');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Make sure MongoDB is running');
    console.log('2. Check your MONGODB_URI in the .env file');
    console.log('3. For local MongoDB: mongodb://localhost:27017');
    console.log('4. For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/');
    process.exit(1);
  }
}

testConnection();
