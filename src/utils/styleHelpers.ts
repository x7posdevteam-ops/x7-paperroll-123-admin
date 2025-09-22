// src/utils/styleHelpers.ts

import { TextStyle } from 'react-native';
import { FontFamily } from '../constants/fonts';

/**
 * Apply the Poppins font to any existing text style
 */
export const withPoppins = (style: TextStyle, weight: keyof typeof FontFamily = 'regular'): TextStyle => ({
  ...style,
  fontFamily: FontFamily[weight],
});

/**
 * Apply Poppins to multiple styles in a StyleSheet
 */
export const applyPoppinsToStyles = <T extends { [key: string]: TextStyle }>(styles: T): T => {
  const newStyles: any = {};
  
  for (const [key, style] of Object.entries(styles)) {
    // If the style has fontSize, it is probably text
    if (style.fontSize || style.fontWeight) {
      const weight = style.fontWeight === 'bold' || style.fontWeight === '700' ? 'bold' :
                    style.fontWeight === '600' ? 'semiBold' :
                    style.fontWeight === '500' ? 'medium' : 'regular';
      
      newStyles[key] = withPoppins(style, weight);
    } else {
      newStyles[key] = style;
    }
  }
  
  return newStyles as T;
};
