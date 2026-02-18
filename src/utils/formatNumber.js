// Format large numbers with suffixes
export function formatNumber(num) {
  if (num === undefined || num === null || isNaN(num)) return '0';
  
  const absNum = Math.abs(num);
  
  if (absNum < 1000) {
    return Math.floor(num).toString();
  }
  
  const suffixes = [
    { value: 1e33, suffix: 'D' },   // Decillion
    { value: 1e30, suffix: 'N' },   // Nonillion
    { value: 1e27, suffix: 'O' },   // Octillion
    { value: 1e24, suffix: 'Sp' },  // Septillion
    { value: 1e21, suffix: 'Sx' },  // Sextillion
    { value: 1e18, suffix: 'Qi' },  // Quintillion
    { value: 1e15, suffix: 'Q' },   // Quadrillion
    { value: 1e12, suffix: 'T' },   // Trillion
    { value: 1e9, suffix: 'B' },    // Billion
    { value: 1e6, suffix: 'M' },    // Million
    { value: 1e3, suffix: 'K' },    // Thousand
  ];
  
  for (const { value, suffix } of suffixes) {
    if (absNum >= value) {
      const formatted = (num / value).toFixed(2);
      // Remove trailing zeros
      const cleaned = parseFloat(formatted).toString();
      return cleaned + suffix;
    }
  }
  
  return Math.floor(num).toString();
}

// Format with more precision for smaller numbers
export function formatNumberPrecise(num) {
  if (num === undefined || num === null || isNaN(num)) return '0';
  
  if (num < 1000) {
    return num.toFixed(1);
  }
  
  return formatNumber(num);
}
