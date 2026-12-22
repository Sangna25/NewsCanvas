import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "../routes/SessionBoundary";
import { getReadingStats } from "./reading.api";
import {
  type Profile,
  getProfile,
  updateTheme,
  updateUsername,
} from "./user.api";

const profileKey = ["profile"] as const;
export const readingStatsKey = ["reading-stats"] as const;

export function useProfile() {
  return useQuery({
    queryKey: profileKey,
    queryFn: ({ signal }) => getProfile(signal),
    select: (data) => data.profile,
  });
}

export function useReadingStats() {
  return useQuery({
    queryKey: readingStatsKey,
    queryFn: ({ signal }) => getReadingStats(signal),
  });
}

//This helper synchronizes the existing profile cache after a successful database update, without another GET request.
function useSaveProfile() {
  const client = useQueryClient();
  return async (changes: Partial<Pick<Profile, "username" | "theme">>) => {
    await client.cancelQueries({ queryKey: profileKey });
    client.setQueryData<{ profile: Profile }>(
      profileKey,
      (data) => data && { profile: { ...data.profile, ...changes } },
    );
  };
}

export function useUpdateUsername() {
  const save = useSaveProfile();
  const { refetch } = useSession();
  return useMutation({
    mutationFn: updateUsername,
    onSuccess: async (_, username) => {
      // concurrent op.
      await Promise.all([save({ username }), refetch()]);
    },
  });
}

export function useUpdateTheme() {
  const save = useSaveProfile();
  return useMutation({
    mutationFn: updateTheme,
    // _ response from api that we dont need so _ , value passed to mutation : theme
    onSuccess: (_, theme) => save({ theme }),
  });
}
