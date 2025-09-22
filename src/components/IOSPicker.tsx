// src/components/IOSPicker.tsx

export interface IOSPickerProps {
  selectedValue: string;
  onValueChange: (value: string) => void;
  items: { label: string; value: string }[];
  style?: React.CSSProperties;
  containerStyle?: React.CSSProperties;
  placeholder?: string;
}

import React from 'react';

const IOSPicker: React.FC<IOSPickerProps> = ({
  selectedValue,
  onValueChange,
  items,
  style,
  containerStyle,
  placeholder = "Select an option"
}) => {
  return (
    <div style={containerStyle}>
      <select
        value={selectedValue}
        onChange={e => onValueChange(e.target.value)}
        style={style}
        aria-label={placeholder}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {items.map((item: { label: string; value: string }) => (
          <option key={item.value} value={item.value}>{item.label}</option>
        ))}
      </select>
    </div>
  );
};

export default IOSPicker;
