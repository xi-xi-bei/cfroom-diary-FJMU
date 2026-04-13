# 《产房日记》GitHub Pages 一键部署指南

> 3 步上线，免费托管，嵌入微信公众号。

---

## ⚡ 快速部署（3 分钟）

### 第 1 步：推到 GitHub

```bash
cd c:\Users\65231\WorkBuddy\20260413151737

# 初始化 Git（如果还没做过）
git init
git add index.html GAME_GUIDE.md DEPLOY.md README.md css/ js/
git commit -m "产房日记 H5 版 - GitHub Pages 部署"
```

### 第 2 步：创建 GitHub 仓库

两种方式：

**方式 A：用 GitHub CLI（已安装的话）**
```bash
gh repo create cfroom-diary --public --source=. --push
```

**方式 B：手动操作**
1. 打开 [github.com/new](https://github.com/new)
2. Repository name: `cfroom-diary`
3. 选 **Public**
4. **不要**勾选 Add README（我们已有文件）
5. 点 Create repository
6. 复制推送命令执行：
```bash
git remote add origin https://github.com/你的用户名/cfroom-diary.git
git branch -M main
git push -u origin main
```

### 第 3 步：开启 GitHub Pages

1. 打开仓库 → **Settings**
2. 左侧菜单找 **Pages**
3. Source 选 **Deploy from a branch**
   - Branch: `main` / root `/`
4. 点 **Save**

等待 ~30 秒，刷新页面，看到：
> **🎉 Your site is ready at https://你的用户名.github.io/cfroom-diary/**

点开就能玩了！

---

## 📱 接入微信公众号

### 1. 配置 JS 安全域名

登录[微信公众平台](https://mp.weixin.qq.com/)：

```
设置与开发 → 公众号设置 → 功能设置 → JS接口安全域名 → 添加
→ 填入: 你的用户名.github.io
```

⚠️ 要求 **HTTPS** — GitHub Pages 默认就是 HTTPS ✅

### 2. 设置公众号菜单

```
内容与互动 → 自定义菜单 → 添加菜单

菜单名称: 🎮 开始游戏
跳转网页: https://你的用户名.github.io/cfroom-diary/
```

### 3. （可选）配置微信分享卡片

在 `index.html` 中搜索 `WX_CONFIG`，填入公众号 AppID 和签名参数。

> 如果不需要自定义分享卡片，**这步可以跳过**。微信会自动抓取标题和描述。

---

## 🔧 部署后修改 API Key

如果以后要换 Key：

1. 编辑仓库中的 `index.html`
2. 搜索 `AI_API_KEY = 'sk-wdlu...`
3. 替换成新 Key
4. commit + push
5. GitHub Pages 自动重新部署（约 1 分钟）

---

## ⚠️ 注意事项

| 项目 | 说明 |
|------|------|
| API Key | 会出现在源码中（浏览器 F12 可见）。个人项目/小范围分享够用；如果需要隐藏 Key，参考 DEPLOY.md 的 Vercel 方案 |
| 费用 | **全免费**：GitHub Pages 免费 + 硅基流动 API 有免费额度 |
| 域名 | 默认 `xxx.github.io`。可绑定自定义域名 |
| 流量 | GitHub Pages 100GB 带宽/月，足够几千人玩 |
| HTTPS | 自动支持，无需额外配置 |

---

## 绑定自定义域名（可选）

如果你有自己的域名（如 `game.yourdomain.com`）：

1. 在域名 DNS 添加 CNAME 记录：
   ```
   game → 你的用户名.github.io.
   ```
2. 仓库根目录创建 `CNAME` 文件（内容为 `game.yourdomain.com`）
3. GitHub Pages Settings → Custom domain 填入
4. 等 SSL 证书自动生成（~10 分钟）

---

*部署遇到问题？检查：*
- *仓库是否 Public？Pages 不支持 Private 仓库的免费版*
- *index.html 是否在仓库根目录？*
- *Settings → Pages 是否显示绿色勾？*
