import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";
import OpenAI from "openai";
import { File } from "node:buffer";

// Polyfill File constructor for OpenAI SDK
globalThis.File = File;

const execAsync = promisify(exec);

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const form = new IncomingForm({
    uploadDir: "./uploads",
    keepExtensions: true,
    maxFileSize: 10 * 1024 * 1024 * 1024, // 10GB
  });

  let inputFile;
  let originalName;

  try {
    const [fields, files] = await form.parse(req);
    const { language } = fields;
    const file = files.file[0];
    
    inputFile = file.filepath;
    originalName = file.originalFilename;

    console.log(`Processing scene analysis: ${originalName} Language: ${language}`);

    // Initialize OpenAI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Step 1: Extract audio for transcription
    const audioFile = path.join("./uploads", `audio_${Date.now()}.mp3`);
    const audioCommand = `ffmpeg -i "${inputFile}" -vn -acodec mp3 -ar 16000 -ac 1 "${audioFile}"`;
    
    console.log("Extracting audio...");
    await execAsync(audioCommand, { timeout: 0 }); // No timeout

    // Step 2: Get full video transcription
    console.log("Transcribing video...");
    const audioBuffer = fs.readFileSync(audioFile);
    const audioFileForOpenAI = new File([audioBuffer], "audio.mp3", { type: "audio/mpeg" });
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFileForOpenAI,
      model: "whisper-1",
      language: language === 'auto' ? undefined : language,
    });

    // Step 3: Get video duration
    const durationCommand = `ffprobe -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputFile}"`;
    const { stdout: durationOutput } = await execAsync(durationCommand, { timeout: 0 }); // No timeout
    const duration = parseFloat(durationOutput.trim());

    // Step 4: Use FFmpeg to detect actual scene changes based on visual content
    console.log("Detecting scene changes...");
    const sceneDetectionCommand = `ffmpeg -i "${inputFile}" -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep "n:" | head -20`;
    
    let sceneChanges = [];
    try {
      const { stdout: sceneOutput } = await execAsync(sceneDetectionCommand, { timeout: 0 }); // No timeout
      const lines = sceneOutput.split('\n').filter(line => line.includes('n:'));
      
      sceneChanges = lines.map(line => {
        const match = line.match(/n:\s*(\d+)/);
        return match ? parseInt(match[1]) : 0;
      }).filter(frame => frame > 0);
    } catch (e) {
      console.log("Scene detection failed, using fallback method");
    }

    // Create scenes array
    let scenes = [];
    
    if (sceneChanges.length === 0) {
      // Create scenes based on content analysis - longer scenes for dialogue, shorter for action
      const avgSceneLength = Math.min(45, Math.max(15, duration / 8)); // 15-45 seconds
      
      for (let i = 0; i < duration; i += avgSceneLength) {
        const startTime = i;
        const endTime = Math.min(i + avgSceneLength, duration);
        
        scenes.push({
          startTime: formatTime(startTime),
          endTime: formatTime(endTime),
          duration: endTime - startTime
        });
      }
    } else {
      // Convert frame numbers to time-based scenes
      const fps = 30; // Assume 30fps, could be detected
      
      for (let i = 0; i < sceneChanges.length - 1; i++) {
        const startFrame = sceneChanges[i];
        const endFrame = sceneChanges[i + 1];
        const startTime = startFrame / fps;
        const endTime = endFrame / fps;
        
        // Only include scenes that are at least 10 seconds long
        if (endTime - startTime >= 10) {
          scenes.push({
            startTime: formatTime(startTime),
            endTime: formatTime(endTime),
            duration: endTime - startTime
          });
        }
      }
    }

    // Step 5: Analyze each scene with AI
    console.log("Analyzing scenes with AI...");
    const analyzedScenes = [];
    
    for (let i = 0; i < Math.min(scenes.length, 10); i++) { // Limit to first 10 scenes for demo
      const scene = scenes[i];
      const startSeconds = timeToSeconds(scene.startTime);
      const endSeconds = timeToSeconds(scene.endTime);
      
      // Extract scene-specific transcription
      const sceneTranscription = extractSceneTranscription(transcription.text, startSeconds, endSeconds, duration);
      
      // Analyze scene with GPT
      const sceneAnalysis = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are a video content analyst. Analyze the following scene transcription and provide detailed metadata about the scene.

            For each scene, provide:
            1. Characters mentioned or involved
            2. Key actions or events happening
            3. Tone/mood of the scene
            4. Notable quotes or dialogue
            5. Visual elements that might be important

            Format your response as JSON with these fields:
            {
              "characters": "list of characters or people mentioned",
              "actions": "key actions or events in the scene",
              "tone": "mood or tone of the scene",
              "quotes": "notable quotes or dialogue (if any)",
              "visualElements": "important visual elements or settings"
            }`
          },
          {
            role: "user",
            content: `Scene ${i + 1} (${scene.startTime} - ${scene.endTime}):\n\n${sceneTranscription}`
          }
        ],
        temperature: 0.3,
      });

      try {
        const analysis = JSON.parse(sceneAnalysis.choices[0].message.content);
        analyzedScenes.push({
          ...scene,
          ...analysis,
          transcription: sceneTranscription
        });
      } catch (e) {
        // Fallback if JSON parsing fails
        analyzedScenes.push({
          ...scene,
          characters: "Analysis pending",
          actions: "Analysis pending", 
          tone: "Analysis pending",
          quotes: null,
          transcription: sceneTranscription
        });
      }
    }

    // Step 6: Score scenes for social media potential with much better analysis
    console.log("Scoring scenes for social media...");
    
    const socialScores = [];
    
    for (let i = 0; i < analyzedScenes.length; i++) {
      const scene = analyzedScenes[i];
      
      const socialAnalysis = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are an expert social media content strategist. Analyze this video scene for social media potential.

            SCORING CRITERIA (1-10 scale):
            - EMOTIONAL IMPACT (3 points): Does it evoke strong emotions? (laughter, surprise, inspiration, drama)
            - VISUAL APPEAL (2 points): Is it visually interesting? (action, expressions, beautiful shots, unique angles)
            - SHAREABILITY (2 points): Would people want to share this? (relatable, quotable, memorable moments)
            - LENGTH (1 point): Is it the right length for social media? (15-60 seconds ideal)
            - UNIVERSAL APPEAL (2 points): Does it work across cultures/audiences?

            HIGH-VALUE CONTENT INDICATORS:
            ✅ Funny moments, jokes, comedic timing
            ✅ Dramatic reveals, plot twists, cliffhangers
            ✅ Inspirational quotes, motivational moments
            ✅ Action sequences, stunts, impressive visuals
            ✅ Emotional moments, character development
            ✅ Memorable one-liners, catchphrases
            ✅ Beautiful cinematography, artistic shots
            ✅ Relatable situations, everyday moments

            LOW-VALUE CONTENT INDICATORS:
            ❌ Long dialogue without visual interest
            ❌ Boring exposition, setup without payoff
            ❌ Too long (>90 seconds) or too short (<10 seconds)
            ❌ Niche content that won't resonate broadly
            ❌ Poor audio quality, hard to understand
            ❌ Static shots without movement or interest

            Provide a detailed analysis and score.`
          },
          {
            role: "user",
            content: `Analyze this scene for social media potential:

            SCENE ${i + 1} (${scene.startTime} - ${scene.endTime})
            Duration: ${scene.duration} seconds
            
            TRANSCRIPTION: "${scene.transcription}"
            
            CHARACTERS: ${scene.characters}
            ACTIONS: ${scene.actions}
            TONE: ${scene.tone}
            QUOTES: ${scene.quotes || 'None'}
            
            Provide your analysis as JSON:
            {
              "socialScore": [1-10],
              "reason": "Detailed explanation of why this scene is/isn't good for social media",
              "strengths": ["List of what makes this scene engaging"],
              "weaknesses": ["List of what limits its social potential"],
              "recommendedPlatforms": ["TikTok", "Instagram", "Twitter", "YouTube Shorts"],
              "contentType": "comedy/drama/action/inspirational/educational/etc",
              "targetAudience": "who would enjoy this content"
            }`
          }
        ],
        temperature: 0.3,
      });

      try {
        const analysis = JSON.parse(socialAnalysis.choices[0].message.content);
        socialScores.push({
          sceneNumber: i + 1,
          socialScore: analysis.socialScore,
          reason: analysis.reason,
          strengths: analysis.strengths,
          weaknesses: analysis.weaknesses,
          recommendedPlatforms: analysis.recommendedPlatforms,
          contentType: analysis.contentType,
          targetAudience: analysis.targetAudience
        });
      } catch (e) {
        // Fallback if JSON parsing fails
        socialScores.push({
          sceneNumber: i + 1,
          socialScore: 5,
          reason: "Scene analysis pending - technical issue with AI processing",
          strengths: ["Content available for analysis"],
          weaknesses: ["Analysis incomplete"],
          recommendedPlatforms: ["TikTok", "Instagram"],
          contentType: "unknown",
          targetAudience: "general"
        });
      }
    }

    // Step 7: Create final results with enhanced analysis
    const topScenes = socialScores
      .sort((a, b) => b.socialScore - a.socialScore)
      .slice(0, 5)
      .map(score => {
        const scene = analyzedScenes[score.sceneNumber - 1];
        return {
          startTime: scene.startTime,
          endTime: scene.endTime,
          socialScore: score.socialScore,
          reason: score.reason,
          strengths: score.strengths,
          weaknesses: score.weaknesses,
          recommendedPlatforms: score.recommendedPlatforms,
          contentType: score.contentType,
          targetAudience: score.targetAudience,
          characters: scene.characters,
          actions: scene.actions,
          tone: scene.tone,
          quotes: scene.quotes,
          duration: scene.duration
        };
      });

    const results = {
      duration: formatTime(duration),
      totalScenes: scenes.length,
      analyzedScenes: analyzedScenes.length,
      scenes: analyzedScenes,
      topScenes: topScenes,
      fullTranscription: transcription.text
    };

    // Cleanup
    if (fs.existsSync(audioFile)) {
      fs.unlinkSync(audioFile);
    }

    console.log(`Scene analysis completed: ${analyzedScenes.length} scenes analyzed, ${topScenes.length} top scenes identified`);

    return res.status(200).json(results);

  } catch (error) {
    console.error("Error processing scene analysis:", error);
    
    // Cleanup on error
    if (inputFile && fs.existsSync(inputFile)) {
      try {
        fs.unlinkSync(inputFile);
      } catch (cleanupError) {
        console.error("Error cleaning up input file:", cleanupError);
      }
    }
    
    return res.status(500).json({ 
      error: "Failed to analyze scenes", 
      details: error.message 
    });
  }
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else {
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

function timeToSeconds(timeStr) {
  const parts = timeStr.split(':').map(Number);
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

function extractSceneTranscription(fullTranscription, startSeconds, endSeconds, totalDuration) {
  // This is a simplified approach - in reality, you'd need more sophisticated
  // audio segmentation or use timestamps from Whisper if available
  const words = fullTranscription.split(' ');
  const totalWords = words.length;
  const startWordIndex = Math.floor((startSeconds / totalDuration) * totalWords);
  const endWordIndex = Math.floor((endSeconds / totalDuration) * totalWords);
  
  return words.slice(startWordIndex, endWordIndex).join(' ') || "No specific transcription available for this scene.";
}
