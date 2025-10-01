import React, { useState, useRef, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "../contexts/AuthContext";

export default function Home() {
  const router = useRouter();
  const { currentUser, userProfile, logout } = useAuth();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!currentUser) {
      router.push('/auth');
    }
  }, [currentUser, router]);
  
  // Service selection state
  const [activeService, setActiveService] = useState('subtitles');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const profileDropdownRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Shared states
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // SRT service states
  const [language, setLanguage] = useState('en');
  
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  
  // Caption Profile states
  const [captionProfile, setCaptionProfile] = useState({
    brandName: '',
    brandDescription: '',
    brandValues: '',
    targetAudience: '',
    brandVoice: '',
    contentGoals: '',
    brandPersonality: '',
    industry: '',
    previousCaptions: '',
    doNotUse: '',
    mustInclude: ''
  });
  
  
  // Thumbnail Generator service states
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailResults, setThumbnailResults] = useState(null);
  const [thumbnailVideoUrl, setThumbnailVideoUrl] = useState(null);
  const [thumbnailVideoDuration, setThumbnailVideoDuration] = useState(0);
  const [selectedTimestamp, setSelectedTimestamp] = useState(null);
  
  // Video ref for thumbnail preview
  const thumbnailVideoRef = useRef(null);
  
  // Universal Downloader service states
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloadResult, setDownloadResult] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  
  // Video Resizer service states
  const [resizerFile, setResizerFile] = useState(null);
  const [resizerLoading, setResizerLoading] = useState(false);
  const [resizerError, setResizerError] = useState('');
  const [resizerSuccess, setResizerSuccess] = useState('');
  const [selectedSize, setSelectedSize] = useState('1080x1920'); // Default to vertical
  const [resizeMode, setResizeMode] = useState('scale'); // 'scale' or 'crop'
  
  // Video Trimmer service states
  const [trimmerFile, setTrimmerFile] = useState(null);
  const [trimmerLoading, setTrimmerLoading] = useState(false);
  const [trimmerError, setTrimmerError] = useState('');
  const [trimmerSuccess, setTrimmerSuccess] = useState('');
  const [startTime, setStartTime] = useState('00:00:00');
  const [endTime, setEndTime] = useState('00:00:10');
  const [videoDuration, setVideoDuration] = useState(0);
  const [trimRanges, setTrimRanges] = useState([{ id: 1, start: '00:00:00', end: '00:00:10' }]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  
  
  // Helper function to format time
  const formatTime = (seconds) => {
    if (!seconds || seconds < 0) return '0:00';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
  };

  
  // Handle video scrubber
  const handleScrubberChange = (e) => {
    if (!thumbnailVideoRef.current) return;
    const time = parseFloat(e.target.value);
    thumbnailVideoRef.current.currentTime = time;
    setSelectedTimestamp(time);
  };
  
  // Transcript Generation service states
  const [transcriptFile, setTranscriptFile] = useState(null);
  const [transcriptResults, setTranscriptResults] = useState(null);
  const [transcriptLanguage, setTranscriptLanguage] = useState('en');
  
  
  
  // Video preview states
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoverTime, setHoverTime] = useState(null);
  const videoRef = useRef(null);

  // Video preview functions
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      // Start video preview at 1 second to avoid black frames
      videoRef.current.currentTime = 1;
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimelineClick = (e) => {
    if (videoRef.current && duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = clickX / rect.width;
      const newTime = percentage * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleTimelineHover = (e) => {
    if (duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const hoverX = e.clientX - rect.left;
      const percentage = hoverX / rect.width;
      const time = percentage * duration;
      setHoverTime(time);
    }
  };

  const handleTimelineLeave = () => {
    setHoverTime(null);
  };

  const parseTimeToSeconds = (timeStr) => {
    const parts = timeStr.split(':').map(Number);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    } else if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return 0;
  };



  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    processFile(selectedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };


  const togglePlatform = (platform) => {
    setSelectedPlatforms(prev => 
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  // Redirect to auth page if user is not authenticated
  useEffect(() => {
    if (currentUser === null) {
    router.push('/auth');
    }
  }, [currentUser, router]);

  // Show loading state while checking authentication
  if (currentUser === undefined) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: '#000000',
        color: '#ffffff'
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };



  const processTranscriptFile = (selectedFile) => {
    if (selectedFile) {
      const isVideo = selectedFile.type.startsWith('video/');
      if (isVideo) {
        if (selectedFile.size > 10 * 1024 * 1024 * 1024) { // 10GB limit
          setError("File size must be less than 10GB");
          return;
        }
        setTranscriptFile(selectedFile);
        setTranscriptResults(null); // Clear previous results
        setError("");
      } else {
        setError("Please select a valid video file");
      }
    }
  };

  const processThumbnailFile = (selectedFile) => {
    if (selectedFile) {
      const isVideo = selectedFile.type.startsWith('video/');
      if (isVideo) {
        if (selectedFile.size > 10 * 1024 * 1024 * 1024) { // 10GB limit
          setError("File size must be less than 10GB");
          return;
        }
        setThumbnailFile(selectedFile);
        setThumbnailResults(null); // Clear previous results
        setSelectedTimestamp(null); // Clear selected timestamp
        setError("");
        
        // Create video URL for preview
        const url = URL.createObjectURL(selectedFile);
        setThumbnailVideoUrl(url);
        
        // Get video duration
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          setThumbnailVideoDuration(video.duration);
        };
        video.src = url;
      } else {
        setError("Please select a valid video file");
      }
    }
  };




  const processFile = (selectedFile) => {
    if (selectedFile) {
      const isVideo = selectedFile.type.startsWith('video/');
      
      if (isVideo) {
        // Validate video file type
        const allowedVideoTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo'];
        if (!allowedVideoTypes.includes(selectedFile.type)) {
          setError("Please select a valid video file (.mp4, .mov, .avi)");
          setFile(null);
          return;
        }
        
        // Validate video file size (10GB limit)
        if (selectedFile.size > 10 * 1024 * 1024 * 1024) {
          setError("Video file size must be less than 10GB");
          setFile(null);
          return;
        }
        
        setFile(selectedFile);
        setError("");
        
        
      } else {
        setError("Please select a valid video file");
        setFile(null);
      }
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    console.log("Form submitted with:", { file: file?.name, cuts });

    // Validate that we have at least one complete cut
    const validCuts = cuts.filter(cut => cut.startTime && cut.endTime);
    console.log("Valid cuts:", validCuts);
    
    if (!file || validCuts.length === 0) {
      setError("Please fill in all fields");
      return;
    }

    // Validate time format for all cuts
    const timeRegex = /^(\d{1,2}:)?\d{1,2}:\d{1,2}$/;
    for (const cut of validCuts) {
      console.log(`Validating cut: startTime="${cut.startTime}", endTime="${cut.endTime}"`);
      console.log(`Start time test: ${timeRegex.test(cut.startTime)}, End time test: ${timeRegex.test(cut.endTime)}`);
      if (!timeRegex.test(cut.startTime) || !timeRegex.test(cut.endTime)) {
        setError("Invalid time format. Use HH:MM:SS or MM:SS (e.g., 1:30 or 00:01:30)");
        return;
      }
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("cuts", JSON.stringify(validCuts));

      console.log("Sending request with:", { 
        fileName: file.name, 
        fileSize: file.size, 
        cuts: validCuts 
      });

      const response = await fetch("/api/cut", { 
        method: "POST", 
        body: formData 
      });

      console.log("Response status:", response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to process video");
      }

      // Create download link
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      
      // Set appropriate filename based on number of cuts
      if (validCuts.length === 1) {
        a.download = `clip_${Date.now()}.mp4`;
      } else {
        a.download = `video_clips_${Date.now()}.zip`;
      }
      
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccess(`Successfully downloaded ${validCuts.length} video clip(s)!`);
      
      // Auto-hide success message after 1 second
      setTimeout(() => {
        setSuccess("");
    }, 1000);
      
      // Reset form
      setFile(null);
      setCuts([{ id: 1, startTime: "", endTime: "" }]);
      setNextCutId(2);
      document.getElementById('file-input').value = '';

    } catch (err) {
      setError(err.message || "An error occurred while processing the video");
    } finally {
      setLoading(false);
    }
  };

  const handleSrtSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a video file");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("language", language);

      console.log("Sending SRT request with:", { 
        fileName: file.name, 
        fileSize: file.size,
        language: language
      });

      const response = await fetch("/api/srt", { 
        method: "POST", 
        body: formData 
      });

      console.log("SRT Response status:", response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate SRT file");
      }

      // Create download link for SRT file
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `subtitles_${Date.now()}.srt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      
      // Reset form
      setFile(null);
      document.getElementById('srt-file-input').value = '';

    } catch (err) {
      setError(err.message || "An error occurred while generating SRT file");
    } finally {
      setLoading(false);
    }
  };

  const handleCaptionSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a video file");
      return;
    }

    if (selectedPlatforms.length === 0) {
      setError("Please select at least one platform for caption generation");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      
      if (file) {
        formData.append("file", file);
      }
      
      formData.append("language", language);
      formData.append("captionStyle", captionStyle);
      formData.append("brandTone", brandTone);
      formData.append("targetAudience", targetAudience);
      formData.append("customPrompt", customPrompt);
      formData.append("selectedPlatforms", JSON.stringify(selectedPlatforms));
      formData.append("userProfile", JSON.stringify(captionProfile));

      console.log("Sending caption request with:", { 
        fileName: file?.name, 
        fileSize: file?.size,
        language: language
      });

      const response = await fetch("/api/captions", { 
        method: "POST", 
        body: formData 
      });

      console.log("Caption Response status:", response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate captions");
      }

      const captionData = await response.json();
      
      // Store the captions for display
      setCaptions(captionData);
      setSuccess("Captions generated successfully! Check the results below.");
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        setSuccess("");
      }, 3000);
      
      // Reset form
      setFile(null);
      setImageFile(null);
      document.getElementById('caption-file-input').value = '';

    } catch (err) {
      setError(err.message || "An error occurred while generating captions");
    } finally {
      setLoading(false);
    }
  };



  const handleTranscriptSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!transcriptFile) {
      setError("Please select a video file");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", transcriptFile);
      formData.append("language", transcriptLanguage);

      const response = await fetch("/api/transcript", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate transcript");
      }

      const transcriptData = await response.json();
      setTranscriptResults(transcriptData);
      
      // Reset form
      setTranscriptFile(null);
      document.getElementById('transcript-file-input').value = '';
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleYouTubeSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!youtubeUrl.trim()) {
      setError("Please enter a YouTube URL");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/youtube-download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: youtubeUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to download video");
      }

      const downloadData = await response.json();
      setYoutubeResult(downloadData);
      setSuccess("Video downloaded successfully!");
      setTimeout(() => setSuccess(""), 3000);
      
      // Reset form
      setYoutubeUrl('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnailSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!thumbnailFile) {
      setError("Please select a video file");
      return;
    }

    if (!selectedTimestamp) {
      setError("Please select a timestamp by scrubbing through the video");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", thumbnailFile);
      formData.append("timestamp", selectedTimestamp.toString());

      const response = await fetch("/api/thumbnails", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate thumbnails");
      }

      const thumbnailData = await response.json();
      
      // Download the thumbnail directly
      const link = document.createElement('a');
      link.href = thumbnailData.thumbnail.downloadUrl;
      link.download = `thumbnail_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Keep the video and timestamp for additional downloads
      // Only reset the selected timestamp, keep the file and video URL
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Universal Downloader handler
  const handleDownloadSubmit = async (e) => {
    e.preventDefault();
    setDownloadError("");
    setDownloadResult(null);

    if (!downloadUrl.trim()) {
      setDownloadError("Please enter a video URL");
      return;
    }

    setDownloadLoading(true);

    try {
        const response = await fetch('/api/youtube-download-simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: downloadUrl.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Download failed');
      }

      // Directly trigger download
      const link = document.createElement('a');
      link.href = data.video.downloadUrl;
      link.download = data.video.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setDownloadUrl(''); // Clear the input after successful download
    } catch (err) {
      setDownloadError(err.message);
    } finally {
      setDownloadLoading(false);
    }
  };

  // Video Resizer handler
  const handleResizerSubmit = async (e) => {
    e.preventDefault();
    setResizerError("");
    setResizerSuccess("");

    if (!resizerFile) {
      setResizerError("Please select a video file");
      return;
    }

    setResizerLoading(true);

    try {
      const formData = new FormData();
      formData.append('video', resizerFile);
      formData.append('size', selectedSize);
      formData.append('mode', resizeMode);

        const response = await fetch('/api/resize-simple', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Resize failed');
      }

      setResizerSuccess(`Video resized successfully! New size: ${selectedSize}`);
      
      // Auto-dismiss success message after 3 seconds
      setTimeout(() => {
        setResizerSuccess('');
      }, 3000);
      
      // Trigger download
      const link = document.createElement('a');
      link.href = data.downloadUrl;
      link.download = data.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (err) {
      setResizerError(err.message);
      
      // Auto-dismiss error message after 5 seconds
      setTimeout(() => {
        setResizerError('');
      }, 5000);
    } finally {
      setResizerLoading(false);
    }
  };

  // Add new trim range
  const addTrimRange = () => {
    const newId = Math.max(...trimRanges.map(r => r.id)) + 1;
    setTrimRanges([...trimRanges, { id: newId, start: '00:00:00', end: '00:00:10' }]);
  };

  // Remove trim range
  const removeTrimRange = (id) => {
    if (trimRanges.length > 1) {
      setTrimRanges(trimRanges.filter(range => range.id !== id));
    }
  };

  // Update trim range
  const updateTrimRange = (id, field, value) => {
    setTrimRanges(trimRanges.map(range => 
      range.id === id ? { ...range, [field]: value } : range
    ));
  };

  // Video Trimmer handler
  const handleTrimmerSubmit = async (e) => {
    e.preventDefault();
    setTrimmerError("");
    setTrimmerSuccess("");

    if (!trimmerFile) {
      setTrimmerError("Please select a video file");
      return;
    }

    // Validate all trim ranges
    for (const range of trimRanges) {
      if (!range.start || !range.end) {
        setTrimmerError("Please enter both start and end times for all ranges");
        return;
      }
    }

    setTrimmerLoading(true);

    try {
      const formData = new FormData();
      formData.append('video', trimmerFile);
      formData.append('trimRanges', JSON.stringify(trimRanges));

        const response = await fetch('/api/trim-simple', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Trim failed');
      }

      setTrimmerSuccess(`Video trimmed successfully! Created ${data.totalClips} clip(s)`);
      
      // Auto-dismiss success message after 3 seconds
      setTimeout(() => {
        setTrimmerSuccess('');
      }, 3000);
      
      // Trigger downloads for all clips
      data.clips.forEach((clip, index) => {
        setTimeout(() => {
          const link = document.createElement('a');
          link.href = clip.downloadUrl;
          link.download = clip.filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 500); // Stagger downloads by 500ms
      });

    } catch (err) {
      setTrimmerError(err.message);
      
      // Auto-dismiss error message after 5 seconds
      setTimeout(() => {
        setTrimmerError('');
      }, 5000);
    } finally {
      setTrimmerLoading(false);
    }
  };



  const allServices = [
    { id: 'subtitles', name: 'SRT Generation', icon: '◈', description: 'Generate SRT subtitle files from video' },
    { id: 'transcript', name: 'Transcript Generation', icon: '◊', description: 'Generate clean text transcripts from video' },
    { id: 'thumbnails', name: 'Thumbnail Generator', icon: '◉', description: 'Generate thumbnails in multiple aspect ratios' },
    { id: 'downloader', name: 'Link Downloader', icon: '⬇', description: 'Download videos from YouTube, TikTok, Instagram, X, and more' },
    { id: 'resizer', name: 'Video Resizer', icon: '⧉', description: 'Resize, scale, and crop videos to different sizes' },
    { id: 'trimmer', name: 'Video Trimmer', icon: '✂', description: 'Trim videos by selecting start and end timestamps' },
  ];

  // Filter services based on search query
  const services = allServices.filter(service => 
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Head>
        <title>SubCut - Dashboard</title>
        <meta name="description" content="Professional video editing tools - trimming and subtitle generation" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="app-layout">

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          ☰
        </button>

        {/* Sidebar */}
        <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
              <div className="logo">
                <div className="logo-icon">✦</div>
                <span className="logo-text">SubCut</span>
              </div>
            {currentUser && (
              <div className="user-info">
                <div className="user-name">
                  {userProfile?.displayName || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}
            </div>
                <div className="user-email">
                  {userProfile?.email || currentUser?.email}
            </div>
                <div className="user-status">
                  <span className="status-dot"></span>
                  Online
          </div>
              </div>
            )}
        </div>

          <div className="search-container">
            <input
              type="text"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <nav className="sidebar-nav">
            {services.map(service => (
              <button
                key={service.id}
                className={`nav-item ${activeService === service.id ? 'active' : ''}`}
                onClick={() => setActiveService(service.id)}
              >
                <div className="nav-content">
                  <div className="nav-title-row">
                    <div className="nav-icon">{service.icon}</div>
                    <span className="nav-name">{service.name}</span>
                  </div>
                  <span className="nav-description">{service.description}</span>
                </div>
              </button>
            ))}
          </nav>
          
          <div className="sidebar-footer">
            <button className="logout-button" onClick={handleLogout}>
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          <div className="container">

            {activeService === 'trimming' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>Video Trimming</h2>
                  <p>Cut and trim your videos with precision timestamps</p>
                </div>
                
          <div className="form-container">
                  <form onSubmit={handleSubmit} className="video-form">
            <div className="form-group">
              <label htmlFor="file-input" className="file-label">
                <div 
                  className="file-input-wrapper"
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    id="file-input"
                    type="file"
                    accept="video/mp4,video/mov,video/avi"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  <div className="file-input-display">
                    {file ? (
                      <div className="file-selected">
                        <span className="file-name">{file.name}</span>
                        <span className="file-size">({(file.size / (1024 * 1024)).toFixed(1)} MB)</span>
                      </div>
                    ) : (
                      <div className="file-placeholder">
                        <span className="upload-icon">📁</span>
                        <span>Choose video file or drag & drop</span>
                        <span className="file-hint">Supports .mp4, .mov, .avi • Max 10GB</span>
                      </div>
                    )}
                  </div>
                </div>
              </label>
            </div>

            <div className="cuts-section">
              <div className="cuts-header">
                <h3>Timestamps</h3>
                <button type="button" onClick={addCut} className="add-cut-btn">
                  ➕ Add Another
                </button>
              </div>
              
              {cuts.map((cut, index) => (
                <div key={cut.id} className="cut-item">
                  <div className="cut-header">
                    <span className="cut-number">Cut {index + 1}</span>
                    {cuts.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeCut(cut.id)}
                        className="remove-cut-btn"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                  
                  <div className="time-inputs">
              <div className="form-group">
                      <label htmlFor={`start-time-${cut.id}`}>Start Time</label>
                <input
                        id={`start-time-${cut.id}`}
                        type="text"
                        placeholder="1:30 or 00:01:30"
                        value={cut.startTime}
                        onChange={(e) => updateCut(cut.id, 'startTime', e.target.value)}
                        className="time-input"
                      />
                      <small>Format: MM:SS or HH:MM:SS</small>
              </div>

                    <div className="form-group">
                      <label htmlFor={`end-time-${cut.id}`}>End Time</label>
                      <input
                        id={`end-time-${cut.id}`}
                        type="text"
                        placeholder="2:22 or 00:02:22"
                        value={cut.endTime}
                        onChange={(e) => updateCut(cut.id, 'endTime', e.target.value)}
                        className="time-input"
                      />
                      <small>Format: MM:SS or HH:MM:SS</small>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="error-message">
                <span className="error-icon">⚠️</span>
                {error}
              </div>
            )}

            {success && (
              <div className="success-message">
                <span className="success-icon">✅</span>
                {success}
              </div>
            )}

              <button 
                type="submit"
              disabled={loading || !file || cuts.every(cut => !cut.startTime || !cut.endTime)}
              className="submit-button"
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Processing Video...
                </>
              ) : (
                <>
                  {cuts.length === 1 ? 'Cut Selection' : `Cut ${cuts.length} Selections`}
                </>
              )}
              </button>
            </form>

          <div className="info-section">
            <h3>How to use:</h3>
            <ol>
              <li>Upload a video file (.mp4, .mov, or .avi)</li>
              <li>Enter start and end times for your first cut</li>
              <li>Click "Add Another" to create additional cuts from the same video</li>
              <li>Use the video preview to set precise timestamps</li>
              <li>Click "Cut Video Clip(s)" and wait for processing</li>
              <li>Your clipped video(s) will download automatically (as a zip file for multiple cuts)</li>
            </ol>
            
            <div className="features">
              <h4>Features:</h4>
              <ul>
                <li>✅ Lossless video cutting (no quality loss)</li>
                <li>✅ Fast processing with ffmpeg</li>
                <li>✅ Supports MP4, MOV, and AVI formats</li>
                <li>✅ Files up to 500MB</li>
                <li>✅ Multiple cuts from the same video</li>
                <li>✅ Automatic zip download for multiple clips</li>
                <li>✅ Automatic cleanup after download</li>
              </ul>
            </div>
          </div>
                </div>
              </div>
            )}

            {activeService === 'captions' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>Social Media Caption Generator</h2>
                  <p>Upload a video and get AI-generated social media captions for different platforms</p>
                </div>
                
                <div className="form-container">
                  <form onSubmit={handleCaptionSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="caption-file-input" className="file-label">
                        <div 
                          className="file-input-wrapper"
                          onDragOver={handleDragOver}
                          onDragEnter={handleDragEnter}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                        >
                          <input
                            id="caption-file-input"
                            type="file"
                            accept="video/mp4,video/mov,video/avi"
                            onChange={handleFileChange}
                            className="file-input"
                          />
                          <div className="file-input-display">
                            {file ? (
                              <div className="file-selected">
                                <div className="file-list">
                                  <div className="file-item">
                                    <span className="file-icon">🎬</span>
                                    <span className="file-name">{file.name}</span>
                                    <span className="file-size">({(file.size / (1024 * 1024)).toFixed(1)} MB)</span>
                                  </div>
                                </div>
                                <div className="file-actions">
                                  <button 
                                    type="button" 
                                    onClick={() => {
                                      setFile(null);
                                      setImageFile(null);
                                      document.getElementById('caption-file-input').value = '';
                                    }}
                                    className="clear-files-btn"
                                  >
                                    Clear All
              </button>
                                </div>
                              </div>
                            ) : (
                              <div className="file-placeholder">
                                <span className="upload-icon">📁</span>
                                <span>Choose video or image files</span>
                                <span className="file-hint">Supports .mp4, .mov, .avi, .jpg, .png, .gif, .webp</span>
                                <span className="file-hint">Max: 10GB for videos, 50MB for images</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    </div>

                    <div className="form-group">
                      <label htmlFor="caption-language-select">Language</label>
                      <select
                        id="caption-language-select"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="time-input"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="it">Italian</option>
                        <option value="pt">Portuguese</option>
                        <option value="ru">Russian</option>
                        <option value="ja">Japanese</option>
                        <option value="ko">Korean</option>
                        <option value="zh">Chinese</option>
                        <option value="ar">Arabic</option>
                        <option value="hi">Hindi</option>
                        <option value="auto">Auto-detect</option>
                      </select>
                      <span className="input-hint">Select the language of the content</span>
                    </div>

                    {/* User Profile Section */}
                    <div className="user-profile-section">
                      <h4>🎯 Your Brand Profile (Help AI Know You Better)</h4>
                      <p className="profile-description">
                        Fill out your brand details to get personalized captions that match your unique voice and style.
                      </p>
                      
                      <div className="profile-grid">
              <div className="form-group">
                          <label htmlFor="brand-name">Brand/Personal Name</label>
                <input
                            type="text"
                            id="brand-name"
                            value={captionProfile.brandName}
                            onChange={(e) => setCaptionProfile({...captionProfile, brandName: e.target.value})}
                            placeholder="e.g., TechStartup, John's Fitness, Creative Studio"
                            className="time-input"
                />
              </div>

                        <div className="form-group">
                          <label htmlFor="brand-description">What You Do</label>
                          <textarea
                            id="brand-description"
                            value={captionProfile.brandDescription}
                            onChange={(e) => setCaptionProfile({...captionProfile, brandDescription: e.target.value})}
                            placeholder="Brief description of your business, content, or personal brand"
                            className="time-input"
                            rows="2"
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="brand-values">Brand Values & Mission</label>
                          <textarea
                            id="brand-values"
                            value={captionProfile.brandValues}
                            onChange={(e) => setCaptionProfile({...captionProfile, brandValues: e.target.value})}
                            placeholder="What you stand for, your mission, core values"
                            className="time-input"
                            rows="2"
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="brand-voice">Your Brand Voice</label>
                          <textarea
                            id="brand-voice"
                            value={captionProfile.brandVoice}
                            onChange={(e) => setCaptionProfile({...captionProfile, brandVoice: e.target.value})}
                            placeholder="How you communicate: formal, casual, humorous, inspirational, etc."
                            className="time-input"
                            rows="2"
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="content-goals">Content Goals</label>
                          <textarea
                            id="content-goals"
                            value={captionProfile.contentGoals}
                            onChange={(e) => setCaptionProfile({...captionProfile, contentGoals: e.target.value})}
                            placeholder="What you want to achieve: educate, entertain, sell, build community, etc."
                            className="time-input"
                            rows="2"
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="industry">Industry/Niche</label>
                          <input
                            type="text"
                            id="industry"
                            value={captionProfile.industry}
                            onChange={(e) => setCaptionProfile({...captionProfile, industry: e.target.value})}
                            placeholder="e.g., Technology, Fitness, Fashion, Food, Education"
                            className="time-input"
                          />
                        </div>

                        <div className="form-group full-width">
                          <label htmlFor="must-include">Must Include (Keywords, Phrases, Hashtags)</label>
                          <textarea
                            id="must-include"
                            value={captionProfile.mustInclude}
                            onChange={(e) => setCaptionProfile({...captionProfile, mustInclude: e.target.value})}
                            placeholder="Specific words, phrases, or hashtags that should always appear in your captions"
                            className="time-input"
                            rows="2"
                          />
                        </div>

                        <div className="form-group full-width">
                          <label htmlFor="do-not-use">Never Use (Avoid These)</label>
                          <textarea
                            id="do-not-use"
                            value={captionProfile.doNotUse}
                            onChange={(e) => setCaptionProfile({...captionProfile, doNotUse: e.target.value})}
                            placeholder="Words, phrases, or styles you want to avoid"
                            className="time-input"
                            rows="2"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="caption-customization">
                      <h4>Customize Your Captions</h4>
                      
                      <div className="customization-grid">
                        <div className="form-group">
                          <label htmlFor="caption-style-select">Caption Style</label>
                          <select
                            id="caption-style-select"
                            value={captionStyle}
                            onChange={(e) => setCaptionStyle(e.target.value)}
                            className="time-input"
                          >
                            <option value="engaging">Engaging & Conversational</option>
                            <option value="professional">Professional & Business</option>
                            <option value="casual">Casual & Friendly</option>
                            <option value="humorous">Humorous & Witty</option>
                            <option value="inspirational">Inspirational & Motivational</option>
                            <option value="educational">Educational & Informative</option>
                            <option value="promotional">Promotional & Sales-focused</option>
                            <option value="storytelling">Storytelling & Narrative</option>
                            <option value="viral">Viral & Trending</option>
                            <option value="controversial">Controversial & Debate-worthy</option>
                            <option value="behind-scenes">Behind-the-Scenes & Authentic</option>
                            <option value="trending">Trending & Meme-based</option>
                            <option value="question-based">Question-based & Interactive</option>
                            <option value="list-format">List Format & Tips</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label htmlFor="brand-tone-select">Brand Tone</label>
                          <select
                            id="brand-tone-select"
                            value={brandTone}
                            onChange={(e) => setBrandTone(e.target.value)}
                            className="time-input"
                          >
                            <option value="professional">Professional</option>
                            <option value="friendly">Friendly & Approachable</option>
                            <option value="authoritative">Authoritative & Expert</option>
                            <option value="playful">Playful & Fun</option>
                            <option value="luxury">Luxury & Premium</option>
                            <option value="minimalist">Minimalist & Clean</option>
                            <option value="bold">Bold & Confident</option>
                            <option value="warm">Warm & Personal</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label htmlFor="target-audience-select">Target Audience</label>
                          <select
                            id="target-audience-select"
                            value={targetAudience}
                            onChange={(e) => setTargetAudience(e.target.value)}
                            className="time-input"
                          >
                            <option value="general">General Public</option>
                            <option value="millennials">Millennials (25-40)</option>
                            <option value="gen-z">Gen Z (18-25)</option>
                            <option value="professionals">Business Professionals</option>
                            <option value="entrepreneurs">Entrepreneurs & Founders</option>
                            <option value="creators">Content Creators</option>
                            <option value="students">Students & Young Adults</option>
                            <option value="parents">Parents & Families</option>
                            <option value="tech-savvy">Tech-Savvy Users</option>
                            <option value="luxury">Luxury Consumers</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label>Select Platforms</label>
                        <div className="platform-selection">
                          <div className="platform-grid">
                            {[
                              { id: 'instagram', name: 'Instagram' },
                              { id: 'tiktok', name: 'TikTok' },
                              { id: 'twitter', name: 'Twitter/X' },
                              { id: 'linkedin', name: 'LinkedIn' },
                              { id: 'facebook', name: 'Facebook' },
                              { id: 'youtube', name: 'YouTube' }
                            ].map(platform => (
                              <div
                                key={platform.id}
                                className={`platform-option ${selectedPlatforms.includes(platform.id) ? 'selected' : ''}`}
                                onClick={() => togglePlatform(platform.id)}
                              >
                                <span className="platform-name">{platform.name}</span>
                                <span className="platform-check">{selectedPlatforms.includes(platform.id) ? '✓' : ''}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="custom-prompt">Custom Instructions (Optional)</label>
                        <textarea
                          id="custom-prompt"
                          value={customPrompt}
                          onChange={(e) => setCustomPrompt(e.target.value)}
                          placeholder="Add specific instructions, brand voice notes, key messages, or hashtag preferences..."
                          className="custom-prompt-textarea"
                          rows="3"
                        />
                        <span className="input-hint">Examples: "Include #motivation hashtags", "Focus on sustainability", "Use emojis sparingly", "Mention our new product launch"</span>
                      </div>
                    </div>

                    {error && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                      </div>
                    )}

                    {success && (
                      <div className="success-message">
                        <span className="success-icon">✅</span>
                        {success}
                      </div>
                    )}

              <button 
                type="submit"
                      disabled={loading || !file}
                      className="submit-button"
              >
                      {loading ? "Generating Captions..." : "Generate Social Captions"}
              </button>
            </form>
                </div>

                {/* Caption Results Display */}
                {captions && (
                  <div className="caption-results">
                    <h3>Generated Social Media Captions</h3>
                    <div className="caption-content">
                      {captions.transcription && (
                        <div className="transcription-section">
                          <h4>Video Transcription:</h4>
                          <p className="transcription-text">{captions.transcription}</p>
            </div>
                      )}
                      
                      {captions.imageDescription && !captions.transcription && (
                        <div className="transcription-section">
                          <h4>Image Analysis:</h4>
                          <p className="transcription-text">{captions.imageDescription}</p>
                        </div>
                      )}
                      
                      {captions.imageDescription && captions.transcription && (
                        <div className="transcription-section">
                          <h4>Image Analysis:</h4>
                          <p className="transcription-text">{captions.imageDescription}</p>
                        </div>
                      )}
                      
                      <div className="captions-section">
                        <h4>Platform-Specific Captions:</h4>
                        <div className="captions-text">
                          {captions.captions.split('\n').map((line, index) => {
                            if (line.trim() === '') return <br key={index} />;
                            if (line.startsWith('**') && line.endsWith('**')) {
                              return <h5 key={index} className="platform-title">{line.replace(/\*\*/g, '')}</h5>;
                            }
                            return <p key={index} className="caption-line">{line}</p>;
                          })}
                        </div>
                      </div>
                      
                      <div className="caption-actions">
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(captions.captions);
                            setSuccess("Captions copied to clipboard!");
                            setTimeout(() => setSuccess(""), 2000);
                          }}
                          className="copy-button"
                        >
                          📋 Copy All Captions
              </button>
                        <button 
                          onClick={() => {
                            const blob = new Blob([captions.captions], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `captions_${Date.now()}.txt`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }}
                          className="download-button"
                        >
                          Download as Text
              </button>
            </div>
                    </div>
                  </div>
                )}
              </div>
            )}


            {activeService === 'youtube' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>YouTube Downloader</h2>
                  <p>Download YouTube videos in high quality MP4 format</p>
          </div>
                
                <div className="form-container">
                  <form onSubmit={handleYouTubeSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="youtube-url-input" className="file-label">
                        <span className="upload-title">📺 YouTube URL</span>
                        <div className="url-input-wrapper">
                          <input
                            id="youtube-url-input"
                            type="url"
                            value={youtubeUrl}
                            onChange={(e) => setYoutubeUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="url-input"
                          />
                          <div className="url-hint">
                            <span className="hint-icon">💡</span>
                            <span>Paste any YouTube video URL to download</span>
        </div>
                        </div>
                      </label>
      </div>

                    {error && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                      </div>
                    )}

                    {success && (
                      <div className="success-message">
                        <span className="success-icon">✅</span>
                        {success}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={loading || !youtubeUrl.trim()}
                      className="submit-button"
                    >
                      {loading ? (
                        <>
                          <span className="spinner"></span>
                          Downloading...
                        </>
                      ) : (
                        '📥 Download Video'
                      )}
              </button>
                  </form>
                </div>

                {/* YouTube Download Results */}
                {youtubeResult && (
                  <div className="youtube-results">
                    <h3>📺 Download Complete</h3>
                    <div className="youtube-content">
                      <div className="video-info">
                        <div className="info-item">
                          <span className="info-label">Title:</span>
                          <span className="info-value">{youtubeResult.video.title}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Channel:</span>
                          <span className="info-value">{youtubeResult.video.uploader}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Duration:</span>
                          <span className="info-value">{youtubeResult.video.duration}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">File Size:</span>
                          <span className="info-value">{youtubeResult.video.size}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Quality:</span>
                          <span className="info-value">{youtubeResult.video.quality}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">FPS:</span>
                          <span className="info-value">{youtubeResult.video.fps}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Format:</span>
                          <span className="info-value">{youtubeResult.video.format?.toUpperCase()}</span>
                        </div>
                      </div>
                      
                      <div className="download-actions">
                        <a 
                          href={youtubeResult.video.downloadUrl}
                          download
                          className="download-btn"
                        >
                          📥 Download MP4
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeService === 'thumbnails' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>Thumbnail Generator</h2>
                  <p>Generate high-quality thumbnails in multiple aspect ratios from your videos</p>
                </div>
                
                <div className="form-container">
                  <form onSubmit={handleThumbnailSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="thumbnail-file-input" className="file-label">
                        <div 
                          className="file-input-wrapper"
                          onDragOver={handleDragOver}
                          onDragEnter={handleDragEnter}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = e.dataTransfer.files;
                            if (files.length > 0) {
                              processThumbnailFile(files[0]);
                            }
                          }}
                        >
                          <input
                            id="thumbnail-file-input"
                            type="file"
                            accept="video/mp4,video/mov,video/avi"
                            onChange={(e) => processThumbnailFile(e.target.files[0])}
                            className="file-input"
                          />
                          <div className="file-input-display">
                            {thumbnailFile ? (
                              <div className="file-selected">
                                <div className="file-list">
                                  <div className="file-item">
                                    <span className="file-name">{thumbnailFile.name}</span>
                                    <span className="file-size">({(thumbnailFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="file-placeholder">
                                <span className="upload-icon">📁</span>
                                <span>Choose a video file</span>
                                <span className="file-hint">Supports .mp4, .mov, .avi</span>
                                <span className="file-hint">Max: 10GB</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    </div>

                    {/* Video Scrubber for Custom Thumbnail Selection */}
                    {thumbnailVideoUrl && (
                      <div className="form-group">
                        <div className="video-scrubber-container">
                          <h4>Select Your Custom Frame</h4>
                          <p className="scrubber-instructions">
                            Drag the scrubber to find the perfect moment for your thumbnail
                          </p>
                          
                          <div className="video-preview-container">
                            <video
                              ref={thumbnailVideoRef}
                              src={thumbnailVideoUrl}
                              className="preview-video"
                              muted
                              preload="metadata"
                              onLoadedMetadata={() => {
                                if (thumbnailVideoRef.current) {
                                  setThumbnailVideoDuration(thumbnailVideoRef.current.duration);
                                }
                              }}
                            />
                            
                            <div className="scrubber-container">
                              <input
                                type="range"
                                min="0"
                                max={thumbnailVideoDuration || 0}
                                step="0.1"
                                value={selectedTimestamp || 0}
                                onChange={handleScrubberChange}
                                className="video-scrubber"
                              />
                              <div className="time-display">
                                <span>{formatTime(selectedTimestamp || 0)}</span>
                                <span>{formatTime(thumbnailVideoDuration)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {error && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                      </div>
                    )}

                    {success && (
                      <div className="success-message">
                        <span className="success-icon">✅</span>
                        {success}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={loading || !thumbnailFile || !selectedTimestamp}
                      className="submit-button"
                    >
                      {loading ? (
                        <>
                          <span className="spinner"></span>
                          Generating Thumbnail...
                        </>
                      ) : (
                        `Generate Thumbnail${selectedTimestamp ? ` (${formatTime(selectedTimestamp)})` : ''}`
                      )}
              </button>
                  </form>
            </div>

              </div>
            )}


            {activeService === 'transcript' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>Transcript Generation</h2>
                  <p>Upload a video and get a clean text transcript using AI speech recognition</p>
                </div>
                
                <div className="form-container">
                  <form onSubmit={handleTranscriptSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="transcript-file-input" className="file-label">
                        <div 
                          className="file-input-wrapper"
                          onDragOver={handleDragOver}
                          onDragEnter={handleDragEnter}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = e.dataTransfer.files;
                            if (files.length > 0) {
                              processTranscriptFile(files[0]);
                            }
                          }}
                        >
                          <input
                            id="transcript-file-input"
                            type="file"
                            accept="video/mp4,video/mov,video/avi"
                            onChange={(e) => processTranscriptFile(e.target.files[0])}
                            className="file-input"
                          />
                          <div className="file-input-display">
                            {transcriptFile ? (
                              <div className="file-selected">
                                <div className="file-list">
                                  <div className="file-item">
                                    <span className="file-name">{transcriptFile.name}</span>
                                    <span className="file-size">({(transcriptFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="file-placeholder">
                                <span className="upload-icon">📁</span>
                                <span>Choose video file or drag & drop</span>
                                <span className="file-hint">Supports .mp4, .mov, .avi • Max 10GB</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    </div>

                    <div className="form-group">
                      <label htmlFor="transcript-language-select">Language</label>
                      <select
                        id="transcript-language-select"
                        value={transcriptLanguage}
                        onChange={(e) => setTranscriptLanguage(e.target.value)}
                        className="time-input"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="it">Italian</option>
                        <option value="pt">Portuguese</option>
                        <option value="ru">Russian</option>
                        <option value="ja">Japanese</option>
                        <option value="ko">Korean</option>
                        <option value="zh">Chinese</option>
                        <option value="ar">Arabic</option>
                        <option value="hi">Hindi</option>
                        <option value="auto">Auto-detect</option>
                      </select>
                    </div>

                    {error && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                      </div>
                    )}

                    {success && (
                      <div className="success-message">
                        <span className="success-icon">✅</span>
                        {success}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={loading || !transcriptFile}
                      className="submit-button"
                    >
                      {loading ? (
                        <>
                          <span className="spinner"></span>
                          Generating Transcript...
                        </>
                      ) : (
                        'Generate Transcript'
                      )}
                    </button>
                  </form>
                </div>

                {/* Transcript Results Display */}
                {transcriptResults && (
                  <div className="transcript-results">
                    <h3>Generated Transcript</h3>
                    <div className="transcript-content">
                      <div className="transcript-info">
                        <p><strong>Language:</strong> {transcriptResults.language}</p>
                        <p><strong>Duration:</strong> {transcriptResults.duration}</p>
                        <p><strong>Word Count:</strong> {transcriptResults.wordCount}</p>
                      </div>
                      
                      <div className="transcript-text">
                        <h4>Transcript:</h4>
                        <div className="transcript-display">
                          {transcriptResults.transcript}
                        </div>
                      </div>
                      
                      <div className="transcript-actions">
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(transcriptResults.transcript);
                            setSuccess("Transcript copied to clipboard!");
                            setTimeout(() => setSuccess(""), 2000);
                          }}
                          className="copy-button"
                        >
                          Copy Transcript
                        </button>
                        <button 
                          onClick={() => {
                            const blob = new Blob([transcriptResults.transcript], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `transcript_${Date.now()}.txt`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }}
                          className="download-button"
                        >
                          Download as Text
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            )}

            {activeService === 'subtitles' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>SRT Subtitle Generation</h2>
                  <p>Upload a video and get an SRT subtitle file automatically generated</p>
                </div>
                
                <div className="form-container">
                  <form onSubmit={handleSrtSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="srt-file-input" className="file-label">
                        <div 
                          className="file-input-wrapper"
                          onDragOver={handleDragOver}
                          onDragEnter={handleDragEnter}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                        >
                          <input
                            id="srt-file-input"
                            type="file"
                            accept="video/mp4,video/mov,video/avi"
                            onChange={handleFileChange}
                            className="file-input"
                          />
                          <div className="file-input-display">
                            {file ? (
                              <div className="file-selected">
                                <span className="file-name">{file.name}</span>
                                <span className="file-size">({(file.size / (1024 * 1024)).toFixed(1)} MB)</span>
                              </div>
                            ) : (
                              <div className="file-placeholder">
                                <span className="upload-icon">📁</span>
                                <span>Choose video file or drag & drop</span>
                                <span className="file-hint">Supports .mp4, .mov, .avi • Max 10GB</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    </div>

                    <div className="form-group">
                      <label htmlFor="language-select">Language</label>
                      <select
                        id="language-select"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="time-input"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="it">Italian</option>
                        <option value="pt">Portuguese</option>
                        <option value="ru">Russian</option>
                        <option value="ja">Japanese</option>
                        <option value="ko">Korean</option>
                        <option value="zh">Chinese</option>
                        <option value="ar">Arabic</option>
                        <option value="hi">Hindi</option>
                        <option value="auto">Auto-detect</option>
                      </select>
                    </div>

                    {error && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                      </div>
                    )}

                    {success && (
                      <div className="success-message">
                        <span className="success-icon">✅</span>
                        {success}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={loading || !file}
                      className="submit-button"
                    >
                      {loading ? (
                        <>
                          <span className="spinner"></span>
                          Generating SRT...
                        </>
                      ) : (
                        'Generate SRT File'
                      )}
                    </button>
                  </form>

                </div>
              </div>
            )}

            {activeService === 'downloader' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>Link Downloader</h2>
                  <p>Download videos from YouTube, TikTok, Instagram, X (Twitter), and more platforms in lossless quality</p>
                </div>
                
                <div className="form-container">
                  <form onSubmit={handleDownloadSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="download-url">Video URL</label>
                      <input
                        id="download-url"
                        type="text"
                        value={downloadUrl}
                        onChange={(e) => setDownloadUrl(e.target.value)}
                        placeholder="Paste video URL here (YouTube, TikTok, Instagram, X, etc.)"
                        className="time-input"
                        required
                      />
                    </div>

                    {downloadError && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {downloadError}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={downloadLoading || !downloadUrl.trim()}
                      className="submit-button"
                    >
                      {downloadLoading ? (
                        <>
                          <span className="spinner"></span>
                          Downloading...
                        </>
                      ) : (
                        'Download Video'
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeService === 'resizer' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>Video Resizer</h2>
                  <p>Resize, scale, and crop videos to different sizes for social media platforms</p>
                </div>
                
                <div className="form-container">
                  <form onSubmit={handleResizerSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="resizer-file-input" className="file-label">
                        <div 
                          className="file-input-wrapper"
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDragEnter={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDragLeave={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = e.dataTransfer.files;
                            if (files && files.length > 0) {
                              setResizerFile(files[0]);
                            }
                          }}
                        >
                          <input
                            id="resizer-file-input"
                            type="file"
                            accept="video/mp4,video/mov,video/avi"
                            onChange={(e) => setResizerFile(e.target.files[0])}
                            className="file-input"
                          />
                          <div className="file-input-display">
                            {resizerFile ? (
                              <div className="file-selected">
                                <span className="file-name">{resizerFile.name}</span>
                                <span className="file-size">({(resizerFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                              </div>
                            ) : (
                              <div className="file-placeholder">
                                <span className="upload-icon">📁</span>
                                <span>Choose video file or drag & drop</span>
                                <span className="file-hint">Supports .mp4, .mov, .avi • Max 10GB</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    </div>

                    <div className="form-group">
                      <label htmlFor="resize-mode">Resize Mode</label>
                      <select
                        id="resize-mode"
                        value={resizeMode}
                        onChange={(e) => setResizeMode(e.target.value)}
                        className="time-input"
                      >
                        <option value="scale">Scale (Fit to size)</option>
                        <option value="crop">Crop (Remove black bars)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="size-select">Target Size</label>
                      <select
                        id="size-select"
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="time-input"
                      >
                        <optgroup label="Vertical (Stories/Reels)">
                          <option value="1080x1920">1080x1920 (9:16) - Instagram/TikTok Stories</option>
                          <option value="1080x1350">1080x1350 (4:5) - Instagram Post</option>
                          <option value="1080x1080">1080x1080 (1:1) - Instagram Square</option>
                        </optgroup>
                        <optgroup label="Horizontal (YouTube/Landscape)">
                          <option value="1920x1080">1920x1080 (16:9) - YouTube HD</option>
                          <option value="1280x720">1280x720 (16:9) - YouTube 720p</option>
                          <option value="854x480">854x480 (16:9) - YouTube 480p</option>
                        </optgroup>
                        <optgroup label="Custom Sizes">
                          <option value="1080x608">1080x608 (16:9) - Wide</option>
                          <option value="720x1280">720x1280 (9:16) - Mobile</option>
                          <option value="640x640">640x640 (1:1) - Square</option>
                        </optgroup>
                      </select>
                    </div>

                    {resizerError && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {resizerError}
                      </div>
                    )}

                    {resizerSuccess && (
                      <div className="success-message">
                        <span className="success-icon">✅</span>
                        {resizerSuccess}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={resizerLoading || !resizerFile}
                      className="submit-button"
                    >
                      {resizerLoading ? (
                        <>
                          <span className="spinner"></span>
                          Resizing Video...
                        </>
                      ) : (
                        'Resize Video'
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeService === 'trimmer' && (
              <div className="service-content">
                <div className="service-header">
                  <h2>Video Trimmer</h2>
                  <p>Trim videos by selecting start and end timestamps with lossless quality</p>
                </div>
                
                <div className="form-container">
                  <form onSubmit={handleTrimmerSubmit} className="video-form">
                    <div className="form-group">
                      <label htmlFor="trimmer-file-input" className="file-label">
                        <div 
                          className="file-input-wrapper"
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDragEnter={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDragLeave={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = e.dataTransfer.files;
                            if (files && files.length > 0) {
                              setTrimmerFile(files[0]);
                            }
                          }}
                        >
                          <input
                            id="trimmer-file-input"
                            type="file"
                            accept="video/mp4,video/mov,video/avi"
                            onChange={(e) => setTrimmerFile(e.target.files[0])}
                            className="file-input"
                          />
                          <div className="file-input-display">
                            {trimmerFile ? (
                              <div className="file-selected">
                                <span className="file-name">{trimmerFile.name}</span>
                                <span className="file-size">({(trimmerFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                              </div>
                            ) : (
                              <div className="file-placeholder">
                                <span className="upload-icon">📁</span>
                                <span>Choose video file or drag & drop</span>
                                <span className="file-hint">Supports .mp4, .mov, .avi • Max 10GB</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    </div>

                    <div className="form-group">
                      <label>Trim Ranges</label>
                      {trimRanges.map((range, index) => (
                        <div key={range.id} className="trim-range">
                          <div className="trim-range-header">
                            <span className="trim-range-label">Clip {index + 1}</span>
                            {trimRanges.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeTrimRange(range.id)}
                                className="remove-trim-btn"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                          <div className="trim-inputs">
                            <div className="trim-input-group">
                              <label htmlFor={`start-${range.id}`}>Start (HH:MM:SS)</label>
                              <input
                                id={`start-${range.id}`}
                                type="text"
                                value={range.start}
                                onChange={(e) => updateTrimRange(range.id, 'start', e.target.value)}
                                placeholder="00:00:00"
                                className="time-input"
                                pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
                                required
                              />
                            </div>
                            <div className="trim-input-group">
                              <label htmlFor={`end-${range.id}`}>End (HH:MM:SS)</label>
                              <input
                                id={`end-${range.id}`}
                                type="text"
                                value={range.end}
                                onChange={(e) => updateTrimRange(range.id, 'end', e.target.value)}
                                placeholder="00:00:10"
                                className="time-input"
                                pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
                                required
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addTrimRange}
                        className="add-trim-btn"
                      >
                        + Add Another Clip
                      </button>
                    </div>

                    {trimmerError && (
                      <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {trimmerError}
                      </div>
                    )}

                    {trimmerSuccess && (
                      <div className="success-message">
                        <span className="success-icon">✅</span>
                        {trimmerSuccess}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={trimmerLoading || !trimmerFile}
                      className="submit-button"
                    >
                      {trimmerLoading ? (
                        <>
                          <span className="spinner"></span>
                          Trimming Video...
                        </>
                      ) : (
                        `Trim Video (${trimRanges.length} clip${trimRanges.length > 1 ? 's' : ''})`
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>


      <style jsx>{`
        :global(html) {
          background: #000000;
        }
        
        :global(body) {
          background: #000000;
        }
        
        .app-layout {
          display: flex;
          min-height: 100vh;
          background: #000000;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          width: 320px;
          height: 100vh;
          background: linear-gradient(180deg, #0f0519 0%, #1a0d3a 50%, #0f0519 100%) !important;
          border-right: 1px solid #2d1b69;
          display: flex;
          flex-direction: column;
          z-index: 99;
        }


        .sidebar-header {
          padding: 1.5rem;
          background: transparent;
        }

        .user-info {
          margin-top: 1rem;
          padding-top: 1rem;
        }

        .user-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: #ffffff;
          margin-bottom: 0.25rem;
        }

        .user-email {
          font-size: 0.75rem;
          color: #cccccc;
        }

        .user-status {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 0.5rem;
          margin-top: 0.5rem;
          font-size: 0.7rem;
          color: #888888;
        }

        .status-dot {
          width: 12px;
          height: 12px;
          background: #00ff00;
          border-radius: 50%;
          animation: pulse 2s infinite;
          box-shadow: 0 0 8px rgba(0, 255, 0, 1);
          border: 2px solid #ffffff;
        }

        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }

        .search-container {
          padding: 1rem;
          border-bottom: none;
          background: transparent;
        }

        .search-input {
          width: 100%;
          padding: 0.75rem;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #ffffff;
          font-size: 0.875rem;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          transition: border-color 0.3s ease;
          box-sizing: border-box;
        }

        .search-input:focus {
          outline: none;
          border-color: #555555;
        }

        .search-input::placeholder {
          color: #666666;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .logo-icon {
          font-size: 1.5625rem;
          color: #ffffff;
          font-weight: 400;
        }

        .logo-text {
          font-size: 1.5625rem;
          font-weight: 600;
          color: #ffffff;
        }

        .sidebar-nav {
          flex: 1;
          padding: 1rem 0;
          background: transparent;
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: none;
          background: transparent;
        }

        .sidebar-bottom {
          padding: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: flex-start;
          align-items: center;
        }

        .settings-button {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: none;
          background: rgba(26, 26, 26, 0.6);
          backdrop-filter: blur(10px);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #a1a1aa;
        }

        .settings-button:hover {
          background: rgba(59, 130, 246, 0.15);
          color: #ffffff;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .settings-icon {
          font-size: 1.25rem;
        }

        .nav-item {
          width: calc(100% - 2rem);
          margin: 0.25rem 1rem;
          padding: 0.5rem 1rem;
          border: 1px solid #333333;
          border-bottom: 1px solid #333333;
          background: transparent;
          border-radius: 8px;
          text-align: left;
          cursor: pointer;
          display: block;
          transition: all 0.3s ease;
          color: #cccccc;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
        }

        .nav-content {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          width: 100%;
        }

        .nav-title-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .nav-icon {
          font-size: 1.25rem;
          color: #ffffff;
          width: 24px;
          text-align: center;
        }

        .nav-text {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .nav-name {
          font-size: 1rem;
          font-weight: 500;
          color: #cccccc;
          margin-bottom: 0.25rem;
        }

        .nav-description {
          font-size: 0.875rem;
          color: #999999;
          line-height: 1.3;
          text-align: left;
        }

        .nav-item:hover {
          background: transparent;
          transform: translateX(2px);
        }

        .nav-item:hover .nav-name {
          color: #ffffff;
        }

        .nav-item:hover .nav-description {
          color: #cccccc;
        }

        .nav-item.active {
          background: transparent;
          border: 2px solid #3b82f6;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3);
        }

        .nav-item.active .nav-name {
          color: #ffffff;
          font-weight: 600;
        }

        .nav-item.active .nav-description {
          color: #cccccc;
        }

        .logout-button {
          width: 100%;
          padding: 0.75rem 1rem;
          border: none;
          background: transparent;
          color: #cccccc;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          transition: all 0.3s ease;
        }

        .logout-button:hover {
          background: transparent;
          color: #ffffff;
        }

        .nav-icon {
          font-size: 1.25rem;
          width: 20px;
          text-align: center;
          color: #3b82f6;
        }

        .nav-content {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          text-align: left;
          align-items: flex-start;
        }

        .nav-name {
          font-weight: 600;
          color: #ffffff;
          font-size: 0.9rem;
          text-align: left;
        }

        .nav-description {
          font-size: 0.75rem;
          color: #a1a1aa;
          line-height: 1.3;
          text-align: left;
        }


        .button-icon {
          font-size: 1rem;
        }

        .settings-dropdown-container {
          position: relative;
        }

        .settings-dropdown {
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          width: 280px;
          background: rgba(26, 26, 26, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
          z-index: 1000;
          margin-bottom: 0.5rem;
        }

        .settings-dropdown-header {
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .profile-avatar {
          width: 40px;
          height: 40px;
          background: rgba(59, 130, 246, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          border: 1px solid rgba(59, 130, 246, 0.3);
        }

        .profile-info {
          flex: 1;
        }

        .profile-name {
          font-weight: 600;
          color: #ffffff;
          font-size: 0.875rem;
        }

        .profile-email {
          color: #a1a1aa;
          font-size: 0.75rem;
          margin-top: 0.125rem;
        }

        .settings-dropdown-divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
          margin: 0.5rem 0;
        }

        .settings-dropdown-menu {
          padding: 0.5rem 0;
        }

        .settings-menu-item {
          width: 100%;
          padding: 0.75rem 1rem;
          border: none;
          background: transparent;
          text-align: left;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #ffffff;
          font-size: 0.875rem;
          transition: background-color 0.2s ease;
          text-decoration: none;
        }

        .settings-menu-item:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .settings-menu-item.logout-item {
          color: #ef4444;
        }

        .settings-menu-item.logout-item:hover {
          background: rgba(239, 68, 68, 0.1);
        }



        .menu-icon {
          font-size: 1rem;
          width: 16px;
          text-align: center;
        }

        .main-content {
          flex: 1;
          overflow-y: auto;
          padding: 2rem;
          margin-left: 320px;
          background: #0a0412;
          min-height: 100vh;
        }

        .service-content {
          padding: 2rem;
          background: transparent;
          border: none;
        }



        .service-header {
          margin-bottom: 2rem;
          text-align: center;
        }

        .service-header h2 {
          margin: 0 0 0.5rem 0;
          font-size: 2rem;
          font-weight: 700;
          color: #ffffff;
        }

        .service-header p {
          margin: 0;
          font-size: 1.1rem;
          color: #a1a1aa;
        }

        .site-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 1rem 0;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo h1 {
          margin: 0;
          font-size: 1.8rem;
          font-weight: 700;
        }

        .tagline {
          font-size: 0.9rem;
          opacity: 0.9;
          font-weight: 300;
        }

        .header-nav {
          display: flex;
          gap: 2rem;
        }

        .nav-link {
          color: white;
          text-decoration: none;
          font-weight: 500;
          transition: opacity 0.3s ease;
        }

        .nav-link:hover {
          opacity: 0.8;
        }



        body {
          margin: 0;
          padding: 0;
          color: #ffffff;
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }



        .site-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
          padding: 0.75rem 0;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          display: flex;
          align-items: center;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 3rem 2rem;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
          background: transparent;
          min-height: 100vh;
        }


        .logo-container {
          display: flex;
          align-items: center;
        }

        .minimal-logo {
          position: relative;
          width: 40px;
          height: 40px;
        }

        .logo-shape {
          position: relative;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: #1f2937;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          box-shadow: 0 3px 8px rgba(31, 41, 55, 0.3);
        }

        .shape-1 {
          position: absolute;
          width: 12px;
          height: 2px;
          background: transparent;
          border-radius: 1px;
          top: 10px;
          left: 10px;
          animation: slide 2s ease-in-out infinite;
        }

        .shape-2 {
          position: absolute;
          width: 2px;
          height: 12px;
          background: transparent;
          border-radius: 1px;
          top: 10px;
          right: 10px;
          animation: slide 2s ease-in-out infinite 0.3s;
        }

        .shape-3 {
          position: absolute;
          width: 10px;
          height: 2px;
          background: transparent;
          border-radius: 1px;
          bottom: 10px;
          left: 10px;
          animation: slide 2s ease-in-out infinite 0.6s;
        }

        .shape-4 {
          position: absolute;
          width: 2px;
          height: 10px;
          background: transparent;
          border-radius: 1px;
          bottom: 10px;
          right: 10px;
          animation: slide 2s ease-in-out infinite 0.9s;
        }

        .header-description {
          font-size: 1.1rem;
          color: #6b7280;
          margin: 0;
          font-weight: 400;
          max-width: 600px;
          margin: 0 auto;
        }

        @keyframes slide {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.8); }
        }

        .form-container {
          background: rgba(26, 26, 26, 0.6);
          backdrop-filter: blur(15px);
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 3rem;
        }

        .video-form {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .form-group label {
          font-weight: 600;
          color: #ffffff;
          font-size: 0.875rem;
          letter-spacing: 0.025em;
        }

        .file-label {
          cursor: pointer;
        }

        .file-input-wrapper {
          position: relative;
        }

        .file-input {
          position: absolute;
          opacity: 0;
          width: 100%;
          height: 100%;
          cursor: pointer;
        }

        .file-input-display {
          border: 2px dashed #333333;
          border-radius: 12px;
          padding: 3rem 2rem;
          text-align: center;
          transition: all 0.2s ease;
          background: rgba(26, 26, 26, 0.6);
          backdrop-filter: blur(10px);
        }

        .file-input-display:hover {
          border-color: #3b82f6;
          background: rgba(59, 130, 246, 0.1);
        }

        .file-input-wrapper.drag-over .file-input-display {
          border-color: #3b82f6;
          background: rgba(59, 130, 246, 0.15);
          transform: scale(1.02);
        }

        .file-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          color: #a1a1aa;
        }

        .upload-icon {
          font-size: 2.5rem;
          opacity: 0.7;
        }

        .file-hint {
          font-size: 0.875rem;
          color: #9ca3af;
          font-weight: 400;
        }

        .file-selected {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          color: #1f2937;
          min-height: 100px;
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }


        .file-icon {
          font-size: 1.5rem;
        }

        .file-name {
          font-weight: 600;
          color: #ffffff;
        }

        .file-size {
          color: #a1a1aa;
          font-size: 0.9rem;
        }

        .cuts-section {
          margin: 2rem 0;
        }

        .cuts-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .cuts-header h3 {
          margin: 0;
          color: #1f2937;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .add-cut-btn {
          padding: 0.75rem 1.5rem;
          background: white;
          color: #1f2937;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-weight: 500;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }

        .add-cut-btn:hover {
          background: transparent;
          border-color: #9ca3af;
          transform: translateY(-1px);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .cut-item {
          background: transparent;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .cut-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .cut-number {
          font-weight: 600;
          color: #374151;
          font-size: 0.875rem;
        }

        .remove-cut-btn {
          background: transparent;
          color: #6b7280;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          padding: 0.5rem 0.75rem;
          cursor: pointer;
          font-size: 0.875rem;
          transition: all 0.2s ease;
        }

        .remove-cut-btn:hover {
          background: transparent;
          border-color: #9ca3af;
          color: #374151;
          transform: translateY(-1px);
        }

        /* Caption Results Styles */
        .caption-results {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border-radius: 12px;
          border: 1px solid #e5e7eb;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .caption-results h3 {
          margin: 0 0 1.5rem 0;
          color: #111827;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .caption-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .transcription-section,
        .captions-section {
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }

        .transcription-section h4,
        .captions-section h4 {
          margin: 0 0 0.75rem 0;
          color: #374151;
          font-size: 1rem;
          font-weight: 600;
        }

        .transcription-text {
          margin: 0;
          color: #6b7280;
          line-height: 1.6;
          font-style: italic;
        }

        .captions-text {
          line-height: 1.6;
        }

        .platform-title {
          margin: 1rem 0 0.5rem 0;
          color: #111827;
          font-size: 1rem;
          font-weight: 600;
          border-bottom: 2px solid #3b82f6;
          padding-bottom: 0.25rem;
        }

        .caption-line {
          margin: 0.5rem 0;
          color: #374151;
        }

        .caption-actions {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }

        .copy-button,
        .download-button {
          padding: 0.75rem 1.5rem;
          border: 1px solid #555555;
          border-radius: 8px;
          background: transparent;
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .copy-button:hover,
        .download-button:hover {
          background: transparent;
          border-color: #777777;
        }

        .copy-button:active,
        .download-button:active {
          transform: translateY(1px);
        }


        /* File List Styles */
        .file-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .file-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem;
          background: transparent;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
        }

        .file-icon {
          font-size: 1rem;
        }

        .file-name {
          flex: 1;
          font-weight: 500;
          color: #ffffff;
        }

        .file-size {
          color: #a1a1aa;
          font-size: 0.875rem;
        }

        .file-actions {
          display: flex;
          justify-content: center;
        }

        .clear-files-btn {
          padding: 0.5rem 1rem;
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .clear-files-btn:hover {
          background: #dc2626;
        }

        /* User Profile Styles */
        .user-profile-section {
          margin-top: 2rem;
          padding: 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          color: white;
        }

        .user-profile-section h4 {
          margin: 0 0 0.5rem 0;
          color: white;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .profile-description {
          margin: 0 0 1.5rem 0;
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .profile-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .profile-grid .form-group.full-width {
          grid-column: 1 / -1;
        }

        .user-profile-section .form-group label {
          color: white;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .user-profile-section .time-input {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          backdrop-filter: blur(10px);
        }

        .user-profile-section .time-input::placeholder {
          color: rgba(255, 255, 255, 0.6);
        }

        .user-profile-section .time-input:focus {
          background: rgba(255, 255, 255, 0.15);
          border-color: rgba(255, 255, 255, 0.4);
          outline: none;
        }

        @media (max-width: 768px) {
          .profile-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Caption Customization Styles */
        .caption-customization {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }

        .caption-customization h4 {
          margin: 0 0 1.5rem 0;
          color: #1e293b;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .customization-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .custom-prompt-textarea {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 0.875rem;
          font-family: inherit;
          resize: vertical;
          min-height: 80px;
          transition: border-color 0.2s ease;
        }

        .custom-prompt-textarea:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .custom-prompt-textarea::placeholder {
          color: #9ca3af;
        }

        /* Platform Selection Styles */
        .platform-selection {
          margin-bottom: 1rem;
        }

        .platform-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.75rem;
        }

        .platform-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          background: transparent;
        }

        .platform-option:hover {
          border-color: #3b82f6;
          background: transparent;
        }

        .platform-option.selected {
          border-color: #3b82f6;
          background: transparent;
        }

        .platform-name {
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
        }

        .platform-check {
          font-size: 1rem;
          color: #3b82f6;
          font-weight: bold;
        }

        @media (max-width: 768px) {
          .customization-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          
          .platform-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        /* Scene Analyzer Styles */
        .scene-results {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border-radius: 12px;
          border: 1px solid #e5e7eb;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .scene-results h3 {
          margin: 0 0 1.5rem 0;
          color: #111827;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .scene-content {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .scene-summary {
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #bae6fd;
        }

        .scene-summary h4 {
          margin: 0 0 0.75rem 0;
          color: #0369a1;
          font-size: 1rem;
          font-weight: 600;
        }

        .scene-summary p {
          margin: 0.5rem 0;
          color: #0c4a6e;
          font-size: 0.875rem;
        }

        .scenes-section,
        .top-scenes-section {
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }

        .scenes-section h4,
        .top-scenes-section h4 {
          margin: 0 0 1rem 0;
          color: #374151;
          font-size: 1rem;
          font-weight: 600;
        }

        .scenes-list,
        .top-scenes-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .scene-item,
        .top-scene-item {
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }

        .scene-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
        }

        .scene-number {
          font-weight: 600;
          color: #374151;
          font-size: 0.875rem;
        }

        .scene-duration {
          color: #6b7280;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .social-score {
          background: #10b981;
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .scene-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .scene-details p {
          margin: 0;
          color: #6b7280;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .scene-reason {
          margin: 0.75rem 0;
          padding: 0.75rem;
          background: transparent;
          border-radius: 6px;
          border: 1px solid #bbf7d0;
          color: #166534;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .scene-actions {
          margin-top: 1rem;
        }

        .download-scene-btn {
          padding: 0.5rem 1rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .download-scene-btn:hover {
          background: #2563eb;
          transform: translateY(-1px);
        }

        .scene-analysis {
          margin: 1rem 0;
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .analysis-section {
          margin-bottom: 1rem;
        }

        .analysis-section:last-child {
          margin-bottom: 0;
        }

        .analysis-section h5 {
          margin: 0 0 0.5rem 0;
          color: #1e293b;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .analysis-section p {
          margin: 0 0 0.5rem 0;
          color: #475569;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .analysis-section ul {
          margin: 0;
          padding-left: 1.25rem;
          color: #475569;
          font-size: 0.875rem;
        }

        .analysis-section li {
          margin-bottom: 0.25rem;
          line-height: 1.4;
        }

        .platform-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .platform-tag {
          background: #3b82f6;
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        /* Transcript Results Styles */
        .transcript-results {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border-radius: 12px;
          border: 1px solid #333333;
        }

        .transcript-results h3 {
          margin: 0 0 1.5rem 0;
          color: #ffffff;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .transcript-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .transcript-info {
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #333333;
        }

        .transcript-info p {
          margin: 0.5rem 0;
          color: #ffffff;
          font-size: 0.875rem;
        }

        .transcript-text {
          padding: 1rem;
          background: transparent;
          border-radius: 8px;
          border: 1px solid #333333;
        }

        .transcript-text h4 {
          margin: 0 0 1rem 0;
          color: #ffffff;
          font-size: 1rem;
          font-weight: 600;
        }

        .transcript-display {
          background: transparent;
          border: 1px solid #333333;
          border-radius: 8px;
          padding: 1.5rem;
          font-size: 0.875rem;
          line-height: 1.6;
          color: #ffffff;
          max-height: 400px;
          overflow-y: auto;
          white-space: pre-wrap;
          word-wrap: break-word;
        }

        .transcript-actions {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }



        .time-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .time-input {
          padding: 0.875rem 1rem;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          font-size: 0.875rem;
          transition: all 0.3s ease;
          background: rgba(26, 26, 26, 0.5);
          color: #ffffff;
          backdrop-filter: blur(10px);
        }

        .time-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
          background: rgba(26, 26, 26, 0.8);
        }

        .time-input::placeholder {
          color: #a1a1aa;
        }

        .form-group small {
          color: #a1a1aa;
          font-size: 0.75rem;
          font-weight: 400;
        }

        .error-message {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          padding: 1rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          backdrop-filter: blur(10px);
        }

        .success-message {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #86efac;
          padding: 1rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          backdrop-filter: blur(10px);
        }

        .submit-button {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
          position: relative;
          overflow: hidden;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
        }

        .submit-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .download-image-button {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }

        .download-image-button:hover {
          background: #2563eb;
        }

        .ai-enhance-button {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
          position: relative;
          overflow: hidden;
        }

        .ai-enhance-button:hover:not(:disabled) {
          background: linear-gradient(135deg, #059669, #047857);
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4);
        }

        .ai-enhance-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .enhancement-buttons {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }

        .ai-enhancement-settings {
          margin-top: 1rem;
          padding: 1rem;
          background: transparent;
          border: 1px solid #333333;
          border-radius: 12px;
        }

        .ai-enhancement-settings h4 {
          margin: 0 0 1rem 0;
          color: #ffffff;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .ai-controls-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .ai-model-select {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #333333;
          border-radius: 8px;
          background: #1a1a1a;
          color: #ffffff;
          font-size: 0.875rem;
        }

        .ai-model-select:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .ai-model-select option {
          background: #1a1a1a;
          color: #ffffff;
        }

        .features-showcase {
          margin: 2rem 0;
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #333333;
          border-radius: 12px;
        }

        .features-showcase h3 {
          margin: 0 0 1.5rem 0;
          color: #ffffff;
          font-size: 1.5rem;
          font-weight: 600;
          text-align: center;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1rem;
        }

        .feature-card {
          padding: 1rem;
          background: rgba(26, 26, 26, 0.6);
          border: 1px solid #333333;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .feature-card:hover {
          border-color: #3b82f6;
          transform: translateY(-2px);
        }

        .feature-card h4 {
          margin: 0 0 0.5rem 0;
          color: #ffffff;
          font-size: 1rem;
          font-weight: 600;
        }

        .feature-card p {
          margin: 0;
          color: #cccccc;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .preview-note {
          margin: 1rem 0 0 0;
          color: #888888;
          font-size: 0.875rem;
          text-align: center;
          font-style: italic;
        }

        .scale-options {
          display: flex;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .scale-btn {
          padding: 0.25rem 0.75rem;
          border: 1px solid #333333;
          border-radius: 6px;
          background: transparent;
          color: #cccccc;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .scale-btn:hover {
          border-color: #3b82f6;
          color: #3b82f6;
        }

        .scale-btn.active {
          background: #3b82f6;
          border-color: #3b82f6;
          color: #ffffff;
        }

        .feature-description {
          margin: 0.5rem 0 0 0;
          color: #888888;
          font-size: 0.75rem;
          font-style: italic;
        }

        .ai-badge {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          margin-left: 0.5rem;
        }

        .ai-setup-notice {
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 8px;
          padding: 1rem;
          margin-top: 1rem;
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .ai-setup-notice p {
          margin: 0.5rem 0;
          color: #e5e7eb;
        }

        .ai-setup-notice code {
          background: rgba(0, 0, 0, 0.3);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-family: 'Monaco', 'Menlo', monospace;
          font-size: 0.8rem;
          color: #10b981;
        }

        .ai-setup-notice em {
          color: #10b981;
          font-style: normal;
          font-weight: 500;
        }

        .ai-feature-notice {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.5rem;
          padding: 0.5rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 6px;
          color: #3b82f6;
          font-size: 0.75rem;
        }

        .notice-icon {
          font-size: 0.875rem;
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid transparent;
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .info-section {
          margin-top: 3rem;
          padding-top: 3rem;
          border-top: 1px solid #e5e7eb;
        }

        .info-section h3 {
          color: #1f2937;
          margin-bottom: 1.5rem;
          font-size: 1.5rem;
          font-weight: 600;
        }

        .info-section ol {
          color: #6b7280;
          line-height: 1.6;
        }

        .info-section li {
          margin-bottom: 0.75rem;
          font-size: 0.875rem;
        }

        .features {
          margin-top: 2rem;
        }

        .features h4 {
          color: #374151;
          margin-bottom: 1rem;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .features ul {
          color: #6b7280;
          line-height: 1.6;
        }

        .features li {
          margin-bottom: 0.75rem;
          font-size: 0.875rem;
        }


        .timeline-controls {
          padding: 1.5rem;
          background: transparent;
        }

        .timeline-wrapper {
          position: relative;
          margin-bottom: 1rem;
        }

        .timeline {
          position: relative;
          height: 6px;
          background: transparent;
          border-radius: 3px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .timeline:hover {
          height: 8px;
          background: #d1d5db;
        }

        .timeline-tooltip {
          position: absolute;
          top: -35px;
          transform: translateX(-50%);
          background: #1f2937;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 500;
          white-space: nowrap;
          pointer-events: none;
          z-index: 10;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .timeline-tooltip::after {
          content: '';
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 4px solid transparent;
          border-top-color: #1f2937;
        }

        .timeline-progress {
          height: 100%;
          background: linear-gradient(90deg, #1f2937 0%, #111827 100%);
          border-radius: 3px;
          transition: width 0.1s ease;
        }

        .timeline-marker {
          position: absolute;
          top: -6px;
          width: 8px;
          height: 18px;
          border-radius: 4px;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          transition: all 0.2s ease;
        }

        .timeline-marker:hover {
          transform: scale(1.2);
        }

        .start-marker {
          background: #10b981;
          border: 2px solid #333333;
        }

        .end-marker {
          background: #ef4444;
          border: 2px solid #333333;
        }

        .timeline-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: #666;
        }

        .start-label {
          color: #28a745;
          font-weight: 600;
        }

        .end-label {
          color: #dc3545;
          font-weight: 600;
        }

        .quick-set-buttons {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }

        .timeline-btn {
          flex: 1;
          padding: 0.75rem 1rem;
          background: transparent;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          color: #374151;
          font-weight: 500;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .timeline-btn:hover {
          background: transparent;
          border-color: #9ca3af;
          transform: translateY(-1px);
        }

        .start-btn:hover {
          background: transparent;
          border-color: #10b981;
          color: #065f46;
        }

        .end-btn:hover {
          background: transparent;
          border-color: #ef4444;
          color: #991b1b;
        }


        @media (max-width: 768px) {
          .container {
            padding: 1rem;
          }

          .header-content {
            padding: 0 1rem;
          }

          .minimal-logo {
            width: 32px;
            height: 32px;
          }

          .logo-shape {
            width: 32px;
            height: 32px;
            border-radius: 8px;
          }

          .shape-1 {
            width: 10px;
            height: 1.5px;
            top: 8px;
            left: 8px;
          }

          .shape-2 {
            width: 1.5px;
            height: 10px;
            top: 8px;
            right: 8px;
          }

          .shape-3 {
            width: 8px;
            height: 1.5px;
            bottom: 8px;
            left: 8px;
          }

          .shape-4 {
            width: 1.5px;
            height: 8px;
            bottom: 8px;
            right: 8px;
          }

          .header h1 {
            font-size: 2rem;
          }

          .header-description {
            font-size: 1rem;
          }

          .time-inputs {
            grid-template-columns: 1fr;
          }

          .form-container {
            padding: 1.5rem;
          }

          .video-preview-section {
            padding: 1rem;
          }

          .timeline-actions {
            flex-direction: column;
          }

          .timeline-labels {
            flex-direction: column;
            gap: 0.25rem;
          }
        }

        /* YouTube Downloader Styles */
        .url-input-wrapper {
          margin-top: 0.5rem;
        }

        .url-input {
          width: 100%;
          padding: 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 0.875rem;
          transition: all 0.2s ease;
          background: transparent;
        }

        .url-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .url-input::placeholder {
          color: #9ca3af;
        }

        .url-hint {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.5rem;
          padding: 0.75rem;
          background: transparent;
          border: 1px solid #bae6fd;
          border-radius: 6px;
          font-size: 0.875rem;
          color: #0369a1;
        }

        .hint-icon {
          font-size: 1rem;
        }

        .upload-title {
          display: block;
          font-size: 1rem;
          font-weight: 600;
          color: #111827;
          margin-bottom: 0.75rem;
        }

        /* YouTube Results Styles */
        .youtube-results {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .youtube-results h3 {
          margin: 0 0 1.5rem 0;
          color: #111827;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .youtube-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .video-info {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f3f4f6;
        }

        .info-item:last-child {
          border-bottom: none;
        }

        .info-label {
          font-weight: 600;
          color: #374151;
          font-size: 0.875rem;
        }

        .info-value {
          color: #111827;
          font-weight: 500;
          font-size: 0.875rem;
          text-align: right;
          max-width: 60%;
          word-break: break-word;
        }

        .download-actions {
          display: flex;
          justify-content: center;
        }

        /* Video Trimmer Styles */
        .trim-range {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 1rem;
        }

        .trim-range-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
        }

        .trim-range-label {
          font-weight: 600;
          color: #ffffff;
          font-size: 0.875rem;
        }

        .remove-trim-btn {
          background: rgba(255, 0, 0, 0.2);
          border: 1px solid rgba(255, 0, 0, 0.3);
          color: #ff6666;
          border-radius: 4px;
          padding: 0.25rem 0.5rem;
          font-size: 0.75rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .remove-trim-btn:hover {
          background: rgba(255, 0, 0, 0.3);
          border-color: rgba(255, 0, 0, 0.5);
        }

        .trim-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .trim-input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .trim-input-group label {
          font-size: 0.75rem;
          color: #cccccc;
          font-weight: 500;
        }

        .add-trim-btn {
          background: #1f2937;
          border: 1px solid #374151;
          color: #ffffff;
          border-radius: 8px;
          padding: 0.75rem 1rem;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.3s ease;
          width: 100%;
          margin-top: 0.5rem;
        }

        .add-trim-btn:hover {
          background: #374151;
          border-color: #4b5563;
        }

        .download-btn {
          padding: 1rem 2rem;
          background: #1f2937;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }

        .download-btn:hover {
          background: #111827;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        @media (max-width: 768px) {
          .info-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
          }

          .info-value {
            text-align: left;
            max-width: 100%;
          }
        }

        /* Thumbnail Generator Styles */
        .thumbnail-info {
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          margin-top: 1rem;
        }

        .thumbnail-info h4 {
          margin: 0 0 1rem 0;
          color: #1e293b;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .thumbnail-features {
          list-style: none;
          padding: 0;
          margin: 0 0 1rem 0;
        }

        .thumbnail-features li {
          padding: 0.5rem 0;
          color: #475569;
          font-size: 0.875rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .thumbnail-features li:last-child {
          border-bottom: none;
        }

        .thumbnail-note {
          margin: 0;
          padding: 0.75rem;
          background: #dbeafe;
          border: 1px solid #93c5fd;
          border-radius: 8px;
          color: #1e40af;
          font-size: 0.875rem;
          font-style: italic;
        }

        /* Thumbnail Results Styles */
        .thumbnail-results {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .thumbnail-results h3 {
          margin: 0 0 1.5rem 0;
          color: #111827;
          font-size: 1.25rem;
          font-weight: 600;
        }

        .thumbnail-content {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .thumbnails-grid {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .timestamp-group {
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
        }

        .timestamp-group h4 {
          margin: 0 0 1rem 0;
          color: #374151;
          font-size: 1rem;
          font-weight: 600;
        }

        .aspect-ratios {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .thumbnail-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1rem;
          background: transparent;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        .thumbnail-item:hover {
          border-color: #3b82f6;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
        }

        .thumbnail-preview {
          width: 100%;
          height: 80px;
          margin-bottom: 0.75rem;
          border-radius: 6px;
          overflow: hidden;
          background: transparent;
        }

        .thumbnail-image {
          width: 100%;
          height: 80px;
          object-fit: cover;
          border-radius: 8px;
        }

        .thumbnail-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          margin-bottom: 0.75rem;
        }

        .aspect-ratio {
          font-weight: 600;
          color: #111827;
          font-size: 0.875rem;
        }

        .dimensions {
          color: #6b7280;
          font-size: 0.75rem;
        }

        .file-size {
          color: #6b7280;
          font-size: 0.75rem;
        }

        .download-thumbnail-btn {
          padding: 0.5rem 1rem;
          background: #1f2937;
          color: white;
          text-decoration: none;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .download-thumbnail-btn:hover {
          background: #111827;
          transform: translateY(-1px);
        }

        .batch-download {
          display: flex;
          justify-content: center;
          padding-top: 1rem;
          border-top: 1px solid #e5e7eb;
        }

        .download-all-btn {
          padding: 1rem 2rem;
          background: #3b82f6;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }

        .download-all-btn:hover {
          background: #2563eb;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        @media (max-width: 768px) {
          .aspect-ratios {
            grid-template-columns: 1fr;
          }

          .thumbnail-item {
            padding: 0.75rem;
          }

          .thumbnail-preview {
            height: 60px;
          }
        }

        /* Custom Thumbnail Generator Styles */
        .video-scrubber-container {
          margin-top: 1.5rem;
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #333333;
          border-radius: 12px;
        }

        .video-scrubber-container h4 {
          margin: 0 0 0.5rem 0;
          color: #ffffff;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .scrubber-instructions {
          margin: 0 0 1.5rem 0;
          color: #a1a1aa;
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .video-preview-container {
          display: flex;
            flex-direction: column;
          gap: 1rem;
        }

        .preview-video {
          width: 100%;
          max-height: 300px;
          border-radius: 8px;
          background: #000;
          object-fit: contain;
        }

        .scrubber-container {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .video-scrubber {
          width: 100%;
          height: 6px;
          border-radius: 3px;
          background: #e2e8f0;
          outline: none;
          cursor: pointer;
        }

        .video-scrubber::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .video-scrubber::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .time-display {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: #64748b;
        }

        .thumbnail-result {
          margin-top: 1.5rem;
        }

        /* Small Download Button Styles */
        .thumbnail-download-section {
          margin-top: 1.5rem;
          padding: 1rem;
          background: transparent;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .download-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .download-text {
          font-weight: 500;
          color: #1e293b;
          font-size: 0.875rem;
        }

        .file-details {
          font-size: 0.75rem;
          color: #64748b;
        }

        .small-download-btn {
          background: #3b82f6;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 500;
          transition: background-color 0.2s;
          white-space: nowrap;
        }

        .small-download-btn:hover {
          background: #2563eb;
        }

        @media (max-width: 640px) {
          .thumbnail-download-section {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .small-download-btn {
            text-align: center;
          }
        }


        .video-preview-container h4 {
          margin: 0 0 0.5rem 0;
          color: #1e293b;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .preview-instructions {
          margin: 0 0 1.5rem 0;
          color: #64748b;
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .video-preview-wrapper {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .preview-video {
          width: 100%;
          max-height: 300px;
          border-radius: 8px;
          background: #000;
          object-fit: contain;
        }

        .timeline-container {
          position: relative;
        }

        .timeline {
          position: relative;
          height: 40px;
          background: #e2e8f0;
          border-radius: 20px;
          cursor: pointer;
          overflow: hidden;
          transition: background-color 0.1s ease;
          will-change: auto;
          border: 2px solid transparent;
        }

        .timeline:hover {
          background: #cbd5e1;
          border-color: #94a3b8;
        }

        .selected-marker {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 12px;
          height: 12px;
          background: #3b82f6;
          border: 2px solid #cccccc;
          border-radius: 50%;
          cursor: pointer;
          z-index: 2;
          transition: background-color 0.15s ease;
          will-change: background-color;
        }

        .selected-marker:hover {
          background: #2563eb;
        }

        .hover-indicator {
          position: absolute;
          top: 0;
          width: 2px;
          height: 100%;
          background: #ef4444;
          z-index: 1;
          pointer-events: none;
          will-change: left;
        }

        .timeline-labels {
          display: flex;
          justify-content: space-between;
          margin-top: 0.5rem;
          font-size: 0.75rem;
          color: #64748b;
        }

        .hover-time-display {
          position: absolute;
          top: -30px;
          left: 50%;
          transform: translateX(-50%);
          background: #1f2937;
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 500;
          pointer-events: none;
          z-index: 3;
        }

        .selected-timestamps {
          margin-top: 1rem;
          padding: 1rem;
          background: transparent;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }

        .selected-timestamps h5 {
          margin: 0 0 0.75rem 0;
          color: #374151;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .timestamp-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .timestamp-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          background: #dbeafe;
          border: 1px solid #93c5fd;
          border-radius: 20px;
          font-size: 0.875rem;
          color: #1e40af;
        }

        .remove-timestamp {
          background: transparent;
          border: none;
          color: #ef4444;
          cursor: pointer;
          font-size: 1rem;
          font-weight: bold;
          padding: 0;
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .remove-timestamp:hover {
          background: #ef4444;
          color: white;
        }

        .no-timestamps {
          margin: 0;
          color: #9ca3af;
          font-size: 0.875rem;
          font-style: italic;
        }

        @media (max-width: 768px) {
          .video-preview-container {
            padding: 1rem;
          }

          .preview-video {
            max-height: 200px;
          }

          .timestamp-list {
            flex-direction: column;
          }
        }

        /* Image Enhancer Styles */
        .image-preview-section {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #333333;
          border-radius: 12px;
        }

        .image-preview-section h4 {
          margin: 0 0 1rem 0;
          color: #ffffff;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .preview-container {
          text-align: center;
        }

        .main-preview-image {
            max-width: 100%;
          max-height: 400px;
          border-radius: 8px;
          border: 1px solid #333333;
        }

        .enhancement-controls {
          margin-top: 1rem;
          padding: 1rem;
          background: transparent;
          border: 1px solid #333333;
          border-radius: 12px;
        }

        .enhancement-controls h4 {
          margin: 0 0 1rem 0;
          color: #ffffff;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .controls-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .control-group {
          margin-bottom: 0.75rem;
        }

        .control-group label {
          display: block;
          margin-bottom: 0.25rem;
          color: #ffffff;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .enhancement-slider {
          width: 100%;
          height: 6px;
          border-radius: 3px;
          background: #333333;
          outline: none;
          -webkit-appearance: none;
        }

        .enhancement-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
        }

        .enhancement-slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
        }

        .image-comparison {
          margin-top: 2rem;
          padding: 1.5rem;
          background: transparent;
          border: 1px solid #333333;
          border-radius: 12px;
        }

        .image-comparison h4 {
          margin: 0 0 1.5rem 0;
          color: #ffffff;
          font-size: 1.125rem;
          font-weight: 600;
        }

        .comparison-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .image-preview {
          text-align: center;
        }

        .image-preview h5 {
          margin: 0 0 1rem 0;
          color: #ffffff;
          font-size: 1rem;
          font-weight: 500;
        }

        .preview-image {
          max-width: 100%;
          max-height: 300px;
          border-radius: 8px;
          border: 1px solid #333333;
        }

        @media (max-width: 768px) {
          .comparison-container {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .controls-grid {
            grid-template-columns: 1fr;
            gap: 0.75rem;
          }
        }

        /* Mobile Menu Button */
        .mobile-menu-btn {
          display: none;
          position: fixed;
          top: 1rem;
          left: 1rem;
          z-index: 1001;
          background: #4a2c96;
          color: white;
          border: none;
          padding: 0.75rem;
          border-radius: 8px;
          font-size: 1.25rem;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
          transition: all 0.3s ease;
        }

        .mobile-menu-btn:hover {
          background: #2d1b69;
          transform: translateY(-2px);
        }

        /* Main Responsive Design */
        @media (max-width: 1024px) {
          .sidebar {
            width: 280px;
          }
          
          .main-content {
            margin-left: 280px;
          }
        }

        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: block;
          }
          
          .sidebar {
            width: 100%;
            height: 100vh;
            position: fixed;
            top: 0;
            left: 0;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
            z-index: 1000;
          }
          
          .sidebar.open {
            transform: translateX(0);
          }
          
          .sidebar-header {
            justify-content: flex-end;
          }
          
          .main-content {
            margin-left: 0;
            padding: 1rem;
          }
          
          .service-content {
            padding: 1rem;
          }
          
          .form-container {
            padding: 1rem;
          }
          
          .submit-button {
            padding: 0.875rem 1.5rem;
            font-size: 0.8rem;
          }
          
          .trim-inputs {
            grid-template-columns: 1fr;
            gap: 0.75rem;
          }
        }

        @media (max-width: 480px) {
          .main-content {
            padding: 0.75rem;
          }
          
          .service-content {
            padding: 0.75rem;
          }
          
          .form-container {
            padding: 0.75rem;
          }
          
          .submit-button {
            padding: 0.75rem 1.25rem;
            font-size: 0.75rem;
          }
          
          .file-input-wrapper {
            padding: 1.5rem 1rem;
          }
          
          .time-input {
            font-size: 0.875rem;
          }
        }

          .enhancement-controls,
          .image-comparison,
          .image-preview-section {
            padding: 1rem;
          }

          .main-preview-image {
            max-height: 300px;
          }

          .ai-controls-grid {
            grid-template-columns: 1fr;
          }

          .enhancement-buttons {
            flex-direction: column;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .scale-options {
            justify-content: center;
          }
        }
      `}</style>
    </>
  );
}





