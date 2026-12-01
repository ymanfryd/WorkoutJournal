import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AnimatedFlashList } from '@shopify/flash-list';
import { colors, spacing } from '@/theme';
import { useExercises } from '@/hooks/useExercises';
import type { Exercise, MuscleGroup } from '@/api/exercises';
import { useNavigation } from '@react-navigation/native';
import ExerciseRow from './ExerciseRow';
import ScreenLayout from '@/ui/ScreenLayout';
import IconButton from '@/ui/IconButton';
import { useTranslation } from 'react-i18next';
import { useWorkouts } from '@/hooks/useWorkouts';
import { useRef, useState } from 'react';
import ExerciseFilters, {
  EXERCISE_MUSCLE_GROUPS,
} from '@/components/ExerciseFilters';

const FILTER_HEADER_HEIGHT = 124;
type Grouped = Partial<Record<MuscleGroup, Exercise[]>>;
export type Row =
  | { type: 'header'; title: string; key: string }
  | { type: 'exercise'; exercise: Exercise; key: string };

const Separator = () => <View style={styles.separator} />;

function ExercisesScreen() {
  const { data, isLoading, isError } = useExercises();
  const { data: workouts = [] } = useWorkouts();
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();
  const [selectedGroup, setSelectedGroup] = useState<MuscleGroup | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollY = useRef(new Animated.Value(0)).current;
  const clampedScrollY = useRef(
    Animated.diffClamp(scrollY, 0, FILTER_HEADER_HEIGHT),
  ).current;
  const filterHeaderStyle = {
    transform: [
      {
        translateY: clampedScrollY.interpolate({
          inputRange: [0, FILTER_HEADER_HEIGHT],
          outputRange: [0, -FILTER_HEADER_HEIGHT],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true },
  );

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
  const sortedExercises = [...(data ?? [])].sort((a, b) => {
    const groupA = EXERCISE_MUSCLE_GROUPS.indexOf(a.muscleGroup);
    const groupB = EXERCISE_MUSCLE_GROUPS.indexOf(b.muscleGroup);
    if (groupA !== groupB) return groupA - groupB;
    const nameA = t(`exerciseNames.${a.id}`, { defaultValue: a.name });
    const nameB = t(`exerciseNames.${b.id}`, { defaultValue: b.name });
    return nameA.localeCompare(nameB, i18n.language);
  });
  const filteredExercises = sortedExercises.filter(exercise => {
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

  const grouped = filteredExercises?.reduce<Grouped>((acc, ex) => {
    (acc[ex.muscleGroup] ??= []).push(ex);
    return acc;
  }, {});

  const visibleGroups = selectedGroup
    ? [selectedGroup]
    : EXERCISE_MUSCLE_GROUPS;
  const rows: Row[] = visibleGroups.flatMap(group => {
    const exercises = grouped?.[group];
    if (!exercises?.length) return [];
    return [
      { type: 'header' as const, title: group, key: `header-${group}` },
      ...exercises.map(ex => ({
        type: 'exercise' as const,
        exercise: ex,
        key: `exercise-${ex.id}`,
      })),
    ];
  });
  return (
    <ScreenLayout
      title={t('exercises.title')}
      rightSlot={
        <IconButton onPress={() => navigation.navigate('EditExercise')} />
      }
    >
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : isError || !data ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{t('exercises.loadError')}</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          <AnimatedFlashList
            data={rows}
            keyExtractor={item => item.key}
            renderItem={({ item }) => (
              <ExerciseRow row={item} workouts={workouts} />
            )}
            ItemSeparatorComponent={Separator}
            contentContainerStyle={{
              padding: spacing.md,
              paddingTop: spacing.md + FILTER_HEADER_HEIGHT,
            }}
            onScroll={onScroll}
            scrollEventThrottle={16}
            ListEmptyComponent={
              <Text style={styles.emptyText}>{t('exercises.noResults')}</Text>
            }
          />
          <Animated.View
            pointerEvents="box-none"
            style={[styles.stickyFilters, filterHeaderStyle]}
          >
            <ExerciseFilters
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              selectedGroup={selectedGroup}
              onSelectedGroupChange={setSelectedGroup}
            />
          </Animated.View>
        </View>
      )}
    </ScreenLayout>
  );
}

export default ExercisesScreen;

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  errorText: {
    color: colors.danger,
    fontSize: 16,
  },
  separator: { height: spacing.sm },
  listContainer: { flex: 1 },
  stickyFilters: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: FILTER_HEADER_HEIGHT,
    zIndex: 10,
    elevation: 8,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  emptyText: {
    paddingVertical: spacing.xl,
    color: colors.textMuted,
    fontSize: 15,
    textAlign: 'center',
  },
});
