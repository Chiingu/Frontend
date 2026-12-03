import { createContext, useContext } from "react";

export interface Rules {
  rentAmount: number ;
  taxPercentage: number;
  savingsPercentage: number;
  savingsLimit: number;
  spendPercentage: number;

}

export interface Profile {
  email: string;
  firstName: string;
  lastName: string;
  /** Only the last 4 digits of the linked account (RIB) are kept. */
  accountLast4: string;
  rules: Rules;
}

export const defaultProfile: Profile = {
  email: "",
  firstName: "",
  lastName: "",
  accountLast4: "",
  rules: {
    rentAmount: 3500,
    taxPercentage: 15,
    savingsPercentage: 15,
    savingsLimit: 10000,
    spendPercentage: 100,
  },
};

export interface ProfileContextValue {
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => void;
  clearProfile: () => void;
}

export const ProfileContext = createContext<ProfileContextValue | null>(null);

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used inside <ProfileProvider>");
  return context;
}
