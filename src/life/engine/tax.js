import { LABOR, NHI, TAX } from "./params";
import { round } from "./util";

export const laborPremium = (salary, minWage) =>
  Math.round(Math.min(Math.max(salary, minWage), LABOR.cap) * LABOR.rate * LABOR.workerShare);
export const nhiPremium = (salary, minWage) =>
  Math.round(Math.min(Math.max(salary, minWage), NHI.cap) * NHI.rate * NHI.workerShare);

/** 級距與扣除額每年隨物價調整，取到千元。 */
const indexed = (v, cpi) => (v === Infinity ? v : round(v * cpi, 1000));

export function progressive(net, cpi = 1) {
  let tax = 0;
  let floor = 0;
  let marginal = 0.05;
  for (const [ceil, rate] of TAX.brackets) {
    const top = indexed(ceil, cpi);
    if (net > floor) {
      tax += (Math.min(net, top) - floor) * rate;
      marginal = rate;
    }
    floor = top;
  }
  return { tax, marginal };
}

/**
 * 一年的綜合所得稅。伴侶的所得視為各自計算，子女扣除額都由玩家申報。
 * year：{ salary, side, interest, dividend, rent, pension }；kids：每個孩子的歲數
 */
export function incomeTax(year, { cpi = 1, kids = [], owns = false } = {}) {
  const salary = Math.max(0, year.salary - year.pension);
  const salaryNet = Math.max(0, salary - indexed(TAX.salary, cpi));
  const interest = Math.max(0, year.interest - TAX.savings);
  const gross = salaryNet + year.side + interest + year.dividend;
  const minors = kids.filter((age) => age < 18).length;
  const preschool = kids.filter((age) => age <= 6).length;
  let deductions = indexed(TAX.exemption, cpi) + indexed(TAX.standard, cpi) + minors * indexed(TAX.childExemption, cpi);
  if (preschool) deductions += TAX.preschool[0] + (preschool - 1) * TAX.preschool[1];

  let net = Math.max(0, gross - deductions);
  // 租金扣除有排富：適用稅率達 20% 以上就不能用
  if (!owns && year.rent > 0 && progressive(net, cpi).marginal < 0.2) {
    net = Math.max(0, net - Math.min(year.rent, TAX.rent));
  }
  const { tax, marginal } = progressive(net, cpi);
  const credit = Math.min(year.dividend * TAX.dividendCredit, TAX.dividendCreditCap);
  return { net, marginal, tax: Math.round(tax - credit) };
}
