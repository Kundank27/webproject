"""Make pictures on this PC with Z-Image-Turbo. Free, offline after setup.

    tools/.venv/Scripts/python tools/ai-images/make.py tools/ai-images/prompts/shubh.json [name ...]

Pictures go to tools/out/. A picture that already exists is skipped. With names, only those are made.
"""
import ctypes, json, os, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STUDIO = Path(os.environ.get('AI_STUDIO', ROOT.parent / 'ai-studio'))
OUT = ROOT / 'tools' / 'out'
NEED_GB = 8     # one run takes about 4.5 GB; the rest is kept free for other programs


def free_gb():
    class M(ctypes.Structure):
        _fields_ = [('n', ctypes.c_ulong), ('load', ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in ('tp', 'ap', 'tc', 'ac', 'tv', 'av', 'ax')]
    m = M(); m.n = ctypes.sizeof(M); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
    return m.ac / 2**30


def main():
    jobs = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')); only = set(sys.argv[2:])
    unknown = only - {j['n'] for j in jobs}
    if unknown: sys.exit(f'Not in the prompt file: {", ".join(sorted(unknown))}')
    OUT.mkdir(parents=True, exist_ok=True)
    for j in jobs:
        to = OUT / f"{j['n']}.png"
        if to.exists() or (only and j['n'] not in only): continue
        if free_gb() < NEED_GB:
            sys.exit(f'Stopped before {j["n"]}: only {free_gb():.1f} GB of memory is free, {NEED_GB} is needed. Finished runs can keep holding memory on some PCs. Restart the PC and run this again; it carries on from here.')
        t, size = time.time(), str(j.get('size', 896))
        r = subprocess.run([str(STUDIO / 'sd/sd-cli.exe'), '--diffusion-model', 'models/z-q4.gguf', '--vae', 'models/ae.safetensors', '--llm', 'models/qwen.gguf', '-p', j['p'], '--cfg-scale', '1.0',
                            '--offload-to-cpu', '--attn-type', 'off,diffusion=flash', '--vae-tiling', '-H', size, '-W', size, '--steps', str(j.get('steps', 8)), '--seed', str(j.get('seed', 11)), '-o', str(to)],
                           cwd=STUDIO, capture_output=True, text=True, errors='replace')
        if r.returncode or not to.exists(): sys.exit(f"{j['n']} failed ({r.returncode})\n{r.stderr[-900:]}")
        print(f"{j['n']} made in {time.time() - t:.0f} s", flush=True)


if __name__ == '__main__': main()
