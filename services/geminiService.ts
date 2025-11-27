import { GoogleGenAI, Type } from "@google/genai";
import { AttendanceRecord } from "../types";

// Initialize the client with the environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Converts a File object to a Base64 string.
 */
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(",")[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Analyzes the attendance sheet image and extracts structured data.
 */
export const analyzeAttendanceSheet = async (file: File): Promise<AttendanceRecord[]> => {
  const base64Image = await fileToGenerativePart(file);

  const prompt = `
    Analyze this attendance table image. Extract the following data for each row/subject:
    1. Subject Code
    2. Subject Description (Name)
    3. Present (P) count - integer
    4. Absent (A) count - integer
    5. OD/ML Taken (OD) count - integer
    6. OD ML % approved - float (e.g. 15.00)

    Ignore the header row and total rows.
    Ensure all numerical values are numbers, not strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Image,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subjectCode: { type: Type.STRING },
              subjectName: { type: Type.STRING },
              present: { type: Type.NUMBER },
              absent: { type: Type.NUMBER },
              od: { type: Type.NUMBER },
              odApprovedPercent: { type: Type.NUMBER },
            },
            required: ["subjectCode", "subjectName", "present", "absent", "od", "odApprovedPercent"],
          },
        },
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as AttendanceRecord[];
      return data;
    }
    
    throw new Error("No data returned from Gemini");
  } catch (error) {
    console.error("Error analyzing attendance sheet:", error);
    throw error;
  }
};