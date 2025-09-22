# 🎨 Poppins Font System - User Guide

## ✅ Current State
- ✅ **Web**: Poppins is available via Google Fonts
- ✅ **PoppinsText Component**: Ready to use
- ✅ **Helper withPoppins**: To apply to existing styles
- ✅ **AppLogo**: Already updated with Poppins

## 🚀 Ways to Use Poppins

### 1. PoppinsText Component (Recommended)
```tsx
import PoppinsText from '../../components/PoppinsText';

// Basic use
<PoppinsText>Plain text</PoppinsText>

// With properties
<PoppinsText weight="bold" size={20} color="#d51f2c">
  Main Title
</PoppinsText>

// Available weights: 'regular' | 'medium' | 'semiBold' | 'bold'
```

### 2. Helper withPoppins for existing styles
```tsx
import { withPoppins } from '../../utils/styleHelpers';

const styles = StyleSheet.create({
  title: withPoppins({ 
    fontSize: 24, 
    color: '#d51f2c' 
  }, 'bold'),
  subtitle: withPoppins({ 
    fontSize: 16 
  }, 'medium'),
});
```

### 3. FontFamily Constants (shortcut)
```tsx
import { FontFamily } from '../../constants/fonts';

const styles = StyleSheet.create({
  customText: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
  }
});
```

## 🎯 Gradual Migration
1. **High Priority**: Titles, logos, headers → Use `PoppinsText`
2. **Medium Priority**: Buttons, labels → Use `withPoppins`
3. **Low Priority**: Content Texts → Migrate progressively

## 📝 Applied Examples
- ✅ AppLogo: Use PoppinsText con weight="bold"
- ✅ **COMPLETE**: System implemented 100% on all main screens
- ✅ **Invoices**: InvoicesList, InvoiceDetail, InvoiceEdit (100%)
- ✅ **Orders**: OrdersList, OrderDetail, OrderEdit, OrdersScreen (100%)
- ✅ **Carts**: CartsList, CartDetail, CartEdit, CartScreen (100%)
- ✅ Updated styles: widgetValue, widgetLabel, etc.
- ✅ Text import removed from all converted files

## 🔧 Para iOS/Android
See `docs/FONTS_SETUP.md` to configure native .ttf files
