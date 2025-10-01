import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";
import OpenAI from "openai";
import { File } from "node:buffer";

// Make File constructor available globally for OpenAI SDK
globalThis.File = File;

const execAsync = promisify(exec);

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const form = new IncomingForm({ 
      uploadDir: "./uploads", 
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024 * 1024, // 10GB limit
      allowEmptyFiles: false,
    });
    
    const [fields, files] = await form.parse(req);
    
    const inputFile = files.file ? files.file[0].filepath : null;
    const originalName = files.file ? files.file[0].originalFilename : null;
    const imageFile = files.image ? files.image[0].filepath : null;
    const imageName = files.image ? files.image[0].originalFilename : null;
    
    // Get parameters from form data
    const language = Array.isArray(fields.language) ? fields.language[0] : fields.language || 'en';
    const captionStyle = Array.isArray(fields.captionStyle) ? fields.captionStyle[0] : fields.captionStyle || 'engaging';
    const brandTone = Array.isArray(fields.brandTone) ? fields.brandTone[0] : fields.brandTone || 'professional';
    const targetAudience = Array.isArray(fields.targetAudience) ? fields.targetAudience[0] : fields.targetAudience || 'general';
    const customPrompt = Array.isArray(fields.customPrompt) ? fields.customPrompt[0] : fields.customPrompt || '';
    // Safely parse JSON fields with error handling
    let selectedPlatforms;
    let userProfile;
    
    try {
      const platformsData = Array.isArray(fields.selectedPlatforms) ? fields.selectedPlatforms[0] : fields.selectedPlatforms || '["instagram", "tiktok", "twitter", "linkedin", "facebook", "youtube"]';
      selectedPlatforms = JSON.parse(platformsData);
    } catch (error) {
      console.warn('Error parsing selectedPlatforms, using default:', error);
      selectedPlatforms = ["instagram", "tiktok", "twitter", "linkedin", "facebook", "youtube"];
    }
    
    try {
      const profileData = Array.isArray(fields.userProfile) ? fields.userProfile[0] : fields.userProfile || '{}';
      userProfile = JSON.parse(profileData);
    } catch (error) {
      console.warn('Error parsing userProfile, using default:', error);
      userProfile = {};
    }
    
    console.log('Processing caption generation for:', originalName || 'image only', 'Language:', language);
    console.log('Caption settings:', { captionStyle, brandTone, targetAudience, customPrompt: customPrompt ? 'Yes' : 'No' });
    if (imageFile) {
      console.log('Image file included:', imageName);
    }

    let transcription = "";
    let audioFile = null;
    
    // Extract audio from video if video file is provided
    if (inputFile) {
      audioFile = path.join("./uploads", `audio_${Date.now()}.mp3`);
      
      // Extract audio from video - using MP3 format which Whisper prefers
      const extractCommand = `ffmpeg -i "${inputFile}" -vn -acodec mp3 -ar 16000 -ac 1 -b:a 128k "${audioFile}"`;
      console.log('Extracting audio:', extractCommand);
      await execAsync(extractCommand);
      
      // Check if audio file was created and has content
      if (!fs.existsSync(audioFile)) {
        throw new Error('Failed to extract audio from video');
      }
      
      const audioStats = fs.statSync(audioFile);
      if (audioStats.size === 0) {
        throw new Error('Extracted audio file is empty');
      }
      
      console.log(`Audio file created: ${audioFile}, size: ${audioStats.size} bytes`);
    }

    // Initialize OpenAI client
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Get transcription from video if available
    if (audioFile) {
      try {
        console.log('Calling OpenAI Whisper API for transcription...');
        console.log('API Key present:', !!process.env.OPENAI_API_KEY);
        
        const audioStats = fs.statSync(audioFile);
        console.log('Audio file size:', audioStats.size);

        // Create a File object from the audio file for OpenAI SDK
        const audioBuffer = fs.readFileSync(audioFile);
        const audioFileObject = new File([audioBuffer], 'audio.mp3', { type: 'audio/mp3' });

        // Call Whisper API using the official SDK
        const whisperResponse = await openai.audio.transcriptions.create({
          file: audioFileObject,
          model: 'whisper-1',
          response_format: 'text',
          language: language,
        });

        transcription = whisperResponse;
        console.log('Transcription received, length:', transcription.length);
        
      } catch (whisperError) {
        console.error('Whisper API error:', whisperError);
        throw new Error('Failed to transcribe audio: ' + whisperError.message);
      }
    }

    // Analyze image if provided
    let imageDescription = "";
    if (imageFile) {
      try {
        console.log('Analyzing image content...');
        
        // Read image file and convert to base64
        const imageBuffer = fs.readFileSync(imageFile);
        const base64Image = imageBuffer.toString('base64');
        const mimeType = imageName.toLowerCase().includes('.png') ? 'image/png' : 
                        imageName.toLowerCase().includes('.gif') ? 'image/gif' :
                        imageName.toLowerCase().includes('.webp') ? 'image/webp' : 'image/jpeg';
        
        // Use GPT-4 Vision to analyze the image
        const visionResponse = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Describe this image in detail, including what you see, the mood, colors, composition, and any text or objects present. Be specific and descriptive."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${mimeType};base64,${base64Image}`
                  }
                }
              ]
            }
          ],
          max_tokens: 500
        });
        
        imageDescription = visionResponse.choices[0].message.content;
        console.log('Image analysis completed, length:', imageDescription.length);
        
      } catch (visionError) {
        console.error('Vision API error:', visionError);
        imageDescription = `Image file: ${imageName} (analysis failed)`;
      }
    }

    // Generate social media captions using GPT
    try {
      console.log('Generating social media captions...');
      
      let contentDescription = "";
      
      if (transcription && imageDescription) {
        contentDescription = `Video transcription: "${transcription}"\n\nImage description: "${imageDescription}"`;
      } else if (transcription) {
        contentDescription = `Video transcription: "${transcription}"`;
      } else if (imageDescription) {
        contentDescription = `Image description: "${imageDescription}"`;
      }
      
      // Build style and tone instructions
      const styleInstructions = {
        'engaging': 'Create engaging, conversational captions that spark discussion and interaction',
        'professional': 'Write professional, business-appropriate captions with industry terminology',
        'casual': 'Use casual, friendly language that feels approachable and relatable',
        'humorous': 'Add humor, wit, and personality while keeping it appropriate',
        'inspirational': 'Create motivational, uplifting content that inspires action',
        'educational': 'Focus on teaching, informing, and providing valuable insights',
        'promotional': 'Write sales-focused captions that drive conversions and engagement',
        'storytelling': 'Use narrative techniques to tell compelling stories',
        'viral': 'Create captions designed to go viral using trending formats, hooks, and psychological triggers',
        'controversial': 'Add debate-worthy elements and controversial takes that encourage discussion',
        'behind-scenes': 'Share authentic, behind-the-scenes content that feels personal and relatable',
        'trending': 'Incorporate current trends, memes, and viral formats into the captions',
        'question-based': 'Use questions and polls to drive engagement and comments',
        'list-format': 'Structure content as lists, tips, or numbered points for easy consumption'
      };

      const toneInstructions = {
        'professional': 'Maintain a professional, authoritative tone',
        'friendly': 'Use a warm, approachable, and personable tone',
        'authoritative': 'Write with confidence and expertise',
        'playful': 'Be fun, lighthearted, and entertaining',
        'luxury': 'Use sophisticated, premium language',
        'minimalist': 'Keep it clean, simple, and to the point',
        'bold': 'Be confident, assertive, and attention-grabbing',
        'warm': 'Use personal, heartfelt, and genuine language'
      };

      const audienceInstructions = {
        'general': 'Write for a broad, general audience',
        'millennials': 'Target millennials with relevant references and language',
        'gen-z': 'Use Gen Z slang, trends, and communication style',
        'professionals': 'Write for business professionals and working adults',
        'entrepreneurs': 'Focus on entrepreneurship, business growth, and innovation',
        'creators': 'Target content creators, influencers, and creative professionals',
        'students': 'Write for students and young adults in education',
        'parents': 'Focus on family life, parenting, and family-friendly content',
        'tech-savvy': 'Use technical language and tech industry references',
        'luxury': 'Target high-end, luxury consumers'
      };

      const customInstructions = customPrompt ? `\n\nAdditional Custom Instructions: ${customPrompt}` : '';
      
      // Build user profile context
      const userProfileContext = userProfile && Object.keys(userProfile).length > 0 ? `
      
USER BRAND PROFILE:
- Brand Name: ${userProfile.brandName || 'Not specified'}
- What They Do: ${userProfile.brandDescription || 'Not specified'}
- Brand Values: ${userProfile.brandValues || 'Not specified'}
- Brand Voice: ${userProfile.brandVoice || 'Not specified'}
- Content Goals: ${userProfile.contentGoals || 'Not specified'}
- Industry: ${userProfile.industry || 'Not specified'}
- Must Include: ${userProfile.mustInclude || 'None specified'}
- Never Use: ${userProfile.doNotUse || 'None specified'}

IMPORTANT: Use this brand profile to create captions that sound like this specific brand/person. Match their voice, values, and style. Always include their "must include" elements and avoid their "never use" elements.` : '';

      // Build platform-specific caption format based on selected platforms
      const platformFormats = {
        'instagram': `**Instagram Caption:**
[Hook + Story + CTA]
[Relevant hashtags: #trending #niche #brand]

Example structure:
- Opening hook (3-5 words)
- Story/value (1-2 sentences)
- Call-to-action (comment, save, share)
- 5-7 strategic hashtags`,
        
        'tiktok': `**TikTok Caption:**
[Punchy hook + trending hashtags]

Example structure:
- Attention-grabbing opener
- Trending hashtags (#fyp #viral #trending)
- Niche hashtags for discovery
- Keep under 100 characters`,
        
        'twitter': `**Twitter/X Caption:**
[Concise, engaging tweet]

Example structure:
- Hook or question
- Value or insight
- CTA or engagement prompt
- 1-2 relevant hashtags
- Stay under 280 characters`,
        
        'linkedin': `**LinkedIn Caption:**
[Professional insight + industry value]

Example structure:
- Professional hook
- Industry insight or lesson
- Personal experience or data
- Call-to-action for engagement
- Professional hashtags`,
        
        'facebook': `**Facebook Caption:**
[Community-focused, shareable content]

Example structure:
- Relatable opening
- Story or value proposition
- Community engagement prompt
- Share-worthy elements
- Mix of popular and niche hashtags`,
        
        'youtube': `**YouTube Description:**
[SEO-optimized description with timestamps]

Example structure:
- Compelling description (first 125 chars show in search)
- Detailed content breakdown
- Timestamps if applicable
- Relevant tags and keywords
- Call-to-action for subscribe/like`
      };

      const selectedPlatformFormats = selectedPlatforms.map(platform => platformFormats[platform]).join('\n\n');

      // First, analyze the content to understand what it's about
      const contentAnalysisPrompt = `Analyze this content and provide insights:

${contentDescription}

Please provide:
1. Main topic/theme (1-2 words)
2. Key emotions/mood (3-5 words)
3. Target demographic (who would be interested)
4. Content type (tutorial, entertainment, news, etc.)
5. Key selling points or interesting aspects
6. Suggested call-to-action type

Format as: TOPIC: [topic] | MOOD: [mood] | DEMOGRAPHIC: [demographic] | TYPE: [type] | SELLING_POINTS: [points] | CTA: [action]`;

      const analysisResponse = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a content strategist who quickly analyzes video/image content to understand its core appeal and target audience."
          },
          {
            role: "user",
            content: contentAnalysisPrompt
          }
        ],
        max_tokens: 300,
        temperature: 0.3,
      });

      const contentAnalysis = analysisResponse.choices[0].message.content;
      console.log('Content analysis:', contentAnalysis);

      const captionPrompt = `You are a top-tier social media strategist creating viral-worthy captions. 

CONTENT ANALYSIS:
${contentAnalysis}

ORIGINAL CONTENT:
${contentDescription}

CAPTION REQUIREMENTS:
- Style: ${styleInstructions[captionStyle]}
- Brand Tone: ${toneInstructions[brandTone]}
- Target Audience: ${audienceInstructions[targetAudience]}${customInstructions}${userProfileContext}

PLATFORM-SPECIFIC FORMATS:
${selectedPlatformFormats}

ADVANCED STRATEGIES TO USE:
- Hook viewers in the first 3 words
- Use psychological triggers (curiosity, FOMO, social proof)
- Include specific, actionable CTAs
- Add relevant trending hashtags (mix of popular and niche)
- Use power words that drive engagement
- Create urgency or exclusivity when appropriate
- Include social proof elements
- Use storytelling techniques
- Add controversy or debate-worthy elements (when appropriate)

CAPTION QUALITY CHECKLIST:
✓ Grabs attention immediately
✓ Matches platform culture and best practices
✓ Includes strategic hashtags (3-7 per platform)
✓ Has clear call-to-action
✓ Feels authentic and on-brand
✓ Encourages comments and shares
✓ Uses appropriate emojis (2-4 max)
✓ Optimized for algorithm engagement

Generate captions that will actually perform well and drive real engagement.`;

      const gptResponse = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a viral social media strategist with 10+ years of experience creating captions that consistently go viral. You understand platform algorithms, audience psychology, and engagement tactics. Your captions drive real results - high engagement, shares, and conversions. You use proven frameworks and psychological triggers to create compelling content."
          },
          {
            role: "user",
            content: captionPrompt
          }
        ],
        max_tokens: 3000,
        temperature: 0.8,
      });

      const generatedCaptions = gptResponse.choices[0].message.content;
      console.log('Captions generated successfully');

      // Cleanup temporary files
      try {
        if (inputFile) fs.unlinkSync(inputFile);
        if (audioFile) fs.unlinkSync(audioFile);
        if (imageFile) fs.unlinkSync(imageFile);
        console.log('Files cleaned up successfully');
      } catch (cleanupError) {
        console.error('Error during cleanup:', cleanupError);
      }

      // Return the captions as JSON
      res.status(200).json({
        success: true,
        transcription: transcription,
        imageDescription: imageDescription,
        captions: generatedCaptions,
        originalFileName: originalName || imageName,
        hasVideo: !!inputFile,
        hasImage: !!imageFile
      });

    } catch (gptError) {
      console.error('GPT API error:', gptError);
      
      // Cleanup temporary files
      try {
        if (inputFile) fs.unlinkSync(inputFile);
        if (audioFile) fs.unlinkSync(audioFile);
        if (imageFile) fs.unlinkSync(imageFile);
      } catch (cleanupError) {
        console.error('Error during cleanup:', cleanupError);
      }
      
      throw new Error('Failed to generate captions: ' + gptError.message);
    }

  } catch (error) {
    console.error('Error generating captions:', error);
    res.status(500).json({ error: error.message || "Failed to generate captions" });
  }
}
