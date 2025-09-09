# Video Cutter Web App

A simple web application that allows users to cut video segments using ffmpeg with a clean, modern interface.

## Features

- 🎬 Upload video files (.mp4, .mov, .avi)
- ⏰ Specify start and end times for cutting
- ✂️ Lossless video cutting using ffmpeg
- 📱 Responsive design with modern UI
- ⚡ Fast processing with progress indicators
- 🗑️ Automatic file cleanup after download

## Prerequisites

Before running this application, make sure you have:

1. **Node.js** (version 14 or higher)
2. **ffmpeg** installed on your system

### Installing ffmpeg

#### macOS (using Homebrew):
```bash
brew install ffmpeg
```

#### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install ffmpeg
```

#### Windows:
Download from [ffmpeg.org](https://ffmpeg.org/download.html) or use chocolatey:
```bash
choco install ffmpeg
```

## Installation

1. Clone or download this project
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

## Usage

1. Start the development server:
```bash
npm run dev
```

2. Open your browser and go to `http://localhost:3000`

3. Use the application:
   - Upload a video file (max 500MB)
   - Enter start time (e.g., `1:30` or `00:01:30`)
   - Enter end time (e.g., `2:22` or `00:02:22`)
   - Click "Cut Video Clip"
   - Wait for processing and download

## Time Format

The application accepts time in two formats:
- `MM:SS` (e.g., `1:30` for 1 minute 30 seconds)
- `HH:MM:SS` (e.g., `00:01:30` for 1 minute 30 seconds)

## Supported Video Formats

- MP4 (.mp4)
- QuickTime (.mov)
- AVI (.avi)

## File Size Limit

- Maximum file size: 500MB
- This can be adjusted in the API route if needed

## Technical Details

### Backend (API Route)
- Located at `pages/api/cut.js`
- Uses `formidable` for file uploads
- Executes ffmpeg commands for video processing
- Implements lossless cutting with `-c copy`
- Automatic cleanup of temporary files

### Frontend
- Built with Next.js and React
- Modern, responsive design
- Real-time validation and error handling
- Progress indicators during processing

### FFmpeg Command
The application uses this ffmpeg command for lossless cutting:
```bash
ffmpeg -i "input.mp4" -ss START_TIME -to END_TIME -c copy -avoid_negative_ts make_zero "output.mp4"
```

## Security Notes

- Files are automatically deleted after processing
- File type validation is implemented
- File size limits are enforced
- Input validation for time formats

## Troubleshooting

### Common Issues

1. **"ffmpeg not found" error**
   - Make sure ffmpeg is installed and in your PATH
   - Test by running `ffmpeg -version` in terminal

2. **File upload fails**
   - Check file size (must be under 500MB)
   - Ensure file format is supported (.mp4, .mov, .avi)

3. **Time format errors**
   - Use format: `MM:SS` or `HH:MM:SS`
   - Examples: `1:30`, `00:01:30`, `2:22`, `00:02:22`

4. **Processing fails**
   - Check that start time is before end time
   - Ensure times are within video duration
   - Check server logs for detailed error messages

## Development

To build for production:
```bash
npm run build
npm start
```

## License

MIT License - feel free to use and modify as needed.
