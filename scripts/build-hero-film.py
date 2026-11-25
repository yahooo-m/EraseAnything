"""Render the three synchronized source/result wipes for the project's masthead.

Requires FFmpeg, NumPy, Pillow and the football mask from the project media archive.
Run from any directory: python3 scripts/build-hero-film.py [--football-mask PATH]
"""
import argparse
import hashlib
import json
import subprocess
from contextlib import ExitStack
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'assets/hero-motion'
W, H, FPS = 960, 540, 25
LENGTH, WIPE_START, WIPE_END = 108, 32, 71
SCENES = [
    ('sunset-football', 'featured-results', 8),
    ('group-huddle', 'headliners', 28),
    ('english-workbench', 'featured-results', 0),
]
MINT = np.array([161, 248, 225], dtype=np.float32)


def decode(path, start_frame, frames, mask=False):
    filters = f'trim=start_frame={start_frame},setpts=PTS-STARTPTS,fps={FPS}'
    filters += (f',scale={W}:{H}:flags=neighbor' if mask else
                f',scale={W * 2}:{H}:flags=lanczos')
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path), '-vf', filters,
           '-frames:v', str(frames), '-an', '-f', 'rawvideo',
           '-pix_fmt', 'gray' if mask else 'rgb24', 'pipe:1']
    return subprocess.Popen(cmd, stdout=subprocess.PIPE)


def read_frame(stream, shape):
    size = int(np.prod(shape))
    data = stream.read(size)
    if len(data) != size:
        raise ValueError('Selected source ended before the expected frame.')
    return np.frombuffer(data, dtype=np.uint8).reshape(shape)


def highlight_selected(rgb, mask):
    binary = Image.fromarray(np.where(mask > 127, 255, 0).astype(np.uint8))
    outer = np.asarray(binary.filter(ImageFilter.MaxFilter(5)), dtype=np.float32)
    inner = np.asarray(binary.filter(ImageFilter.MinFilter(3)), dtype=np.float32)
    alpha = ((outer - inner) / 255 * .80 + np.asarray(binary) / 255 * .07)[:, :, None]
    return (rgb * (1 - alpha) + MINT * alpha).astype(np.uint8)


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
    parser = argparse.ArgumentParser(description=__doc__)
    default_mask = ROOT.parent / 'promo_v2/public/media/sam-football-mask.mp4'
    parser.add_argument('--football-mask', type=Path, default=default_mask)
    parser.add_argument('--source-assets', type=Path, default=ROOT / 'assets',
                        help='Directory containing the original side-by-side clips, if archived separately.')
    args = parser.parse_args()
    if not args.football_mask.exists():
        parser.error('Supply the recorded football mask with --football-mask.')
    OUTPUT.mkdir(parents=True, exist_ok=True)
    video, lite, poster = OUTPUT / 'sequence.mp4', OUTPUT / 'sequence-lite.mp4', OUTPUT / 'poster.webp'
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
           '-s', f'{W}x{H}', '-r', str(FPS), '-i', 'pipe:0', '-an',
           '-filter_complex_threads', '2', '-filter_complex',
           '[0:v]split=2[a][b];[a]scale=out_color_matrix=bt709[full];'
           '[b]scale=576:324:flags=lanczos:out_color_matrix=bt709[small]']
    for label, path, quality, peak, buffer in [
            ('full', video, '20', '1580k', '560k'),
            ('small', lite, '24', '320k', '150k')]:
        cmd += ['-map', f'[{label}]', '-an', '-c:v', 'libx264', '-threads', '3',
                '-preset', 'slow', '-crf', quality, '-maxrate', peak, '-bufsize', buffer,
                '-g', '25', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart',
                '-force_key_frames', '0,4.32,8.64', str(path)]
    items = []
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for scene_index, (name, directory, start) in enumerate(SCENES):
            parent = ROOT / 'assets' / directory
            path = parent / f'{name}.mp4'
            master = args.source_assets / directory / path.name
            native = master.with_name(f'{name}-hd.mp4')
            if native.is_file():
                master = native
            record = next(c for c in json.loads((parent / 'inventory.json').read_text())['clips'] if c['id'] == name)
            with ExitStack() as stack:
                pair = stack.enter_context(decode(master, start, LENGTH))
                mask = stack.enter_context(decode(args.football_mask, start, WIPE_END, True)) if scene_index == 0 else None
                for i in range(LENGTH):
                    packed = read_frame(pair.stdout, (H, W * 2, 3))
                    source = packed[:, :W]
                    if mask and i < WIPE_END:
                        source = highlight_selected(source, read_frame(mask.stdout, (H, W)))
                    encoder.stdin.write(wipe(source, packed[:, W:], i).tobytes())
                pair.wait()
                if pair.returncode or (mask and mask.wait()):
                    raise RuntimeError('FFmpeg failed to decode a selected clip.')
            entry = {'id': name, 'film_frames': [scene_index * LENGTH, (scene_index + 1) * LENGTH],
                     'pair': str(path.relative_to(ROOT)), 'pair_sha256': sha(path),
                     'first_pair_frame': start, 'source_fps': record['fps'],
                     'fps_conversion': 'FFmpeg fps=25 applied once to the two-panel pair after trim.'}
            if master.resolve() != path.resolve():
                entry['render_source_pair_sha256'] = sha(master)
            if name == 'sunset-football':
                entry.update(archive_frames=[start, start + LENGTH], mask_file=args.football_mask.name,
                             mask_sha256=sha(args.football_mask),
                             mask_display='Mint tint and contour on the source side of the frame, derived from the recorded binary selection.')
            if name == 'group-huddle':
                first = record['source_program_frames'][0] + start
                entry.update(program_frames=[first, first + LENGTH])
            if name == 'english-workbench':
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
                'clips': items, 'video_sha256': sha(video), 'poster_sha256': sha(poster),
                'lite_video': lite.name, 'lite_resolution': [576, 324], 'lite_sha256': sha(lite)}
    (OUTPUT / 'inventory.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
