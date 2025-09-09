#!/usr/bin/env python3
"""
Video Analysis Script for Scene Detection and Embedding Extraction
"""

import sys
import json
import cv2
import numpy as np
import librosa
import torch
from transformers import CLIPProcessor, CLIPModel
import subprocess
import os
from scenedetect import detect, ContentDetector
import tempfile

def get_video_duration(video_path):
    """Get video duration using ffprobe"""
    cmd = [
        'ffprobe', '-v', 'quiet', '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1', video_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    return float(result.stdout.strip())

def extract_audio_features(video_path, segment_start, segment_end):
    """Extract audio features for a video segment"""
    try:
        # Extract audio segment using ffmpeg
        temp_audio = tempfile.NamedTemporaryFile(suffix='.wav', delete=False)
        cmd = [
            'ffmpeg', '-i', video_path, '-ss', str(segment_start),
            '-t', str(segment_end - segment_start), '-vn', '-acodec', 'pcm_s16le',
            '-ar', '16000', '-ac', '1', '-y', temp_audio.name
        ]
        subprocess.run(cmd, capture_output=True)
        
        # Load audio and extract features
        y, sr = librosa.load(temp_audio.name, sr=16000)
        
        # Extract MFCC features
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfccs_mean = np.mean(mfccs, axis=1)
        
        # Extract spectral features
        spectral_centroids = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
        spectral_rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)[0]
        zero_crossing_rate = librosa.feature.zero_crossing_rate(y)[0]
        
        # Combine features
        audio_features = np.concatenate([
            mfccs_mean,
            [np.mean(spectral_centroids)],
            [np.mean(spectral_rolloff)],
            [np.mean(zero_crossing_rate)]
        ])
        
        os.unlink(temp_audio.name)
        return audio_features.tolist()
        
    except Exception as e:
        print(f"Error extracting audio features: {e}")
        return None

def extract_video_frames(video_path, segment_start, segment_end, num_frames=5):
    """Extract frames from video segment"""
    try:
        cap = cv2.VideoCapture(video_path)
        fps = cap.get(cv2.CAP_PROP_FPS)
        
        frames = []
        frame_times = np.linspace(segment_start, segment_end, num_frames)
        
        for frame_time in frame_times:
            frame_number = int(frame_time * fps)
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
            ret, frame = cap.read()
            if ret:
                # Convert BGR to RGB
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                frames.append(frame_rgb)
        
        cap.release()
        return frames
        
    except Exception as e:
        print(f"Error extracting frames: {e}")
        return []

def get_clip_embeddings(frames):
    """Get CLIP embeddings for video frames"""
    try:
        # Load CLIP model
        model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
        processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
        
        embeddings = []
        for frame in frames:
            # Process frame
            inputs = processor(images=frame, return_tensors="pt")
            
            # Get image features
            with torch.no_grad():
                image_features = model.get_image_features(**inputs)
                # Normalize features
                image_features = image_features / image_features.norm(dim=-1, keepdim=True)
                embeddings.append(image_features.squeeze().numpy().tolist())
        
        return embeddings
        
    except Exception as e:
        print(f"Error getting CLIP embeddings: {e}")
        return []

def detect_scenes(video_path):
    """Detect scene boundaries in video"""
    try:
        scene_list = detect(video_path, ContentDetector())
        scenes = []
        for i, (start_time, end_time) in enumerate(scene_list):
            scenes.append({
                'scene_id': i,
                'start_time': start_time.get_seconds(),
                'end_time': end_time.get_seconds()
            })
        return scenes
    except Exception as e:
        print(f"Error detecting scenes: {e}")
        return []

def create_overlapping_segments(video_path, segment_duration=30, overlap=5):
    """Create overlapping segments for better matching"""
    duration = get_video_duration(video_path)
    segments = []
    
    start = 0
    segment_id = 0
    
    while start < duration:
        end = min(start + segment_duration, duration)
        segments.append({
            'segment_id': segment_id,
            'start_time': start,
            'end_time': end,
            'duration': end - start
        })
        start += segment_duration - overlap
        segment_id += 1
    
    return segments

def analyze_video(video_path, analysis_type='segments'):
    """Main function to analyze video"""
    try:
        print(f"Analyzing video: {video_path}")
        
        if analysis_type == 'scenes':
            segments = detect_scenes(video_path)
        else:
            segments = create_overlapping_segments(video_path)
        
        print(f"Found {len(segments)} segments")
        
        results = {
            'video_path': video_path,
            'segments': [],
            'total_duration': get_video_duration(video_path)
        }
        
        for segment in segments:
            print(f"Processing segment {segment['segment_id']}: {segment['start_time']:.2f}s - {segment['end_time']:.2f}s")
            
            # Extract audio features
            audio_features = extract_audio_features(
                video_path, 
                segment['start_time'], 
                segment['end_time']
            )
            
            # Extract video frames
            frames = extract_video_frames(
                video_path,
                segment['start_time'],
                segment['end_time']
            )
            
            # Get CLIP embeddings
            clip_embeddings = get_clip_embeddings(frames) if frames else []
            
            segment_data = {
                'segment_id': segment['segment_id'],
                'start_time': segment['start_time'],
                'end_time': segment['end_time'],
                'duration': segment['duration'],
                'audio_features': audio_features,
                'clip_embeddings': clip_embeddings,
                'num_frames': len(frames)
            }
            
            results['segments'].append(segment_data)
        
        return results
        
    except Exception as e:
        print(f"Error analyzing video: {e}")
        return None

def find_best_match(movie_segments, clip_segments):
    """Find best matching segments using embedding similarity"""
    try:
        best_matches = []
        
        for clip_segment in clip_segments:
            best_similarity = 0
            best_match = None
            
            for movie_segment in movie_segments:
                # Calculate audio similarity
                audio_sim = 0
                if (clip_segment['audio_features'] and 
                    movie_segment['audio_features']):
                    clip_audio = np.array(clip_segment['audio_features'])
                    movie_audio = np.array(movie_segment['audio_features'])
                    audio_sim = np.dot(clip_audio, movie_audio) / (
                        np.linalg.norm(clip_audio) * np.linalg.norm(movie_audio)
                    )
                
                # Calculate visual similarity
                visual_sim = 0
                if (clip_segment['clip_embeddings'] and 
                    movie_segment['clip_embeddings']):
                    clip_embeddings = np.array(clip_segment['clip_embeddings'])
                    movie_embeddings = np.array(movie_segment['clip_embeddings'])
                    
                    # Average similarity across all frame pairs
                    similarities = []
                    for clip_emb in clip_embeddings:
                        for movie_emb in movie_embeddings:
                            sim = np.dot(clip_emb, movie_emb) / (
                                np.linalg.norm(clip_emb) * np.linalg.norm(movie_emb)
                            )
                            similarities.append(sim)
                    visual_sim = np.mean(similarities) if similarities else 0
                
                # Combined similarity (weighted average)
                combined_sim = 0.4 * audio_sim + 0.6 * visual_sim
                
                if combined_sim > best_similarity:
                    best_similarity = combined_sim
                    best_match = {
                        'movie_segment': movie_segment,
                        'similarity': combined_sim,
                        'audio_similarity': audio_sim,
                        'visual_similarity': visual_sim
                    }
            
            if best_match and best_match['similarity'] > 0.3:  # Threshold
                best_matches.append(best_match)
        
        return best_matches
        
    except Exception as e:
        print(f"Error finding matches: {e}")
        return []

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python video_analyzer.py <movie_path> <clip_path>")
        sys.exit(1)
    
    movie_path = sys.argv[1]
    clip_path = sys.argv[2]
    
    print("Analyzing movie...")
    movie_analysis = analyze_video(movie_path)
    
    print("Analyzing clip...")
    clip_analysis = analyze_video(clip_path)
    
    if movie_analysis and clip_analysis:
        print("Finding matches...")
        matches = find_best_match(movie_analysis['segments'], clip_analysis['segments'])
        
        result = {
            'movie_analysis': movie_analysis,
            'clip_analysis': clip_analysis,
            'matches': matches
        }
        
        print(json.dumps(result, indent=2))
    else:
        print("Error: Failed to analyze videos")
        sys.exit(1)
