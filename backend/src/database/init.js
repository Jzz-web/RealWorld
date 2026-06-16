const { initDB } = require('./db');

async function main() {
  try {
    await initDB();
    console.log('✅ Database initialized successfully!');
    console.log('💾 Using lowdb (纯JSON文件存储，零编译)');
    console.log('📄 Database file: db.json');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

main();
