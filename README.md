# DeepSeek 鲸鱼娘 · Fndesk 飞牛 4K 动态主题库

基于 [IMGZCQ/FnTheme](https://github.com/IMGZCQ/FnTheme) 规范打造的 **DeepSeek 鲸鱼娘（蓝鲸女仆）** Fndesk 飞牛 NAS 主题库，人物视觉设计参考开源项目 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)（MIT License）。

内置 **3 套不同氛围主题**，登录背景（`t2`）与桌面壁纸（`t4`）均采用 **3840×2160 4K H.264 无缝循环动态视频**，登录 Logo（`t1`）、设备 Logo（`t3`）与 Favicon（`t5`）为**纯鲸鱼娘 Q 版透明徽章（无文字，适配深浅背景）**。

---

## 主题一览

| ID | 主题名称 | 目录 | 视觉风格 | 4K 动态背景 (`t2` / `t4`) |
|:--:|----------|------|----------|---------------------------|
| 1 | DeepSeek 鲸鱼娘 - 深海星穹 | `themes/deepsea-starlight/` | 深色护眼 · 深海星空、蓝鲸女仆与浮光水母 | 3840×2160 · 30fps · H.264 无缝循环 |
| 2 | DeepSeek 鲸鱼娘 - 赛博终端 | `themes/cyber-terminal/` | 赛博极客 · 全息终端门廊与神经星图蓝鲸 | 3840×2160 · 30fps · H.264 无缝循环 |
| 3 | DeepSeek 鲸鱼娘 - 治愈日常 | `themes/cozy-afternoon/` | 清新明快 · 海滨暖阳午后与虹彩泡泡 | 3840×2160 · 30fps · H.264 无缝循环 |

---

## 目录结构

```text
.
├── theme.json                    # Fndesk 远程库源标准包格式（含 _meta 与 themes）
├── deskdata/
│   └── theme.json                # Fndesk 本地 deskdata/theme.json 标准裸数组格式
├── preview.html                  # 本地浏览器交互式预览页（可直接双击打开）
├── scripts/
│   ├── update-urls.ps1           # Windows PowerShell 一键替换资源托管 URL 脚本
│   └── update-urls.py            # 跨平台 Python 一键替换资源托管 URL 脚本
└── themes/
    ├── deepsea-starlight/        # t0~t5 完整素材
    ├── cyber-terminal/           # t0~t5 完整素材
    └── cozy-afternoon/           # t0~t5 完整素材
```

### 单套主题素材规格（严格遵循 FnTheme 规范）

| 字段 | 文件名 | 规格说明 |
|------|--------|----------|
| `t0` | `thumbnail.webp` | 240×135 WebP 缩略图（长边 240px） |
| `t1` | `loginLogo.png` | 260×120 透明 RGBA PNG（小于 300×130，纯鲸鱼娘 Q 版无文字徽章） |
| `t2` | `loginBg.mp4` | 3840×2160 4K H.264 (`yuv420p`, `+faststart`) 无缝循环动态登录背景 |
| `t3` | `deviceLogo.png` | 128×128 透明 RGBA PNG（纯鲸鱼娘 Q 版无文字徽章） |
| `t4` | `wallpaper.mp4` | 3840×2160 4K H.264 (`yuv420p`, `+faststart`) 无缝循环动态桌面壁纸 |
| `t5` | `favicon.png` | 128×128 透明 RGBA PNG（高辨识度圆形蓝鲸女仆头像） |

---

## 快速上手

### 1. 在线预览与一键订阅（Cloudflare Workers / GitHub Pages）

- **Fndesk 远程主题库地址（推荐 · Cloudflare Workers 边缘加速，直接复制到 Fndesk 库源管理添加）**：
  ```text
  https://red-snow-207f.1216577337.workers.dev/theme.json
  ```
- **Cloudflare Workers 在线预览页**：
  https://red-snow-207f.1216577337.workers.dev/
- **备用 GitHub Pages 地址**：
  `https://4kaforever11.github.io/deepseek-whale-fntheme/theme.json`

本地也可以直接用浏览器打开根目录的 `preview.html`（或 `index.html`）预览 3 套主题的 **飞牛桌面效果**、**登录页效果**、**纯净 4K 动态视频** 以及全部 `t0`~`t5` 透明素材。

### 2. 如需迁移到你自己的仓库 / 图床并替换 URL

当前 `theme.json` 默认已指向 GitHub Pages 地址：
`https://4KAForever11.github.io/deepseek-whale-fntheme/...`

推送到你自己的 GitHub 仓库（或 GitHub Pages / Cloudflare R2 / NAS 内网静态服务）后，运行脚本一键替换全部链接（自动同步更新 `theme.json` 与 `deskdata/theme.json`）：

**PowerShell（Windows）：**

```powershell
# 使用 GitHub Raw
.\scripts\update-urls.ps1 -BaseUrl "https://raw.githubusercontent.com/<用户名>/<仓库名>/main" -From "<你的名字>"

# 或使用 GitHub Pages（国内访问通常更稳）
.\scripts\update-urls.ps1 -BaseUrl "https://<用户名>.github.io/<仓库名>"

# 或使用 jsDelivr CDN / 自定义域名 / NAS 内网地址
.\scripts\update-urls.ps1 -BaseUrl "http://192.168.1.100:8080/fntheme"
```

**Python（跨平台）：**

```bash
python scripts/update-urls.py https://raw.githubusercontent.com/<用户名>/<仓库名>/main --from "<你的名字>"
```

### 3. 导入到 Fndesk

- **方式一（推荐 · 远程库源）**：
  进入 Fndesk → 主题库 → **库源管理 → 编辑 → 添加**，填入你托管后的 `theme.json` 公开 URL（例如 `https://<用户名>.github.io/<仓库名>/theme.json`），Fndesk 会自动读取 `_meta` 中的库名称、描述与作者信息。
- **方式二（本地覆盖）**：
  将 `deskdata/theme.json` 复制到 Fndesk 工作目录下的 `deskdata/theme.json`（请确保 JSON 内资源 URL 可被你的浏览器/飞牛访问）。

---

## 致谢与许可

- Fndesk 主题库开发规范：[IMGZCQ/FnTheme](https://github.com/IMGZCQ/FnTheme)
- 鲸鱼娘形象设定参考：[PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)（MIT License）
