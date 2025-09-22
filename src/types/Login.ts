import type { NavigateFunction } from 'react-router-dom';

export type LoginScreenProps = {
  navigate: NavigateFunction;
  onLogin: (token: string) => void;
};