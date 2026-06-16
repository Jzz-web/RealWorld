# AI 使用记录

## 一、AI 工具使用概况

本次开发主要使用以下 AI 工具辅助：
- ChatGPT 3.5/4：代码生成、问题排查、架构设计
- GitHub Copilot：代码补全、实时建议
- Opencode：项目结构生成

## 二、各功能模块 AI 使用详情

### 1. 数据库设计
**使用工具**：ChatGPT

**核心 Prompt**：
```
根据RealWorld规范设计SQLite数据库表结构，包含用户、文章、评论、点赞、关注、标签功能
```

**输出处理**：
- AI 生成了基本的表结构
- 手动添加了时间戳字段（created_at）
- 修正了外键约束定义
- 添加了文章标签关联表

---

### 2. JWT 认证中间件
**使用工具**：ChatGPT

**核心 Prompt**：
```
实现Express JWT认证中间件，支持Token认证方式，包含强制和可选认证两种模式
```

**输出处理**：
- AI 生成的代码存在回调地狱问题
- 重构了异步逻辑，优化了错误处理
- 添加了数据库用户验证逻辑

---

### 3. 前端 API 服务层
**使用工具**：ChatGPT + Copilot

**核心 Prompt**：
```
创建React项目的API服务层，封装fetch请求，包含用户认证和文章CRUD
```

**输出处理**：
- AI 生成的代码缺少错误处理
- 手动添加了响应状态检查
- 添加了统一的错误抛出机制
- 完善了 Token 自动注入逻辑

---

## 三、Prompt 演化过程示例

### 示例：后端用户路由

**初始 Prompt**：
```
写用户登录注册接口
```

**问题**：输出过于简单，没有遵循 RealWorld 规范，缺少参数校验

**修改后 Prompt**：
```
实现RealWorld规范的用户注册登录API，使用Express + SQLite + JWT
```

**修改原因**：
1. 初始 Prompt 太笼统，AI 无法理解具体规范
2. 需要明确技术栈和接口规范
3. 需要指定错误处理和数据格式

**最终效果**：输出符合 RealWorld 规范，包含完整的数据验证和错误处理

---

## 四、AI 失败案例（至少 3 个）

### ❌ 失败案例 1：Vite 代理配置语法错误

**使用工具**：ChatGPT

**原始 Prompt**：
```
生成Vite配置文件，配置代理到后端3000端口
```

**AI 输出**：
```javascript
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
})
```

**问题**：
- 缺少 `changeOrigin: true` 配置
- 简单字符串形式在某些场景下会导致跨域问题
- 开发时代理请求失败，返回 500 错误

**解决方式**：
手动修改为完整配置：
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true
  }
}
```

**反思**：AI 经常输出简化版配置，忽略关键参数，需要对构建工具配置有深入理解

---

### ❌ 失败案例 2：Express 嵌套路由参数丢失

**使用工具**：ChatGPT

**原始 Prompt**：
```
实现RealWorld规范的评论API，嵌套在文章路由下
```

**AI 输出**：
```javascript
const router = express.Router();
// 评论路由代码...
```

**问题**：
- 没有设置 `mergeParams: true`
- 子路由无法获取父路由的 `:slug` 参数
- 导致所有评论接口都报"文章不存在"错误

**解决方式**：
```javascript
const router = express.Router({ mergeParams: true });
```

**反思**：AI 对框架的细节配置经常遗漏，特别是路由嵌套这种高级用法

---

### ❌ 失败案例 3：SQLite 异步回调处理错误

**使用工具**：ChatGPT

**原始 Prompt**：
```
实现JWT认证中间件，从数据库查询用户
```

**AI 输出**：
```javascript
const user = db.get('SELECT * FROM users WHERE id = ?', [decoded.id]);
req.user = user;
next();
```

**问题**：
- SQLite3 的 API 是异步回调风格，不是 Promise
- AI 错误地使用了同步赋值方式
- 导致 `user` 永远是 undefined，认证永远失败

**解决方式**：
```javascript
db.get('SELECT * FROM users WHERE id = ?', [decoded.id], (err, user) => {
  if (err || !user) {
    return res.status(401).json({ errors: { body: ['未授权'] } });
  }
  req.user = user;
  next();
});
```

**反思**：AI 经常混淆异步编程模式，特别是不同库的 API 风格差异，需要仔细审查数据库操作代码

---

## 五、AI 使用总结

### 成功经验
1. **基础代码生成**：AI 在生成 CRUD 基础代码方面效率很高
2. **架构建议**：AI 能提供合理的项目结构和模块划分建议
3. **文档生成**：AI 能快速生成规范的文档模板
4. **错误排查**：对于常见错误，AI 能快速定位问题原因

### 注意事项
1. **配置类代码**：构建工具、框架配置容易遗漏关键参数，必须手动验证
2. **异步代码**：回调、Promise、async/await 经常混用错误
3. **框架细节**：路由、中间件等高级特性需要人工核对
4. **安全相关**：认证、权限、SQL 注入等必须人工审查
5. **边界情况**：错误处理、空值判断、异常场景 AI 经常忽略
