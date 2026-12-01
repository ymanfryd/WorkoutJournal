import { colors, radius, spacing } from '@/theme';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  onMoveUp: () => void;
  onMoveDown: () => void;
  disableMoveUp: boolean;
  disableMoveDown: boolean;
};

export default function ExerciseOrderControls({
  onMoveUp,
  onMoveDown,
  disableMoveUp,
  disableMoveDown,
}: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.controls}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('workout.moveExerciseUp')}
        accessibilityState={{ disabled: disableMoveUp }}
        disabled={disableMoveUp}
        hitSlop={4}
        onPress={onMoveUp}
        style={[styles.button, disableMoveUp && styles.buttonDisabled]}
      >
        <Text style={[styles.arrow, disableMoveUp && styles.arrowDisabled]}>
          ↑
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('workout.moveExerciseDown')}
        accessibilityState={{ disabled: disableMoveDown }}
        disabled={disableMoveDown}
        hitSlop={4}
        onPress={onMoveDown}
        style={[styles.button, disableMoveDown && styles.buttonDisabled]}
      >
        <Text style={[styles.arrow, disableMoveDown && styles.arrowDisabled]}>
          ↓
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  controls: { flexDirection: 'row', gap: spacing.xs },
  button: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
  },
  buttonDisabled: { opacity: 0.35 },
  arrow: { color: colors.primary, fontSize: 20, lineHeight: 22 },
  arrowDisabled: { color: colors.textMuted },
});
