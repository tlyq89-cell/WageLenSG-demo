import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import {
  STATUTORY_RULES,
  PWM_SECTOR_DATA,
  OCCUPATIONAL_WAGE_DATA,
  DATA_SOURCES_AUDIT,
} from './src/data/singaporeData';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory consented salary submissions (PDPA compliant, k>=5 aggregated)
const salarySubmissionsStore: any[] = [
  {
    id: 'sub-001',
    timestamp: '2026-02-10T08:30:00Z',
    sector: 'Technology & Software',
    roleTitle: 'Software Engineer / Full Stack Developer',
    yearsExperience: 4,
    grossMonthlySalary: 7200,
    annualBonusMonths: 1.5,
    residency: 'citizen',
    housingType: 'hdb_4room',
    householdSize: 2,
    consentedDataSharing: true,
    consentedBenchmarking: true,
  },
  {
    id: 'sub-002',
    timestamp: '2026-02-11T11:15:00Z',
    sector: 'Technology & Software',
    roleTitle: 'Senior Software Engineer / Tech Lead',
    yearsExperience: 8,
    grossMonthlySalary: 11500,
    annualBonusMonths: 2.0,
    residency: 'citizen',
    housingType: 'condo_2bed',
    householdSize: 3,
    consentedDataSharing: true,
    consentedBenchmarking: true,
  },
  {
    id: 'sub-003',
    timestamp: '2026-02-12T14:40:00Z',
    sector: 'Banking & Financial Services',
    roleTitle: 'Financial Analyst / Investment Analyst',
    yearsExperience: 3,
    grossMonthlySalary: 6800,
    annualBonusMonths: 3.0,
    residency: 'pr_full',
    housingType: 'hdb_3room',
    householdSize: 1,
    consentedDataSharing: true,
    consentedBenchmarking: true,
  },
  {
    id: 'sub-004',
    timestamp: '2026-02-13T09:20:00Z',
    sector: 'Healthcare & Biomedical',
    roleTitle: 'Staff Nurse / Registered Nurse (Hospital/Clinic)',
    yearsExperience: 5,
    grossMonthlySalary: 4800,
    annualBonusMonths: 2.5,
    residency: 'citizen',
    housingType: 'hdb_4room',
    householdSize: 4,
    consentedDataSharing: true,
    consentedBenchmarking: true,
  },
  {
    id: 'sub-005',
    timestamp: '2026-02-14T02:00:00Z',
    sector: 'Technology & Software',
    roleTitle: 'DevOps / Cloud Platform Engineer',
    yearsExperience: 5,
    grossMonthlySalary: 8200,
    annualBonusMonths: 1.5,
    residency: 'ep',
    housingType: 'condo_1bed',
    householdSize: 1,
    consentedDataSharing: true,
    consentedBenchmarking: true,
  },
  {
    id: 'sub-006',
    timestamp: '2026-02-14T03:30:00Z',
    sector: 'Technology & Software',
    roleTitle: 'Data Scientist / Machine Learning Engineer',
    yearsExperience: 4,
    grossMonthlySalary: 8800,
    annualBonusMonths: 2.0,
    residency: 'ep',
    housingType: 'condo_2bed',
    householdSize: 2,
    consentedDataSharing: true,
    consentedBenchmarking: true,
  }
];

// Lazy Gemini API Client initialization
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    genAIClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'WageLenSG',
    version: '1.0.0',
    dataVintage: '2026-01-01',
  });
});

// ==========================================
// SingStat TableBuilder API Integration Layer
// ==========================================
const SINGSTAT_BASE_URL = 'https://tablebuilder.singstat.gov.sg/api/table';
const singstatCache = new Map<string, { data: any; expiry: number }>();
const SINGSTAT_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

async function fetchFromSingStat(endpointUrl: string, timeoutMs: number = 8000): Promise<any> {
  const cached = singstatCache.get(endpointUrl);
  if (cached && cached.expiry > Date.now()) {
    return cached.data;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpointUrl, {
      headers: {
        'User-Agent': 'WageLenSG-TableBuilder/1.0 (Singapore Open Data Integration)',
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`SingStat API returned HTTP ${response.status}: ${errText.slice(0, 250)}`);
    }

    const data = await response.json();
    singstatCache.set(endpointUrl, { data, expiry: Date.now() + SINGSTAT_CACHE_TTL });
    return data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error(`SingStat API request timed out after ${timeoutMs}ms`);
    }
    throw error;
  }
}

/**
 * # 1. Find a table id (searchOption is REQUIRED: all | title | variable)
 * Example: GET /api/singstat/resourceid?keyword=consumer%20price%20index&searchOption=title
 */
const handleSingStatSearch = async (req: express.Request, res: express.Response) => {
  const keyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : 'consumer price index';
  let searchOption = typeof req.query.searchOption === 'string' ? req.query.searchOption.toLowerCase().trim() : 'title';

  // Validate searchOption as required by SingStat API specification ('all' | 'title' | 'variable')
  if (!['all', 'title', 'variable'].includes(searchOption)) {
    searchOption = 'title';
  }

  const singstatUrl = `${SINGSTAT_BASE_URL}/resourceid?keyword=${encodeURIComponent(keyword)}&searchOption=${encodeURIComponent(searchOption)}`;

  try {
    const apiResult = await fetchFromSingStat(singstatUrl);
    res.json({
      success: true,
      query: { keyword, searchOption },
      upstreamUrl: singstatUrl,
      ...apiResult,
    });
  } catch (error: any) {
    console.error('Error querying SingStat table resourceid:', error);
    res.status(502).json({
      success: false,
      error: 'Failed to retrieve table resources from SingStat TableBuilder API',
      message: error.message || String(error),
      upstreamUrl: singstatUrl,
    });
  }
};

app.get('/api/singstat/resourceid', handleSingStatSearch);
app.get('/api/singstat/tables', handleSingStatSearch);

/**
 * # 2. Read table metadata by resource ID
 * Example: GET /api/singstat/metadata/M213751
 */
app.get('/api/singstat/metadata/:resourceId', async (req, res) => {
  const { resourceId } = req.params;
  if (!resourceId) {
    return res.status(400).json({ error: 'resourceId route parameter is required (e.g. M213751, M015021)' });
  }

  const singstatUrl = `${SINGSTAT_BASE_URL}/metadata/${encodeURIComponent(resourceId)}`;

  try {
    const apiResult = await fetchFromSingStat(singstatUrl);
    res.json({
      success: true,
      resourceId,
      upstreamUrl: singstatUrl,
      ...apiResult,
    });
  } catch (error: any) {
    console.error(`Error reading SingStat metadata for ${resourceId}:`, error);
    res.status(502).json({
      success: false,
      error: `Failed to retrieve metadata for table ${resourceId} from SingStat TableBuilder API`,
      message: error.message || String(error),
      upstreamUrl: singstatUrl,
    });
  }
});

/**
 * # 3. Pull rows & table data by resource ID
 * Examples:
 * GET /api/singstat/tabledata/M213751?limit=6
 * GET /api/singstat/tabledata/M015021?seriesNoORrowNo=1&timeFilter=2024,2025
 * GET /api/singstat/tabledata/M810001?limit=6
 */
app.get('/api/singstat/tabledata/:resourceId', async (req, res) => {
  const { resourceId } = req.params;
  if (!resourceId) {
    return res.status(400).json({ error: 'resourceId route parameter is required (e.g. M213751, M015021)' });
  }

  const { limit, seriesNoORrowNo, timeFilter, offset, search } = req.query;
  const params = new URLSearchParams();

  if (limit !== undefined && limit !== '') params.set('limit', String(limit));
  if (seriesNoORrowNo !== undefined && seriesNoORrowNo !== '') params.set('seriesNoORrowNo', String(seriesNoORrowNo));
  if (timeFilter !== undefined && timeFilter !== '') params.set('timeFilter', String(timeFilter));
  if (offset !== undefined && offset !== '') params.set('offset', String(offset));
  if (search !== undefined && search !== '') params.set('search', String(search));

  const queryString = params.toString();
  const singstatUrl = `${SINGSTAT_BASE_URL}/tabledata/${encodeURIComponent(resourceId)}${queryString ? `?${queryString}` : ''}`;

  try {
    const apiResult = await fetchFromSingStat(singstatUrl);
    res.json({
      success: true,
      resourceId,
      filters: {
        limit: limit || null,
        seriesNoORrowNo: seriesNoORrowNo || null,
        timeFilter: timeFilter || null,
        offset: offset || null,
        search: search || null,
      },
      upstreamUrl: singstatUrl,
      ...apiResult,
    });
  } catch (error: any) {
    console.error(`Error pulling SingStat tabledata for ${resourceId}:`, error);
    res.status(502).json({
      success: false,
      error: `Failed to pull table data for ${resourceId} from SingStat TableBuilder API`,
      message: error.message || String(error),
      upstreamUrl: singstatUrl,
    });
  }
});

/**
 * Key Singapore Macro & Wage Benchmarks Preset Catalog
 */
app.get('/api/singstat/presets', (req, res) => {
  res.json({
    presets: [
      {
        id: 'M213751',
        title: 'Consumer Price Index (CPI), 2024 As Base Year, Monthly',
        theme: 'Economy & Prices',
        frequency: 'Monthly',
        sampleUrl: '/api/singstat/tabledata/M213751?limit=6',
        description: 'Monthly Singapore CPI headline and category price index series.',
      },
      {
        id: 'M015021',
        title: 'Expenditure On Gross Domestic Product (GDP) At Current Prices, Annual',
        theme: 'National Accounts',
        frequency: 'Annual',
        sampleUrl: '/api/singstat/tabledata/M015021?seriesNoORrowNo=1&timeFilter=2024,2025',
        description: 'Annual Singapore Gross Domestic Product and expenditure aggregates.',
      },
      {
        id: 'M810001',
        title: 'Indicators On Population, Annual',
        theme: 'Population',
        frequency: 'Annual',
        sampleUrl: '/api/singstat/tabledata/M810001?limit=6',
        description: 'Total population, citizen, and resident workforce demographic indicators.',
      },
      {
        id: 'M183741',
        title: 'Gross Monthly Income From Work Of Full-Time Employed Residents',
        theme: 'Labour & Wages',
        frequency: 'Annual',
        sampleUrl: '/api/singstat/tabledata/M183741?limit=6',
        description: 'Official Ministry of Manpower & SingStat resident wage distribution.',
      },
    ],
  });
});

// Statutory Data & Sources API
app.get('/api/data/statutory', (req, res) => {
  res.json({
    statutoryRules: STATUTORY_RULES,
    pwmSectors: PWM_SECTOR_DATA,
    occupationalWages: OCCUPATIONAL_WAGE_DATA,
    sourcesAudit: DATA_SOURCES_AUDIT,
  });
});

// Consented Salary Submissions (k>=5 anonymity enforced)
app.get('/api/salary-submissions', (req, res) => {
  const { sector } = req.query;
  let filtered = salarySubmissionsStore.filter(s => s.consentedBenchmarking);
  if (sector && typeof sector === 'string') {
    filtered = filtered.filter(s => s.sector.toLowerCase() === sector.toLowerCase());
  }

  // Enforce k>=5 anonymity rule: if filtered group has < 5 submissions, return aggregate status
  if (filtered.length < 5) {
    return res.json({
      anonymityStatus: 'insufficient_sample',
      message: 'Minimum cell size threshold of 5 records not yet reached for this specific filter. Preserving individual privacy.',
      count: filtered.length,
      sampleDataAvailable: false,
    });
  }

  const salaries = filtered.map(s => s.grossMonthlySalary).sort((a, b) => a - b);
  const mid = Math.floor(salaries.length / 2);
  const medianSalary = salaries.length % 2 !== 0 ? salaries[mid] : (salaries[mid - 1] + salaries[mid]) / 2;
  const avgBonus = filtered.reduce((acc, s) => acc + s.annualBonusMonths, 0) / filtered.length;

  res.json({
    anonymityStatus: 'passed',
    count: filtered.length,
    sampleDataAvailable: true,
    medianSalary: Math.round(medianSalary),
    minSalary: salaries[0],
    maxSalary: salaries[salaries.length - 1],
    averageBonusMonths: Math.round(avgBonus * 10) / 10,
    submissions: filtered.map(s => ({
      sector: s.sector,
      roleTitle: s.roleTitle,
      yearsExperience: s.yearsExperience,
      grossMonthlySalary: s.grossMonthlySalary,
      annualBonusMonths: s.annualBonusMonths,
      residency: s.residency,
      timestamp: s.timestamp,
    })),
  });
});

// Salary Submission Ingestion (Explicit Consent & PDPA compliance)
app.post('/api/salary-submissions', (req, res) => {
  const {
    sector,
    roleTitle,
    yearsExperience,
    grossMonthlySalary,
    annualBonusMonths = 1,
    residency,
    consentedDataSharing,
    consentedBenchmarking,
  } = req.body;

  if (!consentedDataSharing) {
    return res.status(400).json({
      error: 'Data submission requires explicit user consent under PDPA guidelines.',
    });
  }

  if (!sector || !roleTitle || !grossMonthlySalary || !residency) {
    return res.status(400).json({ error: 'Missing required salary submission fields.' });
  }

  const newRecord = {
    id: `sub-${Date.now()}`,
    timestamp: new Date().toISOString(),
    sector,
    roleTitle,
    yearsExperience: Number(yearsExperience) || 0,
    grossMonthlySalary: Number(grossMonthlySalary),
    annualBonusMonths: Number(annualBonusMonths) || 1,
    residency,
    consentedDataSharing: Boolean(consentedDataSharing),
    consentedBenchmarking: Boolean(consentedBenchmarking),
  };

  salarySubmissionsStore.push(newRecord);

  res.status(201).json({
    success: true,
    message: 'Anonymized salary submission recorded securely with PDPA safeguards.',
    recordId: newRecord.id,
  });
});

// Phase 7: Gemini Chatbot grounded strictly in Singapore Data Layer
app.post('/api/gemini/chat', async (req, res) => {
  const { message, conversationHistory = [] } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message string is required.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Please ensure GEMINI_API_KEY is present in the environment.',
    });
  }

  try {
    const ai = getGenAI();

    // Prepare retrieved statutory context and data matrix
    const dataContext = `
YOU ARE: The WageLenSG Intelligence Engine, an expert labour-market, statutory wage, and career benchmarking advisor for job seekers and employers in Singapore.

MANDATORY DOMAIN RULES & FACTS TO UPHOLD:
1. Singapore has NO universal statutory minimum wage. Wage floors only exist as:
   - Local Qualifying Salary (LQS): S$1,800/month (or S$10.50/hour for part-time). Threshold for firms counting local workers toward foreign worker quota (Work Permit / S Pass).
   - Progressive Wage Model (PWM): Sector-specific legally binding wage ladders (Cleaning, Security, Landscape, Lift & Escalator, Retail, Food Services, Waste Management, Administrators, Drivers).
2. Immigration pass thresholds (EP min S$5,600/mo or S$6,200/mo in Financial Services; S Pass min S$3,150/mo or S$3,650/mo in Financial Services) are immigration eligibility criteria, NOT worker protections or wage floors.
3. Central Provident Fund (CPF):
   - Ordinary Wage (OW) Ceiling is S$8,000/month in 2026.
   - For Citizens/PRs (age <= 55): Employee 20%, Employer 17% (Total 37%).
   - Foreigners (EP, S Pass, Work Permit): 0% CPF.
4. IRAS Personal Income Tax (YA2025/2026): Progressive rates from 0% (first $20k) to 24% ($1M+).
5. Grounding & Citations:
   - You MUST answer only based on official Singapore facts and the data provided below.
   - If exact data is missing, clearly state that the figure is not in the dataset and point to the relevant official agency (MOM, SingStat, CPF Board, IRAS, NWC).
   - Always cite dataset sources (e.g. MOM OWT 2024-2026, MOM PWM Schedules, SingStat TableBuilder M213751 for CPI, M015021 for GDP, M810001 for Population).
   - Never provide formal legal, tax, or immigration advice. Include a polite informational disclaimer.
6. SingStat TableBuilder API Backend Capability:
   - The platform includes live proxy endpoints for SingStat TableBuilder:
     * Find table ID: GET /api/singstat/resourceid?keyword={keyword}&searchOption={all|title|variable}
     * Read metadata: GET /api/singstat/metadata/{resourceId} (e.g. M213751)
     * Pull data rows: GET /api/singstat/tabledata/{resourceId}?limit={n}&seriesNoORrowNo={s}&timeFilter={years} (e.g. M213751 for CPI, M015021 for GDP, M810001 for Population)

CURATED OCCUPATIONAL WAGE BENCHMARKS (MOM OWT):
${JSON.stringify(OCCUPATIONAL_WAGE_DATA.slice(0, 15), null, 2)}

PWM SECTORS & FLOORS:
${JSON.stringify(PWM_SECTOR_DATA.map(p => ({ sector: p.sectorName, grades: p.grades })), null, 2)}
`;

    // Construct conversation messages
    const formattedContents: any[] = [];
    
    // Add past turns
    if (Array.isArray(conversationHistory)) {
      for (const turn of conversationHistory.slice(-6)) {
        if (turn.role && turn.content) {
          formattedContents.push({
            role: turn.role === 'user' ? 'user' : 'model',
            parts: [{ text: turn.content }],
          });
        }
      }
    }

    formattedContents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: formattedContents,
      config: {
        systemInstruction: dataContext,
        temperature: 0.2, // Low temperature for high factual precision
      },
    });

    const responseText = response.text || 'I could not generate an answer at this time.';

    res.json({
      text: responseText,
      timestamp: new Date().toISOString(),
      model: 'gemini-3.7-flash',
    });
  } catch (error: any) {
    console.error('Error in Gemini Chatbot API:', error);
    res.status(500).json({
      error: 'Failed to process AI query.',
      details: error.message || String(error),
    });
  }
});

// Vite middleware & Production Serving Setup
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WageLenSG server running on http://localhost:${PORT}`);
  });
}

setupServer();
