#!/usr/bin/env ts-node

import DatabaseSeeder from './seedDatabase';

async function main() {
  console.log('🐟 MatsyaSetu Database Seeder');
  console.log('==============================');
  console.log('');

  try {
    const seeder = new DatabaseSeeder();
    await seeder.seedAll();
    
    console.log('');
    console.log('✅ Database seeding completed successfully!');
    console.log('🎉 Your MatsyaSetu database is now ready with real fish species data!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Start your backend server: npm run dev');
    console.log('2. Start your frontend app: npm start');
    console.log('3. Access the API at: http://localhost:5000/api');
    console.log('');
    
  } catch (error) {
    console.error('');
    console.error('❌ Database seeding failed:');
    console.error(error);
    console.error('');
    console.error('Please check:');
    console.error('1. MongoDB is running');
    console.error('2. Database connection string is correct');
    console.error('3. data.json file exists in the project root');
    console.error('');
    process.exit(1);
  }
}

main();
