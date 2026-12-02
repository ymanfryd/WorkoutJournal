import { useAddExerciseToWorkout } from '@/hooks/useAddExerciseToWorkout';
import { useReplaceExerciseInWorkout } from '@/hooks/useReplaceExerciseInWorkout';
import { useExercises } from '@/hooks/useExercises';
import { colors, radius, spacing } from '@/theme';
import { FlashList } from '@shopify/flash-list';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useWorkouts } from '@/hooks/useWorkouts';
import { getWorkingWeight } from '@/utils/workingWeight';
import type { MuscleGroup } from '@/api/exercises';
import ExerciseFilters, {
  EXERCISE_MUSCLE_GROUPS,
} from '@/components/ExerciseFilters';

const PickExercise = () => {
  const route = useRoute();
  const replaceExerciseId = (
    route.params as { replaceExerciseId?: string } | undefined
  )?.replaceExerciseId;
  const { data, isLoading } = useExercises();
  const { data: workouts = [] } = useWorkouts();
  const { mutate: addExercise } = useAddExerciseToWorkout();
  const { mutate: replaceExercise } = useReplaceExerciseInWorkout();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<MuscleGroup | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
  const sortedData = [...(data ?? [])].sort((a, b) => {
    const groupA = EXERCISE_MUSCLE_GROUPS.indexOf(a.muscleGroup);
    const groupB = EXERCISE_MUSCLE_GROUPS.indexOf(b.muscleGroup);
    if (groupA !== groupB) return groupA - groupB;
    const nameA = t(`exerciseNames.${a.id}`, { defaultValue: a.name });
    const nameB = t(`exerciseNames.${b.id}`, { defaultValue: b.name });
    return nameA.localeCompare(nameB, i18n.language);
  });
  const filteredData = sortedData.filter(exercise => {
    if (selectedGroup && exercise.muscleGroup !== selectedGroup) return false;
    if (!normalizedQuery) return true;

    const searchableText = [
      t(`exerciseNames.${exercise.id}`, { defaultValue: exercise.name }),
      exercise.name,
      t(`muscleGroups.${exercise.muscleGroup}`),
      t(`categories.${exercise.category}`),
    ]
      .join(' ')
      .toLocaleLowerCase();
    return searchableText.includes(normalizedQuery);
  });
  const onPickExercise = (id: string) => {
    setPendingId(id);
    const exercise = data?.find(item => item.id === id);
    if (replaceExerciseId) {
      replaceExercise(
        {
          workoutExerciseId: replaceExerciseId,
          exerciseId: id,
        },
        {
          onSettled: () => {
            setPendingId(null);
            navigation.goBack();
          },
        },
      );
    } else {
      addExercise(
        {
          exerciseId: id,
          workingWeight: exercise
            ? getWorkingWeight(exercise, workouts)
            : undefined,
        },
        {
          onSettled: () => {
            setPendingId(null);
            navigation.goBack();
          },
        },
      );
    }
  };

  if (isLoading) return <ActivityIndicator />;
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <Pressable
        style={styles.closeContainer}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.closeText}>{t('common.close')}</Text>
      </Pressable>
      <View style={styles.header}>
        <Text style={styles.title}>{t('pickExercise.title')}</Text>
      </View>
      <FlashList
        data={filteredData}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.filterHeader}>
            <ExerciseFilters
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              selectedGroup={selectedGroup}
              onSelectedGroupChange={setSelectedGroup}
            />
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>{t('exercises.noResults')}</Text>
        }
        renderItem={({ item }) => {
          const isThisPending = pendingId === item.id;
          return (
            <Pressable
              style={[styles.pickRow, isThisPending && styles.pickRowPending]}
              disabled={pendingId !== null}
              onPress={() => onPickExercise(item.id)}
            >
              <View style={styles.rowContent}>
                <Text style={styles.pickRowName}>
                  {t(`exerciseNames.${item.id}`, { defaultValue: item.name })}
                </Text>
                <Text style={styles.pickRowMeta}>
                  {t(`muscleGroups.${item.muscleGroup}`)}
                </Text>
              </View>
              {isThisPending && <ActivityIndicator color={colors.primary} />}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
};

export default PickExercise;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  closeContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  closeText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: { paddingVertical: spacing.md },
  filterHeader: { marginHorizontal: spacing.md },
  emptyText: {
    paddingVertical: spacing.xl,
    color: colors.textMuted,
    fontSize: 15,
    textAlign: 'center',
  },
  rowContent: {
    flex: 1,
    gap: spacing.xs,
  },
  pickRow: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickRowPending: {
    opacity: 0.5,
  },
  pickRowName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  pickRowMeta: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
