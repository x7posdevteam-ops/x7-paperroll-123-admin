# Poppins Font Configuration

## For full development (iOS/Android):

### 1. Download Poppins fonts:
- Ve a: https://fonts.google.com/specimen/Poppins
- Download the weights: Regular (400), Medium (500), SemiBold (600), Bold (700)
- Place the .ttf files in: `assets/fonts/poppins/`

### 2. Necessary files:
```
assets/fonts/poppins/
├── Poppins-Regular.ttf
├── Poppins-Medium.ttf
├── Poppins-SemiBold.ttf
└── Poppins-Bold.ttf
```

### 3. Configure expo.json:
```json
{
  "expo": {
    "fonts": [
      "./assets/fonts/poppins/Poppins-Regular.ttf",
      "./assets/fonts/poppins/Poppins-Medium.ttf", 
      "./assets/fonts/poppins/Poppins-SemiBold.ttf",
      "./assets/fonts/poppins/Poppins-Bold.ttf"
    ]
  }
}
```

### 4. For React Native CLI (without Expo):
- Configure react-native.config.js with source paths
- Execute `npx react-native link`

## Current use (Web):
Poppins fonts are already configured for web via Google Fonts in global.css.

## Available components:
- `PoppinsText`: Custom component that uses Poppins automatically
- `FontFamily`: Constants for direct access to sources
- `createFontStyle()`: Helper to create styles with Poppins

## Gradual migration:
You can use the `PoppinsText` component instead of `Text` to ensure that you use Poppins on all platforms..
