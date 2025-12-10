/**
 * Font Constants for HomeAndOwn App
 * 
 * Font Strategy:
 * - Poppins: Used for headings and titles (highlighted UI)
 * - Inter: Used for body text, buttons, and numbers (whole app)
 * 
 * Industry Standard for Real Estate Apps
 */

export const FONTS = {
  // Poppins - For Headings & Titles
  HEADING: 'Poppins-Bold',           // Headings
  TITLE: 'Poppins-Bold',             // Titles
  
  // Inter - For Body, Buttons, Numbers
  BUTTON: 'Inter-SemiBold',          // Buttons
  BODY: 'Inter-Regular',              // Paragraph / Body text
  NUMBER: 'Inter-Medium',            // Numbers / Price
  LABEL: 'Inter-Medium',             // Labels
  
  // Legacy support (for gradual migration)
  BOLD: 'Poppins-Bold',
  SEMI_BOLD: 'Inter-SemiBold',
  MEDIUM: 'Inter-Medium',
  REGULAR: 'Inter-Regular',
} as const;

export const FONT_SIZES = {
  HEADLINE_LARGE: 28,
  HEADLINE_MEDIUM: 24,
  HEADLINE_SMALL: 20,
  TITLE_LARGE: 22,
  TITLE_MEDIUM: 18,
  TITLE_SMALL: 16,
  BODY_LARGE: 16,
  BODY_MEDIUM: 15,
  BODY_SMALL: 14,
  LABEL_LARGE: 14,
  LABEL_MEDIUM: 12,
  LABEL_SMALL: 11,
} as const;

