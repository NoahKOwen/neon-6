interface ROIResult {
  principal: number;
  dailyEarning: number;
  earningsAtMaturity: number;
  totalReturn: number;
  fee: number;
  netReceived: number;
  roiAfterFee: number;
  roiPercent: number;
}

export function calculateROI({
  amount,
  dailyEarningPer10k,
  durationDays,
  feePercent = 1.25,
}: {
  amount: number;
  dailyEarningPer10k: number;
  durationDays: number;
  feePercent?: number;
}): ROIResult {
  const dailyEarning = (amount / 10000) * dailyEarningPer10k;
  const earningsAtMaturity = dailyEarning * durationDays;
  const totalReturn = amount + earningsAtMaturity;
  const fee = (totalReturn * feePercent) / 100;
  const netReceived = totalReturn - fee;
  const roiAfterFee = netReceived - amount;
  const roiPercent = (roiAfterFee / amount) * 100;

  return {
    principal: amount,
    dailyEarning,
    earningsAtMaturity,
    totalReturn,
    fee,
    netReceived,
    roiAfterFee,
    roiPercent: Number(roiPercent.toFixed(6)),
  };
}
