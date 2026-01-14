// QR code generation utilities
import QRCode from 'qrcode'

// Generate QR code data URL (base64) from URL
export async function generateQRCodeDataURL(url) {
  try {
    const dataURL = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      width: 300,
    })
    return dataURL
  } catch (error) {
    console.error('QR code generation error:', error)
    throw error
  }
}

// Generate QR code URL for campaign
export function generateCampaignQRURL(slug, baseURL = null) {
  // Use baseURL if provided (for production), otherwise use relative path
  if (baseURL) {
    return `${baseURL}/c/${slug}`
  }
  return `/c/${slug}`
}

