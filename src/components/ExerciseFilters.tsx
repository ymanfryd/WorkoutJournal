import type { MuscleGroup } from '@/api/exercises';
import { colors, radius, spacing } from '@/theme';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export const EXERCISE_MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'legs',
  'core',
];

type Props = {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  selectedGroup: MuscleGroup | null;
  onSelectedGroupChange: (group: MuscleGroup | null) => void;
};

export default function ExerciseFilters({
  searchQuery,
  onSearchQueryChange,
  selectedGroup,
  onSelectedGroupChange,
}: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.filters}>
      <View style={styles.searchBox}>
        <TextInput
          value={searchQuery}
          onChangeText={onSearchQueryChange}
          placeholder={t('exercises.searchPlaceholder')}
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {searchQuery.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('exercises.clearSearch')}
            hitSlop={8}
            onPress={() => onSearchQueryChange('')}
          >
            <Text style={styles.clearSearch}>×</Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.groupTabs}
      >
        <GroupTab
          label={t('exercises.allGroups')}
          selected={selectedGroup === null}
          onPress={() => onSelectedGroupChange(null)}
        />
        {EXERCISE_MUSCLE_GROUPS.map(group => (
          <GroupTab
            key={group}
            label={t(`muscleGroups.${group}`)}
            selected={selectedGroup === group}
            onPress={() => onSelectedGroupChange(group)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function GroupTab({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.groupTab, selected && styles.groupTabSelected]}
    >
      <Text
        style={[styles.groupTabText, selected && styles.groupTabTextSelected]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filters: { gap: spacing.md, paddingBottom: spacing.sm },
  searchBox: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    paddingVertical: spacing.sm,
  },
  clearSearch: { color: colors.textMuted, fontSize: 24, lineHeight: 28 },
  groupTabs: { gap: spacing.sm },
  groupTab: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  groupTabSelected: { backgroundColor: colors.primary },
  groupTabText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  groupTabTextSelected: { color: colors.background },
});
