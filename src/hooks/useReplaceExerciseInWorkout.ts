import {replaceExerciseInActiveWorkout} from '@/api/workouts';
import {useMutation, useQueryClient} from '@tanstack/react-query';

export function useReplaceExerciseInWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: replaceExerciseInActiveWorkout,
    onSuccess: async () => {
      await queryClient.invalidateQueries({queryKey: ['workouts']});
      await queryClient.invalidateQueries({queryKey: ['activeWorkout']});
    },
  });
}
