import { moveExerciseInActiveWorkout } from '@/api/workouts';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useMoveExerciseInWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: moveExerciseInActiveWorkout,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['workouts'] });
      await queryClient.invalidateQueries({ queryKey: ['activeWorkout'] });
    },
  });
}
