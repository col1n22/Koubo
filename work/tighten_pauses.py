#!/usr/bin/env python3
import re
import random
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "outputs" / "2061360866167558144_insulin_packaged.mp4"
OUTPUT = ROOT / "outputs" / "2061360866167558144_insulin_packaged_tight.mp4"
TIGHT_NO_BGM = ROOT / "outputs" / "2061360866167558144_insulin_packaged_tight_no_bgm_tmp.mp4"
REPORT = ROOT / "outputs" / "2061360866167558144_insulin_packaged_tight_report.txt"
BGM_DIR = ROOT / "work" / "template_assets" / "bgm"

NOISE = "-35dB"
MIN_SILENCE = "0.18"
MIDDLE_KEEP = 0.08
EDGE_KEEP = 0.04
BGM_START_ORIGINAL = 8.05
BGM_VOLUME = 0.18
BGM_FADE_IN = 0.80
BGM_FADE_OUT = 1.20


def run(cmd):
    return subprocess.run(cmd, check=True, text=True, capture_output=True)


def duration(path):
    res = run([
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(path),
    ])
    return float(res.stdout.strip())


def detect_silences(path):
    proc = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(path),
            "-af",
            f"silencedetect=noise={NOISE}:d={MIN_SILENCE}",
            "-f",
            "null",
            "-",
        ],
        text=True,
        capture_output=True,
        check=True,
    )
    starts = []
    pairs = []
    for line in proc.stderr.splitlines():
        m = re.search(r"silence_start: ([0-9.]+)", line)
        if m:
            starts.append(float(m.group(1)))
            continue
        m = re.search(r"silence_end: ([0-9.]+)", line)
        if m and starts:
            pairs.append((starts.pop(0), float(m.group(1))))
    return pairs


def build_keep_segments(total, silences):
    cuts = []
    for start, end in silences:
        if start <= 0.02:
            cut_start = 0.0
            cut_end = max(0.0, end - EDGE_KEEP)
        elif end >= total - 0.02:
            cut_start = min(total, start + EDGE_KEEP)
            cut_end = total
        else:
            keep_each_side = MIDDLE_KEEP / 2
            cut_start = start + keep_each_side
            cut_end = end - keep_each_side
        if cut_end > cut_start:
            cuts.append((cut_start, cut_end))

    keep = []
    cursor = 0.0
    for cut_start, cut_end in cuts:
        if cut_start > cursor:
            keep.append((cursor, cut_start))
        cursor = max(cursor, cut_end)
    if cursor < total:
        keep.append((cursor, total))
    return keep, cuts


def map_original_to_tight(seconds, keep_segments):
    elapsed = 0.0
    for start, end in keep_segments:
        if seconds < start:
            return elapsed
        if start <= seconds <= end:
            return elapsed + seconds - start
        elapsed += end - start
    return elapsed


def choose_bgm():
    bgms = sorted(BGM_DIR.glob("*.mp3"))
    if not bgms:
        raise SystemExit(f"bgm library is empty: {BGM_DIR}")
    return random.choice(bgms)


def render_tight_no_bgm(keep_segments):
    filter_parts = []
    concat_inputs = []
    for i, (start, end) in enumerate(keep_segments):
        filter_parts.append(
            f"[0:v]trim=start={start:.3f}:end={end:.3f},setpts=PTS-STARTPTS[v{i}]"
        )
        filter_parts.append(
            f"[0:a]atrim=start={start:.3f}:end={end:.3f},asetpts=PTS-STARTPTS[a{i}]"
        )
        concat_inputs.append(f"[v{i}][a{i}]")

    filter_complex = ";".join(filter_parts)
    filter_complex += ";" + "".join(concat_inputs)
    filter_complex += f"concat=n={len(keep_segments)}:v=1:a=1[outv][outa]"

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(INPUT),
            "-filter_complex",
            filter_complex,
            "-map",
            "[outv]",
            "-map",
            "[outa]",
            "-r",
            "25",
            "-fps_mode",
            "cfr",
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
            "-video_track_timescale",
            "12800",
            str(TIGHT_NO_BGM),
        ],
        check=True,
    )


def add_bgm(bgm_start, bgm_path):
    total = duration(TIGHT_NO_BGM)
    bgm_ms = int(round(bgm_start * 1000))
    remaining = max(0.1, total - bgm_start)
    fade_out_start = max(0.0, remaining - BGM_FADE_OUT)

    filter_complex = (
        f"[1:a]atrim=0:{remaining + 0.25:.3f},asetpts=PTS-STARTPTS,"
        f"volume={BGM_VOLUME},"
        f"afade=t=in:st=0:d={BGM_FADE_IN},"
        f"afade=t=out:st={fade_out_start:.3f}:d={BGM_FADE_OUT},"
        f"adelay={bgm_ms}:all=1[bgm];"
        f"[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=0,"
        f"aresample=48000[aout]"
    )

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(TIGHT_NO_BGM),
            "-i",
            str(bgm_path),
            "-filter_complex",
            filter_complex,
            "-map",
            "0:v",
            "-map",
            "[aout]",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(OUTPUT),
        ],
        check=True,
    )


def main():
    total = duration(INPUT)
    silences = detect_silences(INPUT)
    keep, cuts = build_keep_segments(total, silences)
    render_tight_no_bgm(keep)
    bgm_start = map_original_to_tight(BGM_START_ORIGINAL, keep)
    bgm_path = choose_bgm()
    add_bgm(bgm_start, bgm_path)
    new_total = duration(OUTPUT)
    saved = total - new_total

    lines = [
        f"input={INPUT}",
        f"output={OUTPUT}",
        f"original_duration={total:.3f}",
        f"tight_duration={new_total:.3f}",
        f"removed={saved:.3f}",
        f"silence_count={len(silences)}",
        f"cut_count={len(cuts)}",
        f"bgm={bgm_path}",
        f"bgm_library={BGM_DIR}",
        f"bgm_start_original={BGM_START_ORIGINAL:.3f}",
        f"bgm_start_tight={bgm_start:.3f}",
        f"bgm_volume={BGM_VOLUME:.2f}",
        "",
        "cuts:",
    ]
    lines.extend(f"{s:.3f}-{e:.3f} ({e - s:.3f}s)" for s, e in cuts)
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines[:7]))


if __name__ == "__main__":
    main()
