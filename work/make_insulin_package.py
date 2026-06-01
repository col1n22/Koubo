#!/usr/bin/env python3
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
TASK_ID = "2061360866167558144"
RAW_VIDEO = ROOT / "work" / "generated" / f"{TASK_ID}_raw.mp4"
WHISPER_JSON = ROOT / "work" / "generated" / f"{TASK_ID}.json"
ASS_PATH = ROOT / "outputs" / f"{TASK_ID}_insulin_packaged.ass"
SRT_PATH = ROOT / "outputs" / f"{TASK_ID}_insulin_packaged.srt"
FINAL_VIDEO = ROOT / "outputs" / f"{TASK_ID}_insulin_packaged.mp4"
LOGO_SOURCE = ROOT / "work" / "sample_frames" / "dce9603d_08.jpg"
LOGO_PATH = ROOT / "work" / "template_assets" / "medical_logo_ref_1080.png"
FONT_PATH = Path("/Users/cjj/Downloads/SourceHanSerifCN-Bold.otf")
FONT_DIR = ROOT / "work" / "template_assets" / "fonts"
FONT_ASSET_PATH = FONT_DIR / FONT_PATH.name

DISCLAIMER = "所有内容来自官方信息公示\\N仅做咨询分享无不良引导\\N如有不适请及时就医"
CTA_INDEX = 15
DISPLAY_REPLACEMENTS = str.maketrans({
    "医": "醫",
    "药": "藥",
})

# Same order as the Whisper segments. We keep Whisper's timing, but use the
# original copy so medical terms do not inherit ASR mistakes.
CAPTION_TEXTS = [
    "胰岛素都打上了，怎么还不稳？",
    "饭前打了，饭后还是高？",
    "二型糖友别自己改针！",
    "大家好，我是胡天宝，",
    "2020年被北京中医管理局特聘来到北京。",
    "不管你打针几个月，还是已经好几年，",
    "都别自己多打一针，少打一针。",
    "有些人今天怕高多打一针，明天怕低又不敢打，",
    "这样更乱。",
    "外面补进去的胰岛素，只是帮你顶一段，",
    "不代表自己的胰岛就有劲了。",
    "很多糖友越打越没底，就是没回头看，",
    "自身胰岛功能还剩多少，受损胰岛还能不能接上。",
    "针不能乱停，剂量不能乱改。",
    "把每天打几次、一次多少、血糖怎么波动说清楚，",
    "留下“需要”，后台来找我。",
]


def ass_time(seconds: float) -> str:
    seconds = max(0, seconds)
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    cs = int(round((seconds - int(seconds)) * 100))
    if cs == 100:
        s += 1
        cs = 0
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def srt_time(seconds: float) -> str:
    seconds = max(0, seconds)
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    ms = int(round((seconds - int(seconds)) * 1000))
    if ms == 1000:
        s += 1
        ms = 0
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def wrap_zh(text: str, max_chars: int = 13) -> str:
    text = text.strip()
    if len(text) <= max_chars:
        return text
    parts = []
    while len(text) > max_chars:
        cut = max_chars
        for mark in "，、；：":
            pos = text.rfind(mark, 0, max_chars + 1)
            if pos >= 5:
                cut = pos + 1
                break
        parts.append(text[:cut])
        text = text[cut:]
    if text:
        parts.append(text)
    return "\\N".join(parts)


def display_text(text: str) -> str:
    return text.translate(DISPLAY_REPLACEMENTS)


def ass_dialogue(layer, start, end, style, text):
    return f"Dialogue: {layer},{ass_time(start)},{ass_time(end)},{style},,0,0,0,,{text}"


def create_logo_asset():
    LOGO_PATH.parent.mkdir(parents=True, exist_ok=True)
    source = Image.open(LOGO_SOURCE).convert("RGBA")
    # Reference sample logo: 88x88 at (68,51) on a 720x1280 frame.
    logo = source.crop((68, 51, 156, 139)).resize((132, 132), Image.Resampling.LANCZOS)
    mask = Image.new("L", logo.size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, 131, 131), radius=15, fill=255)
    logo.putalpha(mask)
    logo.save(LOGO_PATH)


def create_font_asset():
    if not FONT_PATH.exists():
        raise SystemExit(f"font missing: {FONT_PATH}")
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    if FONT_ASSET_PATH.exists() or FONT_ASSET_PATH.is_symlink():
        return
    FONT_ASSET_PATH.symlink_to(FONT_PATH)


def load_segments():
    data = json.loads(WHISPER_JSON.read_text(encoding="utf-8"))
    segments = data["segments"]
    if len(segments) != len(CAPTION_TEXTS):
        raise SystemExit(f"segment count mismatch: {len(segments)} vs {len(CAPTION_TEXTS)}")
    return [
        {
            "start": float(seg["start"]),
            "end": float(seg["end"]),
            "text": text,
        }
        for seg, text in zip(segments, CAPTION_TEXTS)
    ]


def write_srt(segments):
    blocks = []
    visible_segments = [seg for i, seg in enumerate(segments) if i != CTA_INDEX]
    for i, seg in enumerate(visible_segments, start=1):
        blocks.append(
            f"{i}\n{srt_time(seg['start'])} --> {srt_time(seg['end'])}\n"
            f"{display_text(seg['text'])}"
        )
    SRT_PATH.write_text("\n\n".join(blocks) + "\n", encoding="utf-8")


def write_ass(segments):
    duration = segments[-1]["end"]
    title_end = segments[2]["end"] + 0.25

    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Source Han Serif CN,108,&H00FFFFFF,&H000000FF,&H00000000,&H66000000,1,0,0,0,100,100,0,0,1,3,0,5,40,40,40,1
Style: Disclaimer,Source Han Serif CN,43,&H8AFFFFFF,&H000000FF,&H7A000000,&H00000000,1,0,0,0,100,100,0,0,1,1,0,5,30,30,30,1
Style: TitleRed,Source Han Serif CN,144,&H002A28D8,&H000000FF,&H00FFFFFF,&H00000000,1,0,0,0,100,100,0,0,1,10,3,5,20,20,20,1
Style: TitleYellow,Source Han Serif CN,144,&H00A8F4FF,&H000000FF,&H00000000,&H00000000,1,0,0,0,100,100,0,0,1,6,3,5,20,20,20,1
Style: TitleBlue,Source Han Serif CN,132,&H00885022,&H000000FF,&H00FFFFFF,&H00000000,1,0,0,0,100,100,0,0,1,10,3,5,20,20,20,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header.rstrip()]

    # Persistent visual wrapper.
    lines.append(ass_dialogue(1, 0, duration, "Disclaimer", f"{{\\pos(540,1705)}}{display_text(DISCLAIMER)}"))

    # Opening hook, matching the sample's big stacked emphasis.
    lines.append(ass_dialogue(4, 0.05, title_end, "TitleRed", "{\\fad(100,160)\\pos(540,1035)}" + display_text("胰岛素都打上了")))
    lines.append(ass_dialogue(4, 0.15, title_end, "TitleYellow", "{\\fad(100,160)\\pos(540,1225)}" + display_text("怎么还不稳？")))
    lines.append(ass_dialogue(4, 0.25, title_end, "TitleBlue", "{\\fad(100,160)\\pos(540,1415)}" + display_text("二型糖友别自己改针！")))

    # Main captions. The first three lines are represented by the opening title.
    for i, seg in enumerate(segments):
        if i < 3 or i == CTA_INDEX:
            continue
        text = display_text(wrap_zh(seg["text"]))
        lines.append(ass_dialogue(3, seg["start"], seg["end"], "Caption", f"{{\\pos(540,1495)}}{text}"))

    ASS_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")


def render():
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(RAW_VIDEO),
        "-i",
        str(LOGO_PATH),
        "-filter_complex",
        f"[0:v][1:v]overlay=102:77[base];"
        f"[base]ass={ASS_PATH}:fontsdir={FONT_DIR}[v]",
        "-map",
        "[v]",
        "-map",
        "0:a",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-c:a",
        "aac",
        "-b:a",
        "160k",
        "-movflags",
        "+faststart",
        str(FINAL_VIDEO),
    ]
    subprocess.run(cmd, check=True)


def main():
    ASS_PATH.parent.mkdir(parents=True, exist_ok=True)
    create_logo_asset()
    create_font_asset()
    segments = load_segments()
    write_srt(segments)
    write_ass(segments)
    render()
    print(FINAL_VIDEO)
    print(ASS_PATH)
    print(SRT_PATH)


if __name__ == "__main__":
    main()
