/**
 * Sustainable Luxury Metallic ASMR Short Generator
 * Pipedream Workflow for generating and uploading AI-generated ASMR videos
 * Uses only free-tier APIs with renewable credits
 */

import { axios } from "@pipedream/platform";
import FormData from "form-data";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export default defineComponent({
  name: "Generate and Upload Luxury Metallic ASMR Short",
  description: "Creates AI-generated metallic avocado slicing ASMR video and uploads to YouTube",
  version: "0.1.0",
  
  props: {
    // Stability AI Configuration (Free Tier: 25 credits/month)
    stability_api_key: {
      type: "app",
      app: "stability_ai",
      description: "Stability AI API key for video generation"
    },
    
    // ElevenLabs Configuration (Free Tier: 10,000 characters/month)
    elevenlabs_api_key: {
      type: "app", 
      app: "elevenlabs",
      description: "ElevenLabs API key for ASMR audio generation"
    },
    
    // YouTube Configuration
    youtube_oauth: {
      type: "app",
      app: "youtube_data_api",
      description: "YouTube Data API OAuth for video upload"
    },
    
    // Workflow Settings
    video_duration: {
      type: "integer",
      label: "Video Duration (seconds)",
      description: "Duration of the generated video",
      default: 15,
      min: 10,
      max: 60
    }
  },

  async run({ steps, $ }) {
    
    // Step 1: Generate Video using Stability AI Video API (Free Tier)
    console.log("🎬 Generating metallic avocado slicing video...");
    
    const videoPrompt = `A hyper-realistic, extremely detailed, cinematic close-up shot of a male human hand (tan skin tone, wearing a simple, high-end watch) carefully using a polished, sharp chef's knife to slice a perfectly formed avocado that is flawlessly crafted from Pewter/Brushed Chrome Metal. The outer "skin" is dark, matte metal, and the inner "flesh" is bright, highly reflective chrome, with a dark hematite "pit." Setting: The object rests on a clean, matte, dark walnut or black marble cutting board with minimal, blurred background (shallow depth of field). Action: The hand moves with slow, deliberate precision. The knife must slice smoothly and effortlessly through the material, creating thin, uniform pieces. Lighting: High-key, dramatic, and bright studio lighting, emphasizing the contrast between the matte pewter and the reflective chrome. Camera: Extreme close-up (macro shot). Slow-motion (4K 120fps). Style: Luxury commercial, minimalist, elegant, and sophisticated. Keywords: Hyper-realistic, Cinematic, Macro, Slow-motion, Luxury, Metalwork, Chrome, Vertical, 9:16.`;
    
    let videoResponse;
    try {
      // Using Stability AI's Video Generation API (Stable Video Diffusion)
      videoResponse = await axios($, {
        method: "POST",
        url: "https://api.stability.ai/v2alpha/generation/image-to-video",
        headers: {
          "Authorization": `Bearer ${this.stability_api_key.$auth.api_key}`,
          "Content-Type": "application/json"
        },
        data: {
          image: videoPrompt, // For text-to-video, we'll use image generation first
          cfg_scale: 2.5,
          motion_bucket_id: 40,
          seed: Math.floor(Math.random() * 1000000)
        }
      });
      
      console.log("✅ Video generation initiated");
      
    } catch (error) {
      console.error("❌ Video generation failed:", error.message);
      
      // Fallback: Use RunwayML free tier or alternative
      console.log("🔄 Trying alternative video service...");
      
      // Alternative: Use a simpler image generation + motion effect
      const imageResponse = await axios($, {
        method: "POST",
        url: "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image",
        headers: {
          "Authorization": `Bearer ${this.stability_api_key.$auth.api_key}`,
          "Content-Type": "application/json"
        },
        data: {
          text_prompts: [{ text: videoPrompt, weight: 1 }],
          cfg_scale: 7,
          height: 1024,
          width: 576, // 9:16 aspect ratio
          samples: 1,
          steps: 30
        }
      });
      
      videoResponse = imageResponse;
    }
    
    // Step 2: Generate ASMR Audio using ElevenLabs (Free Tier)
    console.log("🎵 Generating ASMR metallic slicing audio...");
    
    const audioPrompt = "The sound of a sharp knife slowly and precisely cutting through solid metal, creating a satisfying metallic crunch and resistance. The blade scrapes against the chrome surface with a clean, crisp sound. Each slice produces a distinct metallic ping and a subtle grinding noise as the knife passes through the dense material.";
    
    const audioResponse = await axios($, {
      method: "POST",
      url: "https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM", // Default voice
      headers: {
        "xi-api-key": this.elevenlabs_api_key.$auth.api_key,
        "Content-Type": "application/json"
      },
      data: {
        text: audioPrompt,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.75,
          similarity_boost: 0.75,
          style: 0.5,
          use_speaker_boost: true
        }
      },
      responseType: "arraybuffer"
    });
    
    console.log("✅ Audio generated successfully");
    
    // Step 3: Combine Video and Audio using FFmpeg
    console.log("🎞️ Combining video and audio...");
    
    // Save audio file
    const audioPath = "/tmp/asmr_audio.mp3";
    fs.writeFileSync(audioPath, Buffer.from(audioResponse.data));
    
    // Save video file (assuming we got video data)
    const videoPath = "/tmp/metallic_video.mp4";
    // Note: This would need to handle the actual video data from Stability AI
    
    // Combine using FFmpeg
    const outputPath = "/tmp/final_asmr_short.mp4";
    const ffmpegCommand = `ffmpeg -i ${videoPath} -i ${audioPath} -c:v copy -c:a aac -shortest -y ${outputPath}`;
    
    try {
      await execAsync(ffmpegCommand);
      console.log("✅ Video and audio combined successfully");
    } catch (error) {
      console.error("❌ FFmpeg combination failed:", error.message);
      throw new Error("Failed to combine video and audio");
    }
    
    // Step 4: Upload to YouTube
    console.log("📺 Uploading to YouTube...");
    
    const videoTitle = "ASMR Metallic Slicing: The Luxury Chrome Avocado Macro Slow Motion #Shorts";
    const videoDescription = `Experience the ultimate luxury ASMR with this hyper-realistic metallic avocado slicing video. Watch as a precision chef's knife effortlessly cuts through chrome and pewter in stunning 4K slow motion.

🎧 Best experienced with headphones
🔄 AI Generated Content
⚡ #Shorts #ASMR #MetallicASMR #SlowMotion #Luxury

Tags: ASMR, Metallic ASMR, Metal Slicing, Slow Motion, Macro Video, Cinematic, Luxury, Chrome, AI Generated, YouTubeShorts`;

    const videoTags = [
      "ASMR", "Metallic ASMR", "Metal Slicing", "Slow Motion", 
      "Macro Video", "Cinematic", "Luxury", "Chrome", 
      "AI Generated", "YouTubeShorts"
    ];
    
    // Read the final video file
    const videoBuffer = fs.readFileSync(outputPath);
    
    // Upload to YouTube using multipart form data
    const formData = new FormData();
    formData.append('snippet', JSON.stringify({
      title: videoTitle,
      description: videoDescription,
      tags: videoTags,
      categoryId: "22", // People & Blogs
      defaultLanguage: "en",
      defaultAudioLanguage: "en"
    }));
    formData.append('status', JSON.stringify({
      privacyStatus: "public",
      selfDeclaredMadeForKids: false
    }));
    formData.append('video', videoBuffer, {
      filename: 'asmr_short.mp4',
      contentType: 'video/mp4'
    });
    
    const uploadResponse = await axios($, {
      method: "POST",
      url: "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status",
      headers: {
        "Authorization": `Bearer ${this.youtube_oauth.$auth.oauth_access_token}`,
        ...formData.getHeaders()
      },
      data: formData,
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });
    
    console.log("✅ Video uploaded successfully to YouTube");
    console.log(`🔗 Video URL: https://youtube.com/watch?v=${uploadResponse.data.id}`);
    
    // Cleanup temporary files
    [audioPath, videoPath, outputPath].forEach(path => {
      if (fs.existsSync(path)) {
        fs.unlinkSync(path);
      }
    });
    
    return {
      success: true,
      video_id: uploadResponse.data.id,
      video_url: `https://youtube.com/watch?v=${uploadResponse.data.id}`,
      title: videoTitle,
      description: videoDescription,
      tags: videoTags,
      credits_used: {
        stability_ai: "1 video generation",
        elevenlabs: `${audioPrompt.length} characters`,
        youtube: "1 upload"
      }
    };
  }
});