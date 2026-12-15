"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { login } from "@/features/auth/auth.api";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,

    onSuccess: (data) => {
      // Remove data from any previous session.
      queryClient.clear();

      queryClient.setQueryData(["auth", "session"], {
        user: data.user,
      });
    },

    retry: false,
  });
}
