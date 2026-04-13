# 产房日记 - AI互动文字RPG

> 一个实习助产士的180天成长故事

## 📖 关于

《产房日记》是一款**AI驱动的文字RPG游戏**，玩家扮演一名刚进入产科实习的助产士专业学生，在180天的轮转中经历学习、成长、抉择。

**核心特色：**
- 🤖 **AI动态剧情**：每次游玩的剧情、事件、NPC反应都不同
- 👥 **智能NPC系统**：AI扮演导师、同事、孕产妇，与你实时对话
- 📊 **属性养成**：知识/技能/情绪/抗压/沟通 五维成长体系
- 🎭 **多结局路线**：你的每个选择都会影响最终结局
- ⚕️ **专业科普**：融入真实的产科知识

## 🚀 快速开始

### 方式一：直接打开（推荐）

1. 确保已安装 Node.js（或直接用浏览器）
2. 双击 `index.html` 或在浏览器中打开即可运行
3. 首次进入需在设置中填入硅基流动 API Key

### 方式二：本地服务器（推荐用于开发）

```bash
# 使用 Python
python -m http.server 8080

# 使用 Node.js
npx serve .

# 使用 PHP
php -S localhost:8080
```

然后访问 `http://localhost:8080`

## ⚙️ 配置说明

### API 设置

游戏使用 **硅基流动 (SiliconFlow)** API 来驱动 AI 剧情生成：

1. 注册账号：https://cloud.siliconflow.cn/
2. 获取 API Key
3. 在游戏「设置」页面中填入 API Key
4. 选择模型（推荐 DeepSeek-V3）

**模型推荐：**
| 模型 | 特点 | 适用场景 |
|------|------|----------|
| DeepSeek-V3 | 性价比高、响应快 | 日常使用 |
| DeepSeek-R1 | 推理能力强 | 复杂剧情 |
| Qwen 2.5 72B | 中文优秀 | 对话密集场景 |
| GLM-4 9B | 轻量快速 | 测试调试 |

### 免费额度

硅基流动新用户有免费额度，足够完成多次完整游戏流程。

## 📁 项目结构

```
产房日记/
├── index.html          # 主入口文件
├── css/
│   └── style.css       # 游戏样式（暗色医疗主题）
├── js/
│   ├── game-engine.js  # 游戏引擎（属性/存档/状态管理）
│   ├── ai-npc.js       # AI NPC系统（硅基流动API对接）
│   ├── story.js        # 剧情数据（NPC/场景/事件定义）
│   ├── ui.js           # UI渲染与交互控制
│   └── app.js          # 主应用逻辑（Alpine.js数据驱动）
└── README.md           # 项目文档（本文件）
```

## 🎮 游戏系统

### 属性系统

| 属性 | 图标 | 说明 |
|------|------|------|
| 专业知识 | 📚 | 产科理论储备 |
| 操作技能 | 💪 | 实际操作能力 |
| 情绪管理 | ❤️ | 应对压力的能力 |
| 抗压能力 | 🛡️ | 紧急情况下的镇定程度 |
| 沟通能力 | 💬 | 与患者及家属的沟通技巧 |

### 游戏阶段

1. **岗前培训** (第1-7天)：熟悉环境、认识团队
2. **早期实习** (第8-30天)：基础操作、首次夜班
3. **中期成长** (第31-90天)：独立处理病例、建立信任
4. **独立值班** (第91-150天)：应对复杂情况、伦理困境
5. **毕业考核** (第151-180天)：最终考核、多结局判定

### 结局类型

根据属性、关系和统计数据综合评定：
- ✨ **星光助产士**（完美结局）
- 🌟 **合格助产士**（良好结局）
- 📝 **仍在路上**（普通结局）
- 💔 **遗憾离场**（遗憾结局）
- 特殊隐藏结局（待发现）

## 🔧 技术栈

- **前端框架**：Alpine.js（轻量级响应式）
- **CSS 框架**：Tailwind CSS（CDN 引入）
- **AI 后端**：SiliconFlow API（支持多模型）
- **数据持久化**：localStorage（本地存档）
- **部署方式**：纯静态文件（可部署到任何静态托管服务）

## 🛠️ 开发指南

### 本地开发

```bash
# 克隆项目后
cd 产房日记

# 启动本地服务器
npx serve .

# 或使用 VS Code Live Server 插件
```

### 自定义内容

#### 添加新 NPC

编辑 `js/story.js` 中的 `StoryData.NPCS` 数组：

```javascript
{
    id: 'unique_id',
    name: '角色名',
    avatar: '👤',
    role: '角色定位',
    desc: '角色描述',
    personality: '性格特点',
    initialRelation: 50,  // 初始关系值
    dialogStyle: 'warm'   // warm/serious/cold/normal
}
```

#### 添加预设场景

编辑 `js/story.js` 中的 `StoryData.SCENE_TEMPLATES` 对象：

```javascript
my_new_scene: {
    id: 'my_new_scene',
    title: '场景标题',
    icon: '📍',
    location: 'ward',     // ward/delivery/office/rest
    time: '10:00',
    phase: 'early',
    type: 'story',        // story/event/milestone/crisis/finale
    content: `场景描述文本...`,
    choices: [
        { text: '选项A', attrChange: { skill: 5 }, next: 'next_scene' }
    ]
}
```

#### 调整 AI 行为

修改 `js/ai-npc.js` 中的提示词模板：
- `buildSystemPrompt()`：调整 AI 的世界观和人设
- `buildUserMessage()`：调整输入格式
- `config.temperature`：控制创造性（越高越随机）

## 📱 部署

### GitHub Pages

1. 将项目推送到 GitHub 仓库
2. Settings → Pages → Source 选择 main 分支
3. 访问生成的 URL

### Vercel / Netlify

导入项目目录即可自动部署，零配置。

### 微信小程序转换

本项目架构设计时考虑了后续转换为微信小程序的可能性。核心逻辑可以复用，UI层需要用小程序组件重写。

## 📄 许可证

MIT License - 可自由使用、修改、分发

## 🙏 致谢

- **硅基流动 (SiliconFlow)**：提供 AI API 支持
- **Alpine.js**：轻量级前端框架
- **Tailwind CSS**：原子化 CSS 框架
- 所有为产科事业奉献的医护人员 💗

---

*每一个生命的到来，都值得被温柔以待。*
