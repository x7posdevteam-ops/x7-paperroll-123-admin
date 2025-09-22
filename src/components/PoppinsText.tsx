import React from 'react';

type PoppinsTextProps = {
  weight?: 'light' | 'regular' | 'medium' | 'semiBold'  | 'bold';
  size?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

const getWeightClass = (weight: string = 'regular') => {
  switch (weight) {
    case 'light': return 'poppins-light';
    case 'medium': return 'poppins-medium';
    case 'semiBold': return 'poppins-semiBold';
    case 'bold': return 'poppins-bold';
    default: return 'poppins-regular';
  }
};

const getSizeClass = (size: string = 'lg') => {
  return `poppins-size-${size}`;
};

const PoppinsText: React.FC<PoppinsTextProps> = ({ weight = 'regular', size = 'lg', className = '', style, children }) => {
  const weightClass = getWeightClass(weight);
  const sizeClass = getSizeClass(size);
  return (
    <span className={` ${className} ${weightClass} ${sizeClass}`} style={style}>
      {children}
    </span>
  );
};

export default PoppinsText;