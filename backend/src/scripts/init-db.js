const bcrypt = require('bcryptjs');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');

const dbPath = path.join(__dirname, '../../db.json');

const defaultData = {
  users: [],
  articles: [],
  tags: [],
  articleTags: [],
  comments: [],
  favorites: [],
  follows: []
};

const adapter = new JSONFile(dbPath);
const db = new Low(adapter, defaultData);

// 示例用户数据
const users = [
  {
    id: 1,
    username: 'alice',
    email: 'alice@example.com',
    password: bcrypt.hashSync('password123', 10),
    bio: 'Full-stack developer passionate about React and Node.js',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    username: 'bob',
    email: 'bob@example.com',
    password: bcrypt.hashSync('password123', 10),
    bio: 'Frontend engineer | Vue.js enthusiast',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    username: 'charlie',
    email: 'charlie@example.com',
    password: bcrypt.hashSync('password123', 10),
    bio: 'Backend developer | Building APIs with Express',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
    created_at: new Date().toISOString()
  },
  {
    id: 4,
    username: 'diana',
    email: 'diana@example.com',
    password: bcrypt.hashSync('password123', 10),
    bio: 'DevOps engineer | Cloud architecture specialist',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diana',
    created_at: new Date().toISOString()
  }
];

// 示例文章数据
const articles = [
  {
    id: 1,
    slug: 'getting-started-with-react-123abc',
    title: 'Getting Started with React',
    description: 'A beginner-friendly guide to building your first React application',
    body: 'React is a powerful JavaScript library for building user interfaces. In this comprehensive guide, we will walk through the fundamentals of React including components, props, state, and hooks. By the end of this tutorial, you will have a solid understanding of how to build modern web applications with React.\n\nFirst, let\'s start by setting up our development environment. You will need Node.js installed on your machine. Then we can use Create React App to bootstrap our project quickly.\n\nComponents are the building blocks of React applications. Each component is a self-contained piece of UI that can be reused throughout your application. Props allow data to flow from parent to child components, while state manages data that can change over time.',
    author_id: 1,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 2,
    slug: 'mastering-javascript-async-await-456def',
    title: 'Mastering JavaScript Async/Await',
    description: 'Understanding asynchronous programming in modern JavaScript',
    body: 'Async/await is syntactic sugar built on top of Promises that makes asynchronous code look and behave more like synchronous code. This makes it easier to read and maintain.\n\nThe async keyword before a function declaration makes the function return a Promise. The await keyword can only be used inside async functions and pauses execution until the Promise resolves.\n\nError handling with try/catch blocks becomes straightforward with async/await, making your code more robust and easier to debug.',
    author_id: 2,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 3,
    slug: 'building-rest-apis-with-express-789ghi',
    title: 'Building REST APIs with Express.js',
    description: 'Complete guide to creating robust RESTful APIs using Node.js and Express',
    body: 'Express.js is the most popular Node.js web framework for building web applications and APIs. Its minimalist design allows developers to structure applications according to their needs.\n\nIn this article, we cover routing, middleware, error handling, and best practices for API design. We also explore authentication strategies and database integration patterns.\n\nProper RESTful API design includes using appropriate HTTP methods, status codes, and resource naming conventions. Following these standards ensures your API is intuitive for developers to consume.',
    author_id: 3,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 4,
    slug: 'css-grid-vs-flexbox-comparison-jkl012',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    description: 'A practical comparison of CSS Grid and Flexbox layout systems',
    body: 'CSS Grid and Flexbox are both powerful layout systems, but they excel in different scenarios. Understanding when to use each will make you a more effective frontend developer.\n\nFlexbox is designed for one-dimensional layouts - either a row OR a column. It excels at distributing space among items in a container and aligning content.\n\nCSS Grid is designed for two-dimensional layouts - rows AND columns simultaneously. It perfect for overall page layouts and complex grid-based designs.\n\nThe best approach is often to use both: Grid for the overall page layout and Flexbox for components within grid cells.',
    author_id: 1,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 5,
    slug: 'introduction-to-typescript-mno345',
    title: 'Introduction to TypeScript for JavaScript Developers',
    description: 'Why TypeScript matters and how to get started',
    body: 'TypeScript adds optional static typing to JavaScript, catching errors at compile time rather than runtime. It also provides excellent IDE support with autocompletion and refactoring tools.\n\nThe learning curve is gentle for JavaScript developers since TypeScript is a superset of JavaScript. Any valid JavaScript is valid TypeScript.\n\nTypeScript interfaces define contracts in your code and provide clear documentation. This becomes invaluable as projects scale and team sizes grow.',
    author_id: 2,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 6,
    slug: 'docker-for-developers-pqr678',
    title: 'Docker for Frontend Developers',
    description: 'A practical guide to containerizing your frontend applications',
    body: 'Docker containers ensure consistent environments from development to production. No more "it works on my machine" problems!\n\nThis guide covers creating Dockerfiles for React, Vue, and Angular applications, optimizing image sizes, and using multi-stage builds for production.\n\nDocker Compose allows you to define and run multi-container applications, making it easy to run your entire stack locally with a single command.',
    author_id: 4,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: 7,
    slug: 'state-management-react-redux-context-stu901',
    title: 'React State Management: Redux vs Context API',
    description: 'Comparing popular state management solutions for React applications',
    body: 'Choosing the right state management solution depends on your application complexity and team preferences.\n\nRedux provides a single source of truth with predictable state updates through actions and reducers. It excels in large applications with complex state interactions.\n\nContext API is built into React and is perfect for simpler state sharing needs without the boilerplate. Combined with useReducer, it can handle many use cases previously requiring Redux.\n\nConsider your team size, application complexity, and maintenance requirements when making your choice.',
    author_id: 1,
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 8).toISOString()
  },
  {
    id: 8,
    slug: 'modern-javascript-features-es2024-vwx234',
    title: 'Modern JavaScript Features You Should Know (ES2024)',
    description: 'Exploring the latest JavaScript features and how to use them',
    body: 'JavaScript continues to evolve with new features added annually. Staying current makes your code more expressive and efficient.\n\nES2024 introduces Promise.withResolvers(), Array grouping, and improved RegExp features. These build on previous additions like optional chaining and nullish coalescing.\n\nUnderstanding these features will make you a more effective developer and improve code readability across your projects.',
    author_id: 2,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 9,
    slug: 'web-performance-optimization-guide-yzab56',
    title: 'Web Performance Optimization: A Complete Guide',
    description: 'Essential techniques for making your websites fast and responsive',
    body: 'Web performance directly impacts user experience and business metrics. Every second counts!\n\nKey optimization areas include: image optimization, code splitting, lazy loading, caching strategies, and reducing JavaScript execution time.\n\nLighthouse and Web Vitals provide objective metrics to measure and track improvements. Setting performance budgets helps maintain speed as features are added.',
    author_id: 3,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 10,
    slug: 'git-workflow-best-practices-cde789',
    title: 'Git Workflow Best Practices for Teams',
    description: 'Establishing effective Git workflows for collaborative development',
    body: 'A well-defined Git workflow enables smooth collaboration and reduces merge conflicts. This article covers branching strategies, commit conventions, and code review processes.\n\nFeature branching keeps main stable while allowing parallel development. Pull requests facilitate code review and knowledge sharing.\n\nConventional Commits provide a standardized format for commit messages, enabling automated changelogs and versioning.',
    author_id: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 11,
    slug: 'nodejs-performance-tips-fgh012',
    title: 'Node.js Performance Optimization Tips',
    description: 'Essential techniques to speed up your Node.js applications',
    body: 'Performance optimization in Node.js involves understanding the event loop, proper memory management, and efficient I/O operations.\n\nKey strategies include: using async I/O, implementing caching, optimizing database queries, and leveraging clustering for multi-core systems.\n\nProfiling tools like Clinic.js help identify bottlenecks. Always measure before optimizing!',
    author_id: 3,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 12,
    slug: 'responsive-design-best-practices-ijk345',
    title: 'Responsive Design Best Practices in 2024',
    description: 'Modern approaches to building responsive web applications',
    body: 'Responsive design ensures your application works well across all device sizes. Modern CSS makes this easier than ever.\n\nMobile-first design starts with the smallest screen and enhances for larger displays. CSS Grid and Flexbox provide powerful layout capabilities.\n\nContainer queries and responsive typography with clamp() are the latest tools in your responsive design toolkit.',
    author_id: 1,
    created_at: new Date(Date.now() - 1800000).toISOString(),
    updated_at: new Date(Date.now() - 1800000).toISOString()
  }
];

// 标签数据
const tags = [
  { id: 1, name: 'javascript' },
  { id: 2, name: 'react' },
  { id: 3, name: 'nodejs' },
  { id: 4, name: 'express' },
  { id: 5, name: 'css' },
  { id: 6, name: 'typescript' },
  { id: 7, name: 'docker' },
  { id: 8, name: 'redux' },
  { id: 9, name: 'git' },
  { id: 10, name: 'performance' },
  { id: 11, name: 'webdev' },
  { id: 12, name: 'beginners' }
];

// 文章-标签关联
const articleTags = [
  { id: 1, article_id: 1, tag_id: 2 },
  { id: 2, article_id: 1, tag_id: 1 },
  { id: 3, article_id: 1, tag_id: 12 },
  { id: 4, article_id: 2, tag_id: 1 },
  { id: 5, article_id: 3, tag_id: 3 },
  { id: 6, article_id: 3, tag_id: 4 },
  { id: 7, article_id: 4, tag_id: 5 },
  { id: 8, article_id: 4, tag_id: 11 },
  { id: 9, article_id: 5, tag_id: 6 },
  { id: 10, article_id: 5, tag_id: 1 },
  { id: 11, article_id: 6, tag_id: 7 },
  { id: 12, article_id: 6, tag_id: 11 },
  { id: 13, article_id: 7, tag_id: 2 },
  { id: 14, article_id: 7, tag_id: 8 },
  { id: 15, article_id: 8, tag_id: 1 },
  { id: 16, article_id: 9, tag_id: 10 },
  { id: 17, article_id: 9, tag_id: 11 },
  { id: 18, article_id: 10, tag_id: 9 },
  { id: 19, article_id: 11, tag_id: 3 },
  { id: 20, article_id: 11, tag_id: 10 },
  { id: 21, article_id: 12, tag_id: 5 },
  { id: 22, article_id: 12, tag_id: 11 }
];

// 示例评论
const comments = [
  {
    id: 1,
    body: 'Great introduction! This really helped me understand the basics.',
    article_id: 1,
    author_id: 2,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 2,
    body: 'Thanks for the clear explanation. Async/await finally makes sense!',
    article_id: 2,
    author_id: 1,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 3,
    body: 'Excellent guide. Would love to see a follow-up on authentication!',
    article_id: 3,
    author_id: 4,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 4,
    body: 'This comparison was exactly what I needed. Bookmarked!',
    article_id: 4,
    author_id: 3,
    created_at: new Date(Date.now() - 3600000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 10).toISOString()
  },
  {
    id: 5,
    body: 'TypeScript has been a game-changer for our team. Great article!',
    article_id: 5,
    author_id: 3,
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 6).toISOString()
  },
  {
    id: 6,
    body: 'Docker has saved us so many deployment headaches. Well written!',
    article_id: 6,
    author_id: 1,
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 7,
    body: 'Really helpful comparison. Context API works great for our small app.',
    article_id: 7,
    author_id: 4,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString()
  }
];

// 示例点赞
const favorites = [
  { id: 1, user_id: 2, article_id: 1, created_at: new Date().toISOString() },
  { id: 2, user_id: 3, article_id: 1, created_at: new Date().toISOString() },
  { id: 3, user_id: 4, article_id: 1, created_at: new Date().toISOString() },
  { id: 4, user_id: 1, article_id: 2, created_at: new Date().toISOString() },
  { id: 5, user_id: 3, article_id: 2, created_at: new Date().toISOString() },
  { id: 6, user_id: 2, article_id: 3, created_at: new Date().toISOString() },
  { id: 7, user_id: 4, article_id: 3, created_at: new Date().toISOString() },
  { id: 8, user_id: 1, article_id: 4, created_at: new Date().toISOString() },
  { id: 9, user_id: 2, article_id: 5, created_at: new Date().toISOString() },
  { id: 10, user_id: 3, article_id: 6, created_at: new Date().toISOString() }
];

async function initDatabase() {
  console.log('🚀 Initializing database with sample data...');
  
  db.data = {
    users,
    articles,
    tags,
    articleTags,
    comments,
    favorites,
    follows: []
  };
  
  await db.write();
  
  console.log('✅ Database initialized successfully!');
  console.log('');
  console.log('📊 Sample Data Summary:');
  console.log(`   - Users: ${users.length}`);
  console.log(`   - Articles: ${articles.length}`);
  console.log(`   - Tags: ${tags.length}`);
  console.log(`   - Comments: ${comments.length}`);
  console.log(`   - Favorites: ${favorites.length}`);
  console.log('');
  console.log('🔑 Demo Credentials:');
  console.log('   - Username: alice | Password: password123');
  console.log('   - Username: bob | Password: password123');
  console.log('   - Username: charlie | Password: password123');
  console.log('   - Username: diana | Password: password123');
  console.log('');
  console.log('🎉 Database ready! Start the server with: npm start');
}

initDatabase().catch(console.error);
