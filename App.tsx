import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  getTaskMoodAccessibilityLabel,
  getTaskMoodEmoji,
} from './taskMoodEmoji';

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [draft, setDraft] = useState('');

  const addTask = () => {
    const title = draft.trim();
    if (!title) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        title,
        completed: false,
      },
    ]);
    setDraft('');
  };

  const markComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: true } : task,
      ),
    );
  };

  const taskMood = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    return { completed, total };
  }, [tasks]);

  const moodEmoji =
    taskMood.total > 0 ? getTaskMoodEmoji(taskMood) : null;
  const moodLabel = getTaskMoodAccessibilityLabel(taskMood);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.title}>To-do</Text>
        <Text style={styles.subtitle}>Tasks stay in memory until you close the app.</Text>
      </View>

      {taskMood.total > 0 && (
        <View
          style={styles.moodCard}
          accessible
          accessibilityLabel={moodLabel}
          accessibilityRole="summary"
        >
          <Text style={styles.moodEmoji} importantForAccessibility="no">
            {moodEmoji}
          </Text>
          <Text style={styles.moodCaption} importantForAccessibility="no">
            {taskMood.completed} of {taskMood.total} done
          </Text>
        </View>
      )}

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          placeholder="What needs doing?"
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={addTask}
          returnKeyType="done"
        />
        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
          onPress={addTask}
        >
          <Text style={styles.addButtonLabel}>Add</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
      >
        {tasks.length === 0 ? (
          <Text style={styles.empty}>No tasks yet. Add one above.</Text>
        ) : (
          tasks.map((task) => (
            <View key={task.id} style={styles.taskRow}>
              <Text
                style={[styles.taskTitle, task.completed && styles.taskTitleDone]}
                numberOfLines={4}
              >
                {task.title}
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.doneButton,
                  task.completed && styles.doneButtonDisabled,
                  pressed && !task.completed && styles.doneButtonPressed,
                ]}
                onPress={() => markComplete(task.id)}
                disabled={task.completed}
              >
                <Text
                  style={[
                    styles.doneButtonLabel,
                    task.completed && styles.doneButtonLabelDisabled,
                  ]}
                >
                  {task.completed ? 'Done' : 'Mark done'}
                </Text>
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f6f7fb',
    paddingTop: Platform.OS === 'android' ? 40 : 56,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: '#6b7280',
  },
  moodCard: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  moodEmoji: {
    fontSize: 72,
    lineHeight: 80,
  },
  moodCaption: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    fontSize: 16,
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },
  addButtonPressed: {
    opacity: 0.85,
  },
  addButtonLabel: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  list: {
    paddingBottom: 24,
    gap: 10,
  },
  empty: {
    textAlign: 'center',
    color: '#9ca3af',
    marginTop: 32,
    fontSize: 15,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  taskTitle: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  taskTitleDone: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  doneButton: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#6ee7b7',
  },
  doneButtonPressed: {
    opacity: 0.9,
  },
  doneButtonDisabled: {
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
  },
  doneButtonLabel: {
    color: '#047857',
    fontWeight: '600',
    fontSize: 14,
  },
  doneButtonLabelDisabled: {
    color: '#9ca3af',
  },
});
