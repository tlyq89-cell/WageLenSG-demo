/**
 * WageLenSG Type Definitions
 * Sourced from official Singapore statutory frameworks (MOM, CPF, IRAS, SingStat)
 */

export type ResidencyStatus = 'citizen' | 'pr_year1' | 'pr_year2' | 'pr_full' | 'ep' | 'spass' | 'work_permit';

export type SectorCategory =
  | 'Technology & Software'
  | 'Banking & Financial Services'
  | 'Engineering & Manufacturing'
  | 'Healthcare & Biomedical'
  | 'Sales, Marketing & PR'
  | 'HR, Legal & Corporate Services'
  | 'Supply Chain & Logistics'
  | 'Hospitality, F&B & Retail'
  | 'Built Environment & Construction'
  | 'Design, Media & Communications';

export interface OccupationWageData {
  id: string;
  title: string;
  sector: SectorCategory;
  ssocCode: string; // Singapore Standard Occupational Classification
  p25: number;      // 25th percentile gross monthly wage (MOM OWT)
  median: number;   // 50th percentile (median) gross monthly wage
  p75: number;      // 75th percentile gross monthly wage
  p90: number;      // 90th percentile gross monthly wage
  historicalTrend: {
    year2022: number;
    year2023: number;
    year2024: number;
    year2025: number;
    year2026Est: number;
  };
  yoyGrowthRate: number; // Percentage
  hiringDemandScore: number; // 1-100 index (MOM Job Vacancy data)
  description: string;
  sourceDataset: string;
  sourceDate: string;
}

export interface PWMScheduleGrade {
  grade: string;
  designation: string;
  floor2024: number;
  floor2025: number;
  floor2026: number;
  floor2027?: number;
  trainingRequirements: string;
}

export interface PWMSectorData {
  sectorId: string;
  sectorName: string;
  governingBody: string;
  legalStatus: string;
  effectiveDate: string;
  nextReviewDate: string;
  coverageRules: string;
  grades: PWMScheduleGrade[];
}

export interface CpfAllocation {
  oaMonthly: number; // Ordinary Account
  saMonthly: number; // Special Account
  maMonthly: number; // MediSave Account
  oaRate: number;
  saRate: number;
  maRate: number;
}

export interface CalculationResult {
  grossSalary: number;
  annualGross: number;
  bonusMonths: number;
  annualBonusAmount: number;
  
  // CPF Breakdown (2026 OW ceiling S$8,000)
  employeeCpfMonthly: number;
  employerCpfMonthly: number;
  totalCpfMonthly: number;
  annualEmployeeCpf: number;
  annualEmployerCpf: number;
  annualTotalCpf: number;
  cpfSubjectWage: number;
  cpfAllocation: CpfAllocation;
  
  // Tax Breakdown (IRAS YA2025/2026)
  chargeableIncome: number;
  annualEstimatedTax: number;
  monthlyEstimatedTax: number;
  effectiveTaxRate: number;
  
  // Take-home Pay
  netMonthlyCashTakeHome: number;
  netAnnualCashTakeHome: number;
  
  // Total Compensation Package
  totalAnnualEmployeeValue: number; // Net Take-Home + Total CPF
  
  // Employer view
  employerSdl: number; // Skills Development Levy
  employerFwl: number; // Foreign Worker Levy if applicable
  totalMonthlyCostToEmployer: number;
  totalAnnualCostToEmployer: number;
}

export interface DataSourceMetadata {
  id: string;
  agency: string;
  datasetName: string;
  datasetId: string;
  endpointUrl: string;
  updateCadence: string;
  dataVintage: string;
  legalNotice: string;
  licence: string;
  rateLimit: string;
}

export interface TeamMemberHire {
  id: string;
  roleId: string;
  customTitle?: string;
  experienceLevel: 'junior' | 'mid' | 'senior' | 'lead';
  proposedGrossSalary: number;
  residency: ResidencyStatus;
  headcount: number;
}

export interface SalarySubmission {
  id: string;
  timestamp: string;
  sector: string;
  roleTitle: string;
  yearsExperience: number;
  grossMonthlySalary: number;
  annualBonusMonths: number;
  residency: ResidencyStatus;
  consentedDataSharing: boolean;
  consentedBenchmarking: boolean;
}

export type NavigationTab =
  | 'calculator'
  | 'wage-floors'
  | 'employer'
  | 'career-coach'
  | 'ai-advisor'
  | 'singstat-live';

export interface SingStatResourceRecord {
  id: string;
  title: string;
  theme?: string;
  subject?: string;
  topic?: string;
  tableType?: string;
}

export interface SingStatResourceSearchResponse {
  Data: {
    generatedBy?: string;
    dateGenerated?: string;
    total: number;
    records: SingStatResourceRecord[];
  };
  DataCount: number;
  StatusCode: number;
  Message: string;
}

export interface SingStatMetadataVariable {
  seriesNo: string;
  rowText: string;
  uoM?: string;
  footnote?: string;
}

export interface SingStatMetadataRecord {
  id: string;
  title: string;
  theme?: string;
  subject?: string;
  topic?: string;
  groupTitle?: string;
  frequency?: string;
  dataSource?: string;
  datasource?: string;
  footnote?: string;
  dataLastUpdated?: string;
  variables?: SingStatMetadataVariable[];
}

export interface SingStatMetadataResponse {
  Data: {
    records?: SingStatMetadataRecord;
    id?: string;
    title?: string;
    theme?: string;
    subject?: string;
    topic?: string;
    frequency?: string;
    datasource?: string;
    dataSource?: string;
    footnote?: string;
    dataLastUpdated?: string;
    dateGenerated?: string;
    generatedBy?: string;
    variables?: SingStatMetadataVariable[];
  };
  DataCount: number;
  StatusCode: number;
  Message: string;
}

export interface SingStatDataColumn {
  key: string;
  value: string;
}

export interface SingStatDataRow {
  seriesNo: string;
  rowText: string;
  uoM?: string;
  footnote?: string;
  columns: SingStatDataColumn[];
}

export interface SingStatTableDataResponse {
  Data: {
    id: string;
    title: string;
    theme?: string;
    subject?: string;
    topic?: string;
    frequency?: string;
    datasource?: string;
    footnote?: string;
    dataLastUpdated?: string;
    dateGenerated?: string;
    limit?: string | null;
    timeFilter?: string | null;
    offset?: string | null;
    row: SingStatDataRow[];
  };
  DataCount: number;
  StatusCode: number;
  Message: string;
}


