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
SCENES = [
    ('group-huddle', 'headliners', 28),
    ('plaza-walker', 'featured-results', 0),
]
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


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    video, poster = OUTPUT / 'sequence.mp4', OUTPUT / 'poster.webp'
    cuts = ','.join(str(i * LENGTH / FPS) for i in range(len(SCENES)))
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
           '-s', f'{W}x{H}', '-r', str(FPS), '-i', 'pipe:0', '-an',
           '-vf', 'scale=out_color_matrix=bt709', '-c:v', 'libx264', '-threads', '3',
           '-preset', 'slow', '-crf', '19', '-maxrate', '2200k', '-bufsize', '1000k',
           '-g', '25', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
           '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart',
           '-force_key_frames', cuts, str(video)]
    items = []
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for scene_index, (name, directory, start) in enumerate(SCENES):
            parent = ROOT / 'assets' / directory
            path = parent / f'{name}-hd.mp4'
            record = next(c for c in json.loads((parent / 'inventory.json').read_text())['clips'] if c['id'] == name)
            with decode(path, start) as pair:
                for i in range(LENGTH):
                    packed = read_frame(pair.stdout, (H, W * 2, 3))
                    encoder.stdin.write(wipe(packed[:, :W], packed[:, W:], i).tobytes())
                if pair.wait():
                    raise RuntimeError('FFmpeg failed to decode a selected clip.')
            entry = {'id': name, 'film_frames': [scene_index * LENGTH, (scene_index + 1) * LENGTH],
                     'pair': str(path.relative_to(ROOT)), 'pair_sha256': sha(path),
                     'first_pair_frame': start, 'source_fps': record['fps'],
                     'fps_conversion': 'FFmpeg fps=25 applied once to the two-panel pair after trim.'}
            if name == 'group-huddle':
                first = record['source_program_frames'][0] + start
                entry.update(program_frames=[first, first + LENGTH])
            else:
                entry.update(first_archive_frame=record['first_archive_frame'] + start)
            items.append(entry)
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('FFmpeg failed to encode the hero film.')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-frames:v', '1',
                    '-c:v', 'libwebp', '-quality', '83', str(poster)], check=True)
    manifest = {'video': video.name, 'poster': poster.name, 'poster_film_frame': 0,
                'resolution': [W, H], 'fps': FPS, 'frames': LENGTH * len(SCENES),
                'duration_seconds': LENGTH * len(SCENES) / FPS,
                'frame_ranges': 'Zero-based, end-exclusive.',
                'local_phase_frames': {'original': [0, WIPE_START], 'right_to_left_wipe': [WIPE_START, WIPE_END], 'result': [WIPE_END, LENGTH]},
                'clips': items, 'video_sha256': sha(video), 'poster_sha256': sha(poster)}
    (OUTPUT / 'inventory.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
