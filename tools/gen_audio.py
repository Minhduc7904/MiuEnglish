"""Generates the voice clips listed in tools/lines.json that are still missing in audio-src/ (npm run build packs them into public/audio/*.mp3).
Run from app/ with the global Python (edge-tts installed):   python tools/gen_audio.py
English: Microsoft Edge neural voices (Ava teaches, Ana is Foxy). Vietnamese: VieNeu-TTS "Ngọc Huyền"
through the vieneu-tts skill in its own virtualenv, then 48 kHz wav → 24 kHz mp3."""
import asyncio, json, os, subprocess, sys, tempfile
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio-src"
VOICE = {"teach": "en-US-AvaNeural", "foxy": "en-US-AnaNeural"}
lines = json.loads((ROOT / "tools" / "lines.json").read_text(encoding="utf-8"))
todo = [l for l in lines if not (OUT / f"{l['file']}.mp3").exists()]
print(f"{len(todo)} of {len(lines)} clips to make")

async def english(batch):
    import edge_tts
    sem = asyncio.Semaphore(4)
    async def one(l):
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(l["text"], VOICE[l["voice"]], rate=l.get("rate", "-10%")).save(str(OUT / f"{l['file']}.mp3"))
                    print("en", l["file"])
                    return
                except Exception as e:  # network hiccup: wait and retry
                    await asyncio.sleep(2 + attempt * 3)
                    err = e
            print("FAILED", l["file"], err)
    await asyncio.gather(*(one(l) for l in batch))

def vietnamese(batch):
    home = Path.home()
    py = home / ".local/vieneu/venv/Scripts/python.exe"
    vo = home / ".claude/skills/vieneu-tts/scripts/vo.py"
    with tempfile.TemporaryDirectory() as tmp:
        script = Path(tmp) / "script.txt"
        script.write_text("\n".join(f"{l['file']}|{l['text']}" for l in batch), encoding="utf-8")
        env = {**os.environ, "HF_HUB_DISABLE_SYMLINKS_WARNING": "1", "PYTHONIOENCODING": "utf-8"}
        subprocess.run([str(py), "-I", str(vo), str(script), tmp, "Ngọc Huyền"], check=True, env=env)
        subprocess.run([str(py), "-I", str(ROOT / "tools" / "wav2mp3.py"), tmp, str(OUT)], check=True, env=env)

en = [l for l in todo if l["lang"] == "en"]
vi = [l for l in todo if l["lang"] == "vi"]
if en: asyncio.run(english(en))
if vi: vietnamese(vi)
print("done")
