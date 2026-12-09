"""wav2mp3.py <wav dir> <mp3 dir>: 48 kHz wav → 24 kHz mono mp3 (runs inside the VieNeu virtualenv)."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
for wav in sorted(src.glob("*.wav")):
    data, sr = sf.read(wav)
    if data.ndim > 1: data = data.mean(axis=1)
    if sr != 24000: data = resample_poly(data, 24000, sr)
    peak = float(np.max(np.abs(data))) or 1.0
    sf.write(dst / f"{wav.stem}.mp3", (data / peak * 0.9).astype(np.float32), 24000, format="MP3")
    print("vi", wav.stem)
