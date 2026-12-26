# 孔振 · KONG ZHEN — 个人能力展示站

> 网络安全 & AI 安全开发工程师 · CAISP · 哈工大软件工程硕士  
> **AI for Security · 白盒静态分析 · 攻防架构 · 车规合规**

在线访问：**https://kongzhenhit-code.github.io/**

---

## 这个页面有多「炫酷」

- **黑客风启动终端**：首屏终端自动 `ssh` + `neofetch --profile` 逐字输出个人档案；鼠标划过背景时，Canvas 粒子网络会与指针连线。
- **可交互的真实终端**：页面底部「06 终端」支持输入 `help` / `whoami` / `skills` / `projects` / `cve` / `awards` / `timeline` / `contact` / `matrix` / `sudo` 等命令，带历史记录（↑ ↓）与快捷命令按钮。
- **Matrix 代码雨彩蛋**：在交互终端输入 `matrix` 即可切换全屏代码雨。
- **能力雷达**：SVG 六维雷达图（AI for Security / 白盒静态分析 / 安全工具工程 / 渗透与攻防 / 安全架构与合规 / 车联网与 IoT），滚动到视口时动画展开。
- **项目矩阵**：9 个重点战役卡片，可按 AI 安全 / 白盒分析 / 渗透攻防 / 合规架构 / 安全工程 / 开源 实时筛选。
- **CVE 墙**：8 项 CVE 编号一键复制；华为体系荣誉、项目战功、竞赛与社区荣誉墙 + 认证卡。
- **职业时间线**：哈工大 → Opera → 腾讯 → 国家电网 → 京东 → 华为，交错发光时间轴。
- **细节**：故障文字（Glitch）、渐变光晕、网格 + 噪点 + 扫描线、环形光标、滚动进度条、卡片聚光、数字滚动、跑马灯。
- **工程底线**：零框架、零外部依赖（不加载任何 CDN / 字体 / 图片），纯手写 HTML + CSS + JS；响应式适配手机；支持 `prefers-reduced-motion` 降级；JS 异常时 4.5s 自动回退为全量可见；键盘可操作。

## 文件结构

```
.
├── index.html    # 全部页面结构与内容（语义化 HTML + JSON-LD）
├── style.css     # 全部视觉、动画与响应式样式
├── app.js        # 粒子背景、雷达、打字机、终端、筛选、代码雨等全部交互
├── .nojekyll     # 跳过 Jekyll 处理，直接静态发布
└── README.md
```

## 本地预览

直接双击 `index.html` 即可（无构建、无依赖）；或：

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## 部署

仓库 `main` 分支即 GitHub Pages 发布源，推送后自动构建，无需 Actions：

```bash
git add .
git commit -m "feat: update portfolio"
git push origin main
```

## 修改指南

- 文案 / 项目 / 荣誉：直接改 `index.html` 对应区块。
- 终端命令 / 技能值 / 雷达数值：改 `app.js` 中的 `skills`、`cmds`、`initRadar()` 数据。
- 主题色：改 `style.css` 顶部 `:root` 变量（`--cyan` / `--violet` / `--green` / `--pink` / `--bg`）。

## 内容来源

依据简历《网络安全&AI安全开发工程师》整理 —— 孔振。

- GitHub：[@hatface](https://github.com/hatface) · [@kongzhenhit-code](https://github.com/kongzhenhit-code)
- Gitee：[@flycat](https://gitee.com/flycat) · 开源 AI 白盒审计助手 [秋夜海棠](https://gitee.com/flycat/qiuyehaitang)
- 博客：[my.oschina.net/u/812640](https://my.oschina.net/u/812640)