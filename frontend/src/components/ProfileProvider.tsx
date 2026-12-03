import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ProfileContext,
  defaultProfile,
  type ProfileContextValue,
} from "../lib/profile";
import { fetchMe } from "../services/authService";

/**
 * Holds the user's profile in memory for the whole app. Nothing is saved:
 * a page refresh starts from `defaultProfile` again.
 * TODO: load the profile from / save it to the API once it exists.
 */
export default function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(defaultProfile);

  //my code zatais !!
  useEffect(() => {
    fetchMe()
      .then((me) => {
        setProfile((current) => ({
          ...current,
          firstName: me.full_name,
          email: me.email,
          accountLast4: me.bank_account_id.slice(-4),
        }));
      })
      .catch(() => {});
  }, []);
  ///end here

  // Stable value so consumers only re-render when the profile changes.
  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      updateProfile: (patch) =>
        setProfile((current) => ({ ...current, ...patch })),
      clearProfile: () => setProfile(defaultProfile),
    }),
    [profile],
  );

  return <ProfileContext value={value}>{children}</ProfileContext>;
}
