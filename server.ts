import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload limits for base64 image uploads
  app.use(express.json({ limit: "15mb" }));

  // Helper to securely locate any configured style of Gemini API key from environment
  function getResolvedApiKey(): string {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim().length > 0) {
      return key.trim();
    }

    // Checking alternative common variables
    const alternatives = ["GOOGLE_API_KEY", "GOOGLE_GENAI_API_KEY", "API_KEY", "VITE_GEMINI_API_KEY"];
    for (const alt of alternatives) {
      const altVal = process.env[alt];
      if (altVal && altVal !== "MY_GEMINI_API_KEY" && altVal.trim().length > 0) {
        console.log(`Using credentials from alternative environment variable: ${alt}`);
        return altVal.trim();
      }
    }

    // Pattern matching keys
    for (const keyName of Object.keys(process.env)) {
      if ((keyName.includes("GEMINI") || keyName.includes("API_KEY")) && keyName !== "GEMINI_API_KEY") {
        const val = process.env[keyName];
        if (val && val !== "MY_GEMINI_API_KEY" && val.trim().length > 0) {
          console.log(`Using credentials from fuzzy-matched variable: ${keyName}`);
          return val.trim();
        }
      }
    }

    throw new Error(
      "GEMINI_API_KEY is not defined in your application environment. " +
      "Please navigate to the Settings > Secrets panel in your Google AI Studio UI, " +
      "add a secret named GEMINI_API_KEY containing your valid Gemini API Key, then re-trigger or restart."
    );
  }

  // Laser lazy initializer to prevent immediate server crash or ADC fallback permission issues
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = getResolvedApiKey();
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // Endpoint to discover football lookalike player
  app.post("/api/lookalike", async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Missing image data" });
      }

      // Strip potential base64 preamble (e.g. "data:image/png;base64,")
      let base64Data = image;
      let mimeType = "image/jpeg";

      const parts = image.match(/^data:([^;]+);base64,(.*)$/);
      if (parts) {
        mimeType = parts[1];
        base64Data = parts[2];
      }

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: base64Data,
        },
      };

      const promptPart = {
        text: `Analyze the user's face in the uploaded image and find their professional football (soccer) player lookalike.

The goal is to determine the most similar active or legendary player (male or female) who resembles this face in terms of structure, bone shape, eyes, hair style, facial hair, smile, nationality characteristics, or vibe.

Along with finding the Lookalike, determine the player's core attributes and details:
- Resemblance rating (40-99%)
- Position (Forward, Midfielder, Defender, Goalkeeper)
- Player Vibe (a cool scouting nickname in 2-4 words)
- Highlighted shared visual features
- Short explanatory matching reasoning (very engaging and enthusiastic, like a scout report)
- Dynamic player chemistry stats: Pace, Shooting, Passing, Dribbling, Defending, Physical (Scale 50-99) reflecting BOTH the player's real skill and matching the user's facial expression's intensity.
- Fun trivia fact about the footy player.
- 2 alternate player match possibilities.

Ensure the output matches the following JSON schema strictly:
{
  "playerName": "Cristiano Ronaldo",
  "resemblancePercentage": 89,
  "currentClub": "Al-Nassr",
  "nationality": "Portugal",
  "position": "Forward",
  "playerVibe": "Intense Clinical Finisher",
  "sharedFeatures": ["Strong defined jawline", "Determined, focused eyes", "Symmetric hair volume"],
  "matchReasoning": "Your facial structure has a powerful bilateral symmetry and a highly focused stare that aligns with Ronaldo\\'s athletic determination. The chin and eyebrow alignment capture his iconic look.",
  "stats": {
    "pace": 91,
    "shooting": 94,
    "passing": 82,
    "dribbling": 87,
    "defending": 40,
    "physical": 88
  },
  "funFact": "He has won five Ballon d'Or awards and holds the record for most international goals in football history.",
  "alternativeMatches": [
    {
      "playerName": "Son Heung-min",
      "resemblancePercentage": 74,
      "reason": "Dynamic smile and high cheekbones similarity."
    },
    {
      "playerName": "Erling Haaland",
      "resemblancePercentage": 61,
      "reason": "Powerful jaw and athletic brow shape."
    }
  ]
}`,
      };

      const response = await getGeminiClient().models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, promptPart] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              playerName: { type: Type.STRING },
              resemblancePercentage: { type: Type.INTEGER },
              currentClub: { type: Type.STRING },
              nationality: { type: Type.STRING },
              position: { type: Type.STRING },
              playerVibe: { type: Type.STRING },
              sharedFeatures: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              matchReasoning: { type: Type.STRING },
              stats: {
                type: Type.OBJECT,
                properties: {
                  pace: { type: Type.INTEGER },
                  shooting: { type: Type.INTEGER },
                  passing: { type: Type.INTEGER },
                  dribbling: { type: Type.INTEGER },
                  defending: { type: Type.INTEGER },
                  physical: { type: Type.INTEGER },
                },
                required: ["pace", "shooting", "passing", "dribbling", "defending", "physical"],
              },
              funFact: { type: Type.STRING },
              alternativeMatches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    playerName: { type: Type.STRING },
                    resemblancePercentage: { type: Type.INTEGER },
                    reason: { type: Type.STRING },
                  },
                  required: ["playerName", "resemblancePercentage", "reason"],
                },
              },
            },
            required: [
              "playerName",
              "resemblancePercentage",
              "currentClub",
              "nationality",
              "position",
              "playerVibe",
              "sharedFeatures",
              "matchReasoning",
              "stats",
              "funFact",
              "alternativeMatches",
            ],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response content from scanning model");
      }

      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (err: any) {
      console.error("Match Analysis Error:", err);
      let clientMsg = err?.message || "Failed to analyze photo lookalike.";
      
      // Provide clear guidance if security flags/leak blocks are triggered or token scopes fail
      if (clientMsg.toLowerCase().includes("leaked") || clientMsg.toLowerCase().includes("leak")) {
        clientMsg = "This API key has been flagged as leaked by Google's security systems because it was posted in chat. For security reasons, please go to Google AI Studio > Settings > Secrets and configure a brand-new, private GEMINI_API_KEY there.";
      } else if (clientMsg.toLowerCase().includes("insufficient") || clientMsg.toLowerCase().includes("permission_denied") || clientMsg.toLowerCase().includes("scope")) {
        clientMsg = "The current API key has insufficient authentication scopes or is locked. Try generating a fresh API key inside Google AI Studio and inputting it securely in the Secrets panel.";
      }
      
      res.status(500).json({ error: clientMsg });
    }
  });

  // Handle serving in dev / production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Football Matcher Server started on port ${PORT}`);
  });
}

startServer();
