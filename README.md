# 孔振 · KONG ZHEN — 个人能力展示站

> 网络安全 & AI 安全开发工程师 · CISSP · CAISP · 哈尔滨工业大学软件工程硕士  
> **把攻击视角，变成防御能力。**

在线访问：**https://kongzhenhit-code.github.io/**

---

## 这一版做了什么

采用「发布会」式的大图叙事：少文字、大标题、整屏视觉、滚动驱动的转场。

- **首屏 Hero**：大标题 + 主视觉渲染图 + 四项核心数字（14+ 年技术生涯 / 12+ 年安全攻防一线 / 8 项 CVE / 16+ 荣誉认证）。
- **滚动故事（sticky）**：4 屏固定在视口，随页面滚动交叉淡入切换 —— 白盒静态分析、AI for Security、渗透与攻防、车规安全。
- **能力矩阵 Bento**：6 张图卡，覆盖 AI for Security、自研白盒引擎、渗透与攻防、车规安全、鸿蒙上架检测、智能防护。
- **代表项目**：9 张卡片横向滚动（scroll-snap），支持左右按钮翻页。
- **视觉长廊**：图片自动横向滚动（胶片效果），悬停暂停。
- **漏洞致谢与荣誉**：8 个 CVE 编号一键复制 + 华为体系 / 项目战功 / 竞赛社区 / 认证四组记录。
- **职业轨迹**：2007 → 至今，六段履历。
- **交互终端**：输入 `help`、`whoami`、`skills`、`projects`、`cve`、`awards`、`timeline`、`contact`、`matrix`、`sudo` 等命令，支持 ↑↓ 历史与快捷按钮。
- **联系方式**：GitHub / Gitee / 秋夜海棠 / 技术博客。

## 性能与体验

- 零框架、零外部字体、零构建；HTML / CSS / JS 全部手写。
- 动效只用 `transform` / `opacity`，滚动事件用 `requestAnimationFrame` 合帧；除滚动故事外无常驻动画循环。
- 图片全部 `loading="lazy" decoding="async"`，并写明宽高避免布局抖动。
- 适配手机端；支持 `prefers-reduced-motion`（自动静态化，不播放滚动叙事）；JS 异常时 5s 自动回退为全量可见。

## 文件结构

```
.
├── index.html    # 页面结构与全部内容
├── style.css     # 视觉、布局、动效与响应式
├── app.js        # 滚动叙事、入场、计数、横滑、终端、代码雨等交互
├── .nojekyll     # 跳过 Jekyll 处理
└── README.md
```

## 本地预览

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## 部署

仓库 `main` 分支即 GitHub Pages 发布源，推送后自动构建，无需 Actions：

```bash
git add . && git commit -m "feat: update" && git push origin main
```

## 修改指南

- 文案 / 项目 / 荣誉：改 `index.html` 对应区块。
- 主题色与排版：改 `style.css` 顶部 `:root` 变量（`--cyan` / `--violet` / `--ink` / `--bg`）。
- 终端命令与自评数据：改 `app.js` 中 `skills` 与 `cmds`。
- 图片：目前引用生成图的外链（`aka.doubaocdn.com`）。若要完全自持，把图片下载到仓库 `assets/` 目录，再把 `index.html` 里的 `src` 换成相对路径即可。

## 内容来源

依据简历《网络安全&AI安全开发工程师》整理 —— 孔振。

- GitHub：[@hatface](https://github.com/hatface) · [@kongzhenhit-code](https://github.com/kongzhenhit-code)
- Gitee：[@flycat](https://gitee.com/flycat) · 开源 AI 白盒审计助手 [秋夜海棠](https://gitee.com/flycat/qiuyehaitang)
- 博客：[my.oschina.net/u/812640](https://my.oschina.net/u/812640)
