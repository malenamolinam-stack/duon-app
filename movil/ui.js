// DU·ON look from the V17 prototype, same colors as src/app.css.
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const color = {
  green: '#426f51', ink: '#263b2d', mute: '#5f7465', cream: '#f8f7f1',
  bg: '#edf3ed', line: '#bfcfbe', orange: '#e78949', error: '#b3261e',
};

export function Button({ label, onPress, disabled, secondary }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.button, secondary && s.secondary, disabled && { opacity: 0.5 }]}
    >
      {/* Dark green on orange: white on this orange is too faint (contrast 2.6). */}
      <Text style={[s.buttonText, secondary && { color: color.green }]}>{label}</Text>
    </Pressable>
  );
}

// A button that fills while held and fires `onDone` when full; letting go early empties it. A short tap calls `onTap`.
export function HoldButton({ label, hint, onDone, onTap, disabled, ms = 1500 }) {
  const fill = useRef(new Animated.Value(0)).current;
  const hold = () => Animated.timing(fill, { toValue: 1, duration: ms, useNativeDriver: false })
    .start(({ finished }) => finished && (fill.setValue(0), onDone()));
  const release = () => fill.stopAnimation((v) => v < 1 && Animated.timing(fill, { toValue: 0, duration: 150, useNativeDriver: false }).start());
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled }}
      accessibilityActions={[{ name: 'longpress' }]}
      onAccessibilityAction={(e) => e.nativeEvent.actionName === 'longpress' && onDone()}
      disabled={disabled}
      onPressIn={hold}
      onPressOut={release}
      onPress={onTap}
      style={[s.button, { overflow: 'hidden' }, disabled && { opacity: 0.5 }]}
    >
      <Animated.View
        style={{ position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: color.green, opacity: 0.45,
          width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }}
      />
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, invalid, ...input }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.mute}
        style={[s.input, invalid && s.invalid]}
        {...input}
      />
    </View>
  );
}

// A question answered by tapping one option. `options` is [[id, label], ...].
export function Choices({ label, hint, options, value, onChange, invalid }) {
  return (
    <View style={s.field} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={[s.label, invalid && { color: color.error }]}>{label}</Text>
      {hint ? <Text style={s.muted}>{hint}</Text> : null}
      {options.map(([id, text]) => (
        <Pressable
          key={id}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === id }}
          onPress={() => onChange(id)}
          style={[s.option, value === id && s.chosen, invalid && s.invalid]}
        >
          <Text style={[s.optionText, value === id && { color: '#fff' }]}>{text}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flexGrow: 1, backgroundColor: '#fff', padding: 20, paddingTop: 64, paddingBottom: 48 },
  logo: { color: color.green, fontWeight: '900', fontSize: 28, marginBottom: 16 },
  h1: { color: color.ink, fontSize: 30, fontWeight: '800', marginBottom: 8 },
  muted: { color: color.mute, fontSize: 15, marginBottom: 12 },
  message: { color: color.ink, fontSize: 15, marginTop: 12 },
  field: { marginBottom: 18 },
  label: { color: color.ink, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: color.line, borderRadius: 16, backgroundColor: color.cream,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: color.ink,
  },
  invalid: { borderColor: color.error, borderWidth: 2 },
  option: {
    borderWidth: 1, borderColor: color.line, borderRadius: 16, backgroundColor: color.cream,
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8, minHeight: 44,
  },
  chosen: { backgroundColor: color.green, borderColor: color.green },
  optionText: { color: color.ink, fontSize: 16 },
  button: {
    backgroundColor: color.orange, borderRadius: 999, paddingVertical: 14, alignItems: 'center',
    marginTop: 8, minHeight: 48,
  },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: color.green },
  buttonText: { color: color.ink, fontSize: 17, fontWeight: '800' },
});
