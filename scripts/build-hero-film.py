"""Render the masthead wipes from the published HD pairs using FFmpeg and NumPy."""
import hashlib
import json
import subprocess
from pathlib import Path

import numpy as np
ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'assets/hero-motion'
W, H, FPS = 1024, 576, 25
LENGTH, WIPE_START, WIPE_END = 96, 32, 71
FIRST_PAIR_FRAME = 28
MINT = (161, 248, 225)


def decode(path, start_frame):
    filters = f'trim=start_frame={start_frame},setpts=PTS-STARTPTS,fps={FPS},scale={W * 2}:{H}:flags=lanczos'
    cmd = ['ffmpeg', '-v', 'error', '-filter_threads', '2', '-i', str(path), '-vf', filters,
           '-frames:v', str(LENGTH), '-an', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1']
    return subprocess.Popen(cmd, stdout=subprocess.PIPE)


def read_frame(stream, shape):
    size = int(np.prod(shape))
    data = stream.read(size)
    if len(data) != size:
        raise ValueError('Selected source ended before the expected frame.')
    return np.frombuffer(data, dtype=np.uint8).reshape(shape)


def wipe(source, result, frame):
    if frame < WIPE_START:
        return source
    if frame >= WIPE_END:
        return result
    progress = (frame - WIPE_START + 1) / (WIPE_END - WIPE_START + 1)
    eased = progress ** 2 * (3 - 2 * progress)
    split = round(W * (1 - eased))
    out = source.copy()
    out[:, split:] = result[:, split:]
    if 0 < split < W:
        out[:, split - 1:split + 1] = MINT
    return out


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def encode_lite(video, output):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-an',
                    '-vf', 'scale=768:432:flags=lanczos', '-c:v', 'libx264',
                    '-preset', 'slow', '-crf', '20', '-maxrate', '1300k', '-bufsize', '650k',
                    '-g', str(FPS), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(output)],
                   check=True)


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    video, poster = OUTPUT / 'sequence.mp4', OUTPUT / 'poster.webp'
    lite = OUTPUT / 'sequence-lite.mp4'
    parent = ROOT / 'assets/headliners'
    source = parent / 'group-huddle-hd.mp4'
    record = next(clip for clip in json.loads((parent / 'inventory.json').read_text())['clips']
                  if clip['id'] == 'group-huddle')
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
           '-s', f'{W}x{H}', '-r', str(FPS), '-i', 'pipe:0', '-an',
           '-vf', 'scale=out_color_matrix=bt709', '-c:v', 'libx264', '-threads', '3',
           '-preset', 'slow', '-crf', '19', '-maxrate', '2200k', '-bufsize', '1000k',
           '-g', '25', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
           '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart',
           str(video)]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        with decode(source, FIRST_PAIR_FRAME) as pair:
            for frame in range(LENGTH):
                packed = read_frame(pair.stdout, (H, W * 2, 3))
                encoder.stdin.write(wipe(packed[:, :W], packed[:, W:], frame).tobytes())
            if pair.wait():
                raise RuntimeError('FFmpeg failed to decode the selected clip.')
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('FFmpeg failed to encode the hero film.')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-frames:v', '1',
                    '-c:v', 'libwebp', '-quality', '83', str(poster)], check=True)
    encode_lite(video, lite)
    first = record['source_program_frames'][0] + FIRST_PAIR_FRAME
    clip = {'id': record['id'], 'film_frames': [0, LENGTH], 'pair': str(source.relative_to(ROOT)),
            'pair_sha256': sha(source), 'first_pair_frame': FIRST_PAIR_FRAME, 'source_fps': record['fps'],
            'fps_conversion': 'FFmpeg fps=25 applied once to the two-panel pair after trim.',
            'program_frames': [first, first + LENGTH]}
    manifest = {'video': video.name, 'poster': poster.name, 'poster_film_frame': 0,
                'resolution': [W, H], 'fps': FPS, 'frames': LENGTH,
                'duration_seconds': LENGTH / FPS,
                'frame_ranges': 'Zero-based, end-exclusive.',
                'local_phase_frames': {'original': [0, WIPE_START], 'right_to_left_wipe': [WIPE_START, WIPE_END], 'result': [WIPE_END, LENGTH]},
                'clips': [clip], 'video_sha256': sha(video), 'poster_sha256': sha(poster),
                'lite_video': lite.name, 'lite_resolution': [768, 432], 'lite_sha256': sha(lite)}
    (OUTPUT / 'inventory.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
