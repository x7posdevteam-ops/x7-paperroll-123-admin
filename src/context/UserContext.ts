
import type { User } from './UserContext.types';

export type UserContextType = {
	user: User | null;
	setUser: React.Dispatch<React.SetStateAction<User | null>>;
	logout: () => Promise<void>;
	setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
};

import { createContext } from 'react';
export const UserContext = createContext<UserContextType | undefined>(undefined);
