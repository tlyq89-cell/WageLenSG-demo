import {
  CalculationResult,
  CpfAllocation,
  ResidencyStatus,
} from '../types';
import { STATUTORY_RULES } from '../data/singaporeData';

export interface WageCalculationInput {
  grossSalary: number;
  bonusMonths?: number;
  residency: ResidencyStatus;
  age?: number;
}

/**
 * Calculates official Singapore CPF contributions and account allocations for 2026
 * Sourced from CPF Board statutory schedules with S$8,000 OW ceiling
 */
export function calculateCpf(grossMonthlySalary: number, residency: ResidencyStatus, age: number = 30) {
  if (['ep', 'spass', 'work_permit'].includes(residency)) {
    return {
      employeeCpfMonthly: 0,
      employerCpfMonthly: 0,
      totalCpfMonthly: 0,
      cpfSubjectWage: 0,
      allocation: {
        oaMonthly: 0,
        saMonthly: 0,
        maMonthly: 0,
        oaRate: 0,
        saRate: 0,
        maRate: 0,
      } as CpfAllocation,
    };
  }

  const ceiling = STATUTORY_RULES.cpf.ordinaryWageCeiling2026; // S$8,000 in 2026
  const subjectWage = Math.min(grossMonthlySalary, ceiling);

  let employeeRate = 0.20;
  let employerRate = 0.17;
  let oaRate = 0.23;
  let saRate = 0.06;
  let maRate = 0.08;

  if (residency === 'pr_year1') {
    employeeRate = STATUTORY_RULES.cpf.prGraduatedRates.year1.employee;
    employerRate = STATUTORY_RULES.cpf.prGraduatedRates.year1.employer;
    oaRate = 0.05;
    saRate = 0.02;
    maRate = 0.02;
  } else if (residency === 'pr_year2') {
    employeeRate = STATUTORY_RULES.cpf.prGraduatedRates.year2.employee;
    employerRate = STATUTORY_RULES.cpf.prGraduatedRates.year2.employer;
    oaRate = 0.15;
    saRate = 0.04;
    maRate = 0.05;
  } else {
    // Citizen or PR Full - determine by age tier
    if (age <= 35) {
      employeeRate = 0.20;
      employerRate = 0.17;
      oaRate = 0.23;
      saRate = 0.06;
      maRate = 0.08;
    } else if (age <= 45) {
      employeeRate = 0.20;
      employerRate = 0.17;
      oaRate = 0.21;
      saRate = 0.07;
      maRate = 0.09;
    } else if (age <= 50) {
      employeeRate = 0.20;
      employerRate = 0.17;
      oaRate = 0.19;
      saRate = 0.08;
      maRate = 0.10;
    } else if (age <= 55) {
      employeeRate = 0.20;
      employerRate = 0.17;
      oaRate = 0.15;
      saRate = 0.115;
      maRate = 0.105;
    } else if (age <= 60) {
      employeeRate = 0.17;
      employerRate = 0.155;
      oaRate = 0.12;
      saRate = 0.10;
      maRate = 0.105;
    } else if (age <= 65) {
      employeeRate = 0.115;
      employerRate = 0.12;
      oaRate = 0.035;
      saRate = 0.095;
      maRate = 0.105;
    } else if (age <= 70) {
      employeeRate = 0.075;
      employerRate = 0.09;
      oaRate = 0.01;
      saRate = 0.05;
      maRate = 0.105;
    } else {
      employeeRate = 0.05;
      employerRate = 0.075;
      oaRate = 0.01;
      saRate = 0.01;
      maRate = 0.105;
    }
  }

  // Handle lower wage tapering (< S$750) if applicable
  let employeeCpf = subjectWage * employeeRate;
  if (grossMonthlySalary < 750 && grossMonthlySalary > 500) {
    employeeCpf = 0.6 * (grossMonthlySalary - 500);
  } else if (grossMonthlySalary <= 500) {
    employeeCpf = 0;
  }

  const employerCpf = subjectWage * employerRate;
  const totalCpf = employeeCpf + employerCpf;

  // Account allocations
  const oaMonthly = Math.round(subjectWage * oaRate * 100) / 100;
  const saMonthly = Math.round(subjectWage * saRate * 100) / 100;
  const maMonthly = Math.round(subjectWage * maRate * 100) / 100;

  return {
    employeeCpfMonthly: Math.round(employeeCpf * 100) / 100,
    employerCpfMonthly: Math.round(employerCpf * 100) / 100,
    totalCpfMonthly: Math.round(totalCpf * 100) / 100,
    cpfSubjectWage: subjectWage,
    allocation: {
      oaMonthly,
      saMonthly,
      maMonthly,
      oaRate,
      saRate,
      maRate,
    } as CpfAllocation,
  };
}

/**
 * Calculates estimated IRAS Personal Income Tax (YA2025/2026)
 */
export function calculateIrasTax(
  annualGross: number,
  annualEmployeeCpf: number,
  residency: ResidencyStatus
) {
  const isResidentTaxpayer = ['citizen', 'pr_year1', 'pr_year2', 'pr_full', 'ep', 'spass'].includes(residency);

  if (!isResidentTaxpayer) {
    const nonResidentTax = Math.max(annualGross * 0.15, 0);
    return {
      chargeableIncome: annualGross,
      annualEstimatedTax: Math.round(nonResidentTax),
      monthlyEstimatedTax: Math.round(nonResidentTax / 12),
      effectiveTaxRate: annualGross > 0 ? Math.round((nonResidentTax / annualGross) * 1000) / 10 : 0,
    };
  }

  // Calculate chargeable income with standard Earned Income Relief (S$1,000) and CPF relief
  const earnedIncomeRelief = 1000;
  const totalReliefs = annualEmployeeCpf + earnedIncomeRelief;
  const chargeableIncome = Math.max(0, annualGross - totalReliefs);

  let tax = 0;
  const brackets = STATUTORY_RULES.irasTaxBrackets;

  for (const b of brackets) {
    if (chargeableIncome > b.min) {
      const taxableAmountInBracket = Math.min(chargeableIncome, b.max) - b.min;
      tax += taxableAmountInBracket * b.rate;
    }
  }

  return {
    chargeableIncome,
    annualEstimatedTax: Math.round(tax),
    monthlyEstimatedTax: Math.round(tax / 12),
    effectiveTaxRate: annualGross > 0 ? Math.round((tax / annualGross) * 1000) / 10 : 0,
  };
}

/**
 * Full Singapore Wage & Compensation Benchmarking Engine
 * Designed for job seekers, employees, and employers
 */
export function calculateFullProfile(input: WageCalculationInput): CalculationResult {
  const { grossSalary, bonusMonths = 1, residency, age = 30 } = input;

  const annualBonusAmount = grossSalary * bonusMonths;
  const annualGross = grossSalary * 12 + annualBonusAmount;
  const cpf = calculateCpf(grossSalary, residency, age);
  
  // Ordinary Wage vs Additional Wage (Bonus) CPF
  // Note: Additional Wage ceiling is S$102,000 - Total OW subject to CPF
  const annualEmployeeCpf = cpf.employeeCpfMonthly * 12 + (['ep', 'spass', 'work_permit'].includes(residency) ? 0 : Math.min(annualBonusAmount, Math.max(0, 102000 - cpf.cpfSubjectWage * 12)) * (cpf.employeeCpfMonthly / (cpf.cpfSubjectWage || 1)));
  const annualEmployerCpf = cpf.employerCpfMonthly * 12 + (['ep', 'spass', 'work_permit'].includes(residency) ? 0 : Math.min(annualBonusAmount, Math.max(0, 102000 - cpf.cpfSubjectWage * 12)) * (cpf.employerCpfMonthly / (cpf.cpfSubjectWage || 1)));
  const annualTotalCpf = annualEmployeeCpf + annualEmployerCpf;

  const tax = calculateIrasTax(annualGross, annualEmployeeCpf, residency);
  
  const netMonthlyCashTakeHome = Math.max(0, grossSalary - cpf.employeeCpfMonthly - tax.monthlyEstimatedTax);
  const netAnnualCashTakeHome = Math.max(0, annualGross - annualEmployeeCpf - tax.annualEstimatedTax);

  // Total Employee Remuneration Value (Net Cash Take-Home + Full CPF credited to accounts)
  const totalAnnualEmployeeValue = netAnnualCashTakeHome + annualTotalCpf;

  // Employer Cost Metrics (Skills Development Levy SDL + Levies)
  const sdl = Math.min(
    Math.max(grossSalary * STATUTORY_RULES.cpf.sdlRate, STATUTORY_RULES.cpf.sdlMin),
    STATUTORY_RULES.cpf.sdlMax
  );

  let fwl = 0;
  if (residency === 'spass') {
    fwl = STATUTORY_RULES.immigrationPasses.sPass.levyTier1;
  } else if (residency === 'work_permit') {
    fwl = 450;
  }

  const totalMonthlyCostToEmployer = Math.round((grossSalary + cpf.employerCpfMonthly + sdl + fwl) * 100) / 100;
  const totalAnnualCostToEmployer = Math.round((totalMonthlyCostToEmployer * 12 + annualBonusAmount + (['ep', 'spass', 'work_permit'].includes(residency) ? 0 : Math.min(annualBonusAmount, Math.max(0, 102000 - cpf.cpfSubjectWage * 12)) * (cpf.employerCpfMonthly / (cpf.cpfSubjectWage || 1)))) * 100) / 100;

  return {
    grossSalary,
    annualGross,
    bonusMonths,
    annualBonusAmount,
    employeeCpfMonthly: cpf.employeeCpfMonthly,
    employerCpfMonthly: cpf.employerCpfMonthly,
    totalCpfMonthly: cpf.totalCpfMonthly,
    annualEmployeeCpf: Math.round(annualEmployeeCpf),
    annualEmployerCpf: Math.round(annualEmployerCpf),
    annualTotalCpf: Math.round(annualTotalCpf),
    cpfSubjectWage: cpf.cpfSubjectWage,
    cpfAllocation: cpf.allocation,
    chargeableIncome: tax.chargeableIncome,
    annualEstimatedTax: tax.annualEstimatedTax,
    monthlyEstimatedTax: tax.monthlyEstimatedTax,
    effectiveTaxRate: tax.effectiveTaxRate,
    netMonthlyCashTakeHome: Math.round(netMonthlyCashTakeHome * 100) / 100,
    netAnnualCashTakeHome: Math.round(netAnnualCashTakeHome * 100) / 100,
    totalAnnualEmployeeValue: Math.round(totalAnnualEmployeeValue * 100) / 100,
    employerSdl: Math.round(sdl * 100) / 100,
    employerFwl: fwl,
    totalMonthlyCostToEmployer,
    totalAnnualCostToEmployer,
  };
}
