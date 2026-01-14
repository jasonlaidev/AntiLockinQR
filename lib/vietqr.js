// VietQR utility functions
// Using VietQR Quick Link format (no API key required)

/**
 * Generate VietQR image URL
 * Format: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-<TEMPLATE>.png?amount=<AMOUNT>&addInfo=<DESCRIPTION>&accountName=<ACCOUNT_NAME>
 * 
 * @param {Object} params
 * @param {string} params.bankId - Bank ID (e.g., 'vietinbank', 'vietcombank', 'techcombank')
 * @param {string} params.accountNo - Bank account number
 * @param {number} params.amount - Amount in VND
 * @param {string} params.addInfo - Payment description (max 25 chars, no diacritics)
 * @param {string} params.accountName - Account holder name (no diacritics, uppercase)
 * @param {string} params.template - Template style (default: 'compact2')
 * @returns {string} VietQR image URL
 */
export function generateVietQRUrl({
  bankId,
  accountNo,
  amount,
  addInfo,
  accountName,
  template = 'compact2'
}) {
  // Remove diacritics and convert to uppercase for accountName
  const normalizeAccountName = accountName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')

  // Remove diacritics for addInfo (payment description)
  const normalizeAddInfo = addInfo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .substring(0, 25) // Max 25 characters

  // Build VietQR URL
  const params = new URLSearchParams({
    amount: amount.toString(),
    addInfo: normalizeAddInfo,
    accountName: normalizeAccountName,
  })

  return `https://img.vietqr.io/image/${bankId}-${accountNo}-${template}.png?${params.toString()}`
}

/**
 * Get plan amount in VND
 */
export function getPlanAmount(plan) {
  switch (plan) {
    case 'BASIC':
      return 99000
    case 'PRO':
      return 199000
    default:
      return 0
  }
}

