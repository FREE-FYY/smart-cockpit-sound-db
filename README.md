# 智能座舱音效数据库

React + Vite + Tailwind CSS 前端项目，使用 `public/sounds.json` 作为静态数据源，不需要后端服务。

## 启动

```bash
npm install
npm run dev
```

默认访问地址为 `http://localhost:5173`。

## 项目结构

```text
.
├── public/
│   ├── audio/              # 音频文件目录
│   └── sounds.json         # 前端音效数据源
├── src/
│   ├── App.tsx             # 页面、检索、筛选、播放、详情弹窗
│   ├── main.tsx
│   ├── styles.css
│   └── types.ts
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

## 添加新的音效数据

1. 将音频文件放入 `public/audio`，例如：

```text
public/audio/安全带未系警告音_问界_M9_01_车内_行驶状态.wav
```

2. 在 `public/sounds.json` 中追加一条记录，`audioUrl` 指向公开访问路径：

```json
{
  "id": "A0101-AT-M09-003",
  "name": "安全带未系警告",
  "brand": "问界",
  "model": "M9",
  "primaryCategory": "警告音",
  "secondaryCategory": "驾驶安全",
  "tertiaryCategory": "安全带",
  "spaceAttribute": "驾驶位声像",
  "dynamicAttribute": "重复脉冲",
  "source": "实车采集",
  "audioUrl": "/audio/%E5%AE%89%E5%85%A8%E5%B8%A6%E6%9C%AA%E7%B3%BB%E8%AD%A6%E5%91%8A%E9%9F%B3_%E9%97%AE%E7%95%8C_M9_01_%E8%BD%A6%E5%86%85_%E8%A1%8C%E9%A9%B6%E7%8A%B6%E6%80%81.wav",
  "scene": "驾驶员未系安全带",
  "emotion": "高提醒",
  "duration": "2.0s"
}
```

3. 刷新页面即可在概览、检索、筛选和详情弹窗中看到新音效。文件名包含中文或特殊字符时，建议把 `audioUrl` 的文件名部分做 URL 编码。

## 数据字段

必填字段建议包含：`id`、`name`、`brand`、`model`、`primaryCategory`、`secondaryCategory`、`tertiaryCategory`、`spaceAttribute`、`dynamicAttribute`、`source`、`audioUrl`。

可选字段会自动显示在详情弹窗中，例如：`scene`、`emotion`、`duration`、`frequencyRange`、`loudness`、`designerNote`。

## 编码建议

当前详情弹窗按 `分类编码-品牌车型编码-样本序号` 解析编码，例如：

```text
A0101-AT-M09-001
```

- `A0101`：分类编码
- `AT-M09`：品牌车型编码
- `001`：样本序号

只要保持同样的连字符结构，详情页会自动解析并展示。
