# 恋商测评 · Web 工具

> 「赚米小团队」相亲测评工具的 Web 端实现。
> 项目基准文档：`/Users/apple/Documents/小客单支付/AGENTS.md`

## 0. 这是什么

Web 端「**恋商测评**」M1 里程碑实现：
- 4 步分步表单（基础信息 / 硬件 / 家庭 / 依恋小测）
- 草稿自动保存到 `localStorage`（断网 / 退出回来能续填）
- 提交后生成报告页（综合分 + 同城百分位 + 依恋类型 + 4 段结构化报告）
- 报告页底部固定免责、右下角水印、付费深度报告入口占位
- 移动端 375px 视口优先

## 1. 启动

```bash
cd /Users/apple/Documents/小客单支付/web
npm install
npm run dev
```

默认 `http://localhost:5173`（Vite 默认端口；具体看终端输出）。

### 其他常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 启动开发服务器（HMR） |
| `npm run build` | 生产构建到 `dist/` |
| `npm run preview` | 本地预览生产构建 |
| `npm run lint` | oxlint 检查 |

## 2. 技术栈与选型理由

| 项 | 选型 | 理由 |
|---|---|---|
| 构建 | Vite 8 | 启动快、HMR 稳，部署产物为静态文件可直接挂 CDN |
| 框架 | React 19 + TS | 主流稳定，TS 让数据契约（`lib/types.ts`）可被严格校验 |
| 样式 | Tailwind 3 | 主题色 + 圆角 / 阴影等 utility 在 `index.css` 抽成组件类，开发更快 |
| 路由 | react-router-dom 7 | 客户端路由，方便后续加 `/pay/:orderId` 等 |
| 状态 | React useState | M1 全在 localStorage，无需状态库 |
| 持久化 | localStorage（单 key） | 单 key 简化心智，跨步保存，刷新能续填 |

M2 / M3 阶段如需：导出图片 / PDF、答题量表细化、真实分城市权重，会按需引入 `html2canvas` 等库。

## 3. 目录结构

```
web/
├── index.html              # 入口 HTML（含品牌名 / 主题色 / viewport）
├── vite.config.ts          # Vite 配置
├── tailwind.config.js      # 主题色：品牌桃粉系
├── postcss.config.js
├── tsconfig*.json
├── public/
│   ├── favicon.svg         # 站点图标
│   └── icons.svg
└── src/
    ├── main.tsx            # 入口渲染
    ├── App.tsx             # 路由配置
    ├── index.css           # Tailwind + 组件类（按钮 / 输入 / 步骤点 / 免责 / 水印）
    ├── routes/
    │   ├── Home.tsx        # 首页 / 入口
    │   ├── Form.tsx        # 4 步表单容器 + 草稿管理
    │   ├── Report.tsx      # 报告页（含水印 / 付费占位 / 免责）
    │   └── Privacy.tsx     # 隐私说明
    ├── components/
    │   ├── BrandHeader.tsx     # 顶部品牌头
    │   ├── DisclaimerBar.tsx   # 底部固定免责
    │   ├── StepIndicator.tsx   # 4 步进度条
    │   └── FormSteps/
    │       ├── StepBasic.tsx        # 基础信息（姓名+匿名 / 出生年月 / 性别 / 城市 / 户籍）
    │       ├── StepHardware.tsx     # 硬件条件（学历 / 工作 / 收入 / 外形）
    │       ├── StepFamily.tsx       # 家庭条件（原生家庭 / 资产 / 背景）
    │       └── StepAttachment.tsx   # 依恋小测（8 题 Likert 5 级）
    └── lib/
        ├── types.ts        # 全局数据契约（DraftData / ReportSummary / 枚举）
        ├── draft.ts        # localStorage 持久化
        ├── questions.ts    # 依恋类型题库 + 维度计算
        ├── city.ts         # 城市分级识别（M1 占位）
        └── scoring.ts      # 综合分 + 百分位 + 报告生成（M1 简化算法）
```

## 4. 数据流（happy path）

```
用户进入 /form
   └─ Form.tsx 从 localStorage 读草稿
       └─ 任意字段变动 → setState → 200ms debounce → saveDraft()
   └─ 第 4 步「生成报告」 → saveDraft() + navigate("/report")
                              └─ Report.tsx 读草稿 → generateReport() → 渲染
```

## 5. 跨 Agent 占位

| 占位 | 当前值 | 备注 |
|---|---|---|
| `{{TOOL_URL}}` | `http://localhost:5173` | M1 阶段；上线后由 root 替换为正式域名 |
| 品牌名 | `恋商测评` | 报告水印 / 标题 / favicon 均已写入 |
| 报告维度 | 依恋类型（4 种）+ 综合分（百分制 + 百分位） | 战略决策已定 |

内容运营 / 店铺运营可使用上述 `{{TOOL_URL}}` 直接挂链。

## 6. 给店铺运营的挂链接说明

1. **本地预览**：`npm run dev` 后 `http://localhost:5173` 即可访问；
2. **M1 不接支付**：付费按钮为占位（显示「即将开放」），店铺商品可挂工具链接作为「下单前可玩」引流；
3. **分享回流**：报告页本身就是为截图分享设计的，店铺商品详情页可附「测一测看你的婚恋画像」引导用户进入；
4. **部署后**：`npm run build` 产出 `dist/`，纯静态文件可部署到任何静态托管（Vercel / Netlify / 自建 Nginx）。正式 URL 由 root 拍板后同步替换 `{{TOOL_URL}}`。

## 7. 已知限制（M1 阶段）

- **算法是占位版**：`lib/scoring.ts` 用的是简化线性映射 + 正态分布伪表，**不是真实分城市权重**。M3 会按 `docs/scoring-model.md` 替换。
- **8 道题（M1 占位）**：题库 8 道覆盖四象限，M3 会扩展到 10-12 道并由专业团队审校。
- **不接支付**：付费深度报告入口只占位。
- **不导出**：M1 阶段不实现报告图片 / PDF 导出（M3）。
- **不接后端**：完全前端 localStorage。
- **匿名模式切换已实现**：但报告页「真实姓名 → 隐藏」只是 UI 文字替换，不影响已生成的报告（生成时已确定 displayName）。

## 8. 合规自检（M1 已落实）

- ✅ 所有页面底部固定显示免责文字
- ✅ 「本工具不强制云端存储」说明在首页 / 报告页 / 隐私页均有出现
- ✅ 不出现焦虑营销话术（"再不测就晚了"等）
- ✅ 不出现性别对立 / 拜金导向 / 地区歧视 / 极端择偶导向
- ✅ 测评文案措辞温和：报告模板、维度说明、首页 CTA 均为「趣味参考」基调
- ✅ 报告内容不夸大：「不是判决书」「帮你换个角度看看」
- ✅ 隐私说明页面 `/privacy` 可被外部链接

## 9. 后续里程碑预告

- **M2**：报告页视觉打磨 + 移动端深度适配 + 草稿 / 匿名模式完善
- **M3**：真实分城市权重 + 报告导出（图片 / PDF）+ 题目扩展 + 百分位种子数据
- **M4**：内容 + 店铺素材齐备 + 全量审查通过

---

_维护：`dating-tool-dev` · M1 交付完成 · 等待审查官 PASS_
