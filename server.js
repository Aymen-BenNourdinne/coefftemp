const path = require("path");
const express = require("express");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

app.post("/api/research-company", async (req, res) => {
  try {
    assertGeminiConfigured();
    const input = sanitizeCompanyInput(req.body || {});
    if (!input.company_name) {
      return res.status(400).json({ message: "Company name is required." });
    }

    const { GoogleGenAI, Type } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `Research the company using public information only.

Input:
- Company name: ${input.company_name}
- Website: ${input.official_website || "Not provided"}
- Country or main market: ${input.country_or_market || "Not provided"}
- Industry or business type: ${input.industry || "Not provided"}

Return structured JSON only. Do not invent facts. If something is not publicly available, write "Not publicly confirmed."

Look for:
- Official company website
- Main services or products
- Industry
- Target customers
- Country or market
- Company size, if publicly available
- Publicly visible operational model
- Publicly visible branches, departments, or locations
- Possible ERP, CRM, booking, inventory, finance, HR, or customer-service needs
- Public signs of digital maturity
- Any public information that may affect implementation readiness

Confidence rules:
- High confidence: supported by official sources
- Medium confidence: supported by reliable third-party sources
- Low confidence: inferred from limited public information`;

    const response = await generateJson(ai, Type, {
      prompt,
      schema: companyProfileSchema(Type),
      useSearch: true
    });

    const profile = normalizeProfile(response.json, input);
    profile.sources = mergeSources(profile.sources, extractGroundingSources(response.raw));

    return res.json({ profile });
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: publicErrorMessage(error) });
  }
});

app.post("/api/generate-report", async (req, res) => {
  try {
    assertGeminiConfigured();
    const payload = req.body || {};

    const { GoogleGenAI, Type } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `Create a practical KOVAC readiness report from this assessment payload.

Rules:
- Be clear, executive-friendly, and specific.
- Do not use hype or generic AI startup language.
- Do not invent company facts.
- If a fact needs confirmation, put it in assumptions_needing_confirmation.
- Include questions to ask before choosing SAP, Oracle, Microsoft Dynamics, CRM, ERP, or a custom system.
- Mention that public research was used only if research_allowed is true.

Payload JSON:
${JSON.stringify(payload, null, 2)}`;

    const response = await generateJson(ai, Type, {
      prompt,
      schema: reportSchema(Type),
      useSearch: false
    });

    return res.json({ report: response.json });
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: publicErrorMessage(error) });
  }
});

app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    return res.sendFile(path.join(__dirname, "index.html"));
  }
  return next();
});

app.listen(PORT, () => {
  console.log(`KOVAC demo server running at http://localhost:${PORT}`);
});

function assertGeminiConfigured() {
  if (!process.env.GEMINI_API_KEY) {
    const error = new Error("Gemini is not configured on the server.");
    error.statusCode = 503;
    throw error;
  }
}

function sanitizeCompanyInput(input) {
  return {
    company_name: clean(input.company_name || input.companyName),
    official_website: clean(input.official_website || input.companyWebsite),
    country_or_market: clean(input.country_or_market || input.companyCountry),
    industry: clean(input.industry || input.companyIndustry)
  };
}

function clean(value) {
  return String(value || "").trim().slice(0, 500);
}

async function generateJson(ai, Type, { prompt, schema, useSearch }) {
  const config = {
    temperature: 0.2,
    responseMimeType: "application/json",
    responseSchema: schema
  };

  if (useSearch) {
    config.tools = [{ googleSearch: {} }];
  }

  let raw;
  try {
    raw = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config
    });
  } catch (error) {
    if (!useSearch) throw error;
    raw = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `${prompt}\n\nReturn valid JSON with the requested fields.`,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
  }

  return {
    raw,
    json: parseJsonResponse(raw)
  };
}

function parseJsonResponse(response) {
  const text = response.text || response.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
  const cleaned = text.replace(/^```json/i, "").replace(/^```/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch (error) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw error;
  }
}

function companyProfileSchema(Type) {
  return {
    type: Type.OBJECT,
    properties: {
      company_name: { type: Type.STRING },
      official_website: { type: Type.STRING },
      industry: { type: Type.STRING },
      country_or_market: { type: Type.STRING },
      main_services: { type: Type.ARRAY, items: { type: Type.STRING } },
      target_customers: { type: Type.ARRAY, items: { type: Type.STRING } },
      visible_operations: { type: Type.ARRAY, items: { type: Type.STRING } },
      possible_system_needs: { type: Type.ARRAY, items: { type: Type.STRING } },
      readiness_context: {
        type: Type.OBJECT,
        properties: {
          likely_erp_needs: { type: Type.STRING },
          likely_crm_needs: { type: Type.STRING },
          likely_data_challenges: { type: Type.STRING },
          likely_process_challenges: { type: Type.STRING },
          likely_customer_service_challenges: { type: Type.STRING }
        }
      },
      research_confidence: {
        type: Type.OBJECT,
        properties: {
          overall: { type: Type.STRING },
          notes: { type: Type.STRING }
        }
      },
      sources: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: [
      "company_name",
      "official_website",
      "industry",
      "country_or_market",
      "main_services",
      "target_customers",
      "visible_operations",
      "possible_system_needs",
      "readiness_context",
      "research_confidence",
      "sources"
    ]
  };
}

function reportSchema(Type) {
  return {
    type: Type.OBJECT,
    properties: {
      company_profile_summary: { type: Type.STRING },
      research_based_assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
      assumptions_needing_confirmation: { type: Type.ARRAY, items: { type: Type.STRING } },
      readiness_score: { type: Type.NUMBER },
      main_operational_risks: { type: Type.ARRAY, items: { type: Type.STRING } },
      data_risks: { type: Type.ARRAY, items: { type: Type.STRING } },
      process_risks: { type: Type.ARRAY, items: { type: Type.STRING } },
      people_adoption_risks: { type: Type.ARRAY, items: { type: Type.STRING } },
      suggested_next_actions: { type: Type.ARRAY, items: { type: Type.STRING } },
      system_selection_questions: { type: Type.ARRAY, items: { type: Type.STRING } },
      sources: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: [
      "company_profile_summary",
      "research_based_assumptions",
      "assumptions_needing_confirmation",
      "readiness_score",
      "main_operational_risks",
      "data_risks",
      "process_risks",
      "people_adoption_risks",
      "suggested_next_actions",
      "system_selection_questions",
      "sources"
    ]
  };
}

function normalizeProfile(profile, input) {
  const fallback = "Not publicly confirmed.";
  return {
    company_name: profile.company_name || input.company_name || fallback,
    official_website: profile.official_website || input.official_website || fallback,
    industry: profile.industry || input.industry || fallback,
    country_or_market: profile.country_or_market || input.country_or_market || fallback,
    main_services: asArray(profile.main_services, fallback),
    target_customers: asArray(profile.target_customers, fallback),
    visible_operations: asArray(profile.visible_operations, fallback),
    possible_system_needs: asArray(profile.possible_system_needs, fallback),
    readiness_context: profile.readiness_context || {
      likely_erp_needs: fallback,
      likely_crm_needs: fallback,
      likely_data_challenges: fallback,
      likely_process_challenges: fallback,
      likely_customer_service_challenges: fallback
    },
    research_confidence: profile.research_confidence || {
      overall: "Low confidence",
      notes: fallback
    },
    sources: asArray(profile.sources, "")
  };
}

function asArray(value, fallback) {
  if (Array.isArray(value)) {
    const cleanValues = value.map((item) => String(item || "").trim()).filter(Boolean);
    return cleanValues.length ? cleanValues : fallback ? [fallback] : [];
  }
  const text = String(value || "").trim();
  return text ? [text] : fallback ? [fallback] : [];
}

function extractGroundingSources(response) {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  return chunks
    .map((chunk) => chunk.web)
    .filter(Boolean)
    .map((web) => web.uri || web.url)
    .filter(Boolean);
}

function mergeSources(...sourceGroups) {
  return [...new Set(sourceGroups.flat().filter(Boolean))].slice(0, 12);
}

function publicErrorMessage(error) {
  if (error.statusCode === 503) {
    return "Gemini is not configured on the server. Add GEMINI_API_KEY to the environment and restart the demo.";
  }
  return "The secure Gemini request could not be completed. You can continue manually or try again.";
}
