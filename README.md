# Koubo

胡老师数字人口播视频批量生成与包装流程。

## 主要能力

- 调用蝉镜 OpenAPI 生成数字人口播原始视频。
- 使用 Whisper 词级时间戳对齐纯文案字幕。
- 用 ffmpeg 烧录标题、两行普通字幕、logo、免责声明，并剪掉中间停顿。
- 用 Remotion 生成花字、画中画、薪火/专利图片等透明特效层。
- 自动混入 BGM，并在花字出现时叠加关键词音效。

## 目录

- `work/batch_hu_teacher_videos.py`：主批量生成脚本。
- `work/remotion_effects/`：Remotion 花字与视觉特效层。
- `work/sample_frames/`：参考帧与 logo 复刻素材。
- `work/template_assets/`：固定模板素材，不包含本地 BGM 库和密钥。
- `outputs/hu_teacher_style_lock.md`：已锁定的视频样式规则。

## 本地依赖

这套流程依赖本机素材和密钥，仓库不会提交这些敏感或大体积文件：

- 蝉镜 OpenAPI 配置：相邻项目里的 `work/chanjing.env`
- 数字人资产表：相邻项目里的 `outputs/hu_teacher_api_assets.json`
- 字体：`/Users/cjj/Downloads/SourceHanSerifCN-Bold.otf`
- BGM：`/Users/cjj/素材/BGM`
- 关键词音效：`/Users/cjj/素材/关键词音效`
- 看诊素材：`/Users/cjj/素材/看诊素材`
- 胰岛素材：`/Users/cjj/素材/胰岛`
- 薪火/专利图片：`/Users/cjj/素材/背景`

## Remotion

```bash
cd work/remotion_effects
npm install
npm run preview
```

渲染透明特效层：

```bash
cd work/remotion_effects
npm run render -- --props /path/to/effects.json /path/to/effects.mov
```

## 注意

不要提交 API 密钥、生成视频、转写缓存、BGM、第三方素材库和 `node_modules`。
