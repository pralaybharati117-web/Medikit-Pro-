import { GoogleGenAI, Type } from "@google/genai";
import { Hospital, PatientRecord } from '../types';
import { generateId } from './storageService';

export const generateSampleData = async (hospitalId: string, count: number = 5): Promise<PatientRecord[]> => {
  if (!process.env.API_KEY) {
    console.warn("API Key not found");
    return [];
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate ${count} realistic synthetic patient records for a hospital visit tracker. 
      The data should be realistic medical data.
      Format: JSON Array.
      Fields required:
      - patientName (String)
      - phoneNumber (String, realistic format)
      - visitDate (String, YYYY-MM-DD, within last 3 months)
      - diagnosis (String, medical condition)
      - clinicalFindings (String, short description of symptoms/vitals)
      - nextVisitDate (String, YYYY-MM-DD, future date from visitDate)
      - comments (String, doctor's advice)`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    patientName: { type: Type.STRING },
                    phoneNumber: { type: Type.STRING },
                    visitDate: { type: Type.STRING },
                    diagnosis: { type: Type.STRING },
                    clinicalFindings: { type: Type.STRING },
                    nextVisitDate: { type: Type.STRING },
                    comments: { type: Type.STRING }
                }
            }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Transform to PatientRecord type
    return rawData.map((item: any) => ({
      id: generateId(),
      hospitalId,
      patientName: item.patientName,
      phoneNumber: item.phoneNumber,
      visitDate: item.visitDate,
      diagnosis: item.diagnosis,
      clinicalFindings: item.clinicalFindings,
      nextVisitDate: item.nextVisitDate,
      comments: item.comments,
      createdAt: Date.now()
    }));

  } catch (error) {
    console.error("Failed to generate data with Gemini:", error);
    return [];
  }
};