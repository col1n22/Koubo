# Remotion 花字特效层

这个目录是给胡老师短视频管线准备的 Remotion 特效工具，不会单独触发数字人生成。

## 用途

- 普通字幕仍由 Python/ffmpeg 管线管理。
- Python 会从正文字幕里挑 3-4 句关键句，单独隔离成一行花字事件。
- Remotion 负责把这些关键句做成弹出、缩放、描边、贴纸式花字层。

## 预览

```bash
cd /Users/cjj/Documents/Codex/2026-06-01/new-chat/work/remotion_effects
npm run preview
```

## 渲染

```bash
cd /Users/cjj/Documents/Codex/2026-06-01/new-chat/work/remotion_effects
npm run render -- --props /path/to/effects.json /path/to/effects.mov
```

后续接入成片时，推荐把 Remotion 输出作为透明特效层，再由 ffmpeg 覆盖回主视频。
