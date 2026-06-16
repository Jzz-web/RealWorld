const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');

// 数据库文件路径
const dbPath = path.join(__dirname, '../../db.json');

// 默认数据结构
const defaultData = {
  users: [],
  articles: [],
  comments: [],
  favorites: [],
  follows: [],
  tags: [],
  articleTags: []
};

// 创建数据库实例
const adapter = new JSONFile(dbPath);
const db = new Low(adapter, defaultData);

// 初始化数据库
async function initDB() {
  console.log('[DB] 初始化数据库...');
  await db.read();
  db.data ||= defaultData;
  await db.write();
  console.log('[DB] 数据库初始化完成');
}

// 获取下一个ID
function getNextId(collection) {
  if (!db.data[collection] || db.data[collection].length === 0) {
    return 1;
  }
  return Math.max(...db.data[collection].map(item => item.id)) + 1;
}

// 获取当前时间ISO格式
function now() {
  return new Date().toISOString();
}

module.exports = {
  db,
  initDB,
  getNextId,
  now
};
