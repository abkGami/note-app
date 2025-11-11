import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

type NoteBoard = {
  id: string;
  title: string;
  content: string;
  createdAt: number;
};

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

type TodoGroup = {
  id: string;
  name: string;
  todos: Todo[];
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"notes" | "todos">("notes");
  const [noteBoards, setNoteBoards] = useState<NoteBoard[]>([]);
  const [isNoteModalVisible, setNoteModalVisible] = useState(false);
  const [isNoteDetailVisible, setNoteDetailVisible] = useState(false);
  const [activeNoteBoardId, setActiveNoteBoardId] = useState<string | null>(
    null
  );
  const [draftNoteTitle, setDraftNoteTitle] = useState("");
  const [draftNoteContent, setDraftNoteContent] = useState("");
  const [activeNoteContent, setActiveNoteContent] = useState("");
  const [todoGroups, setTodoGroups] = useState<TodoGroup[]>([]);
  const [isTodoModalVisible, setTodoModalVisible] = useState(false);
  const [isGroupModalVisible, setGroupModalVisible] = useState(false);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [groupNameInput, setGroupNameInput] = useState("");
  const [draftTaskInput, setDraftTaskInput] = useState("");
  const [draftTasks, setDraftTasks] = useState<Todo[]>([]);
  const [activeTaskInput, setActiveTaskInput] = useState("");

  const { width } = useWindowDimensions();
  const isCompact = width < 420;
  const isTablet = width >= 768;
  const contentHorizontalPadding = isTablet ? 48 : isCompact ? 16 : 24;
  const contentVerticalPadding = isTablet ? 36 : 24;
  const sectionGap = isTablet ? 28 : 20;
  const surfaceRadius = isTablet ? 24 : 18;
  const surfacePadding = isTablet ? 24 : 18;
  const surfaceGap = isTablet ? 18 : 12;
  const listGap = isTablet ? 20 : 14;
  const heroTopPadding = isTablet ? 64 : 44;
  const heroBottomPadding = isTablet ? 56 : 36;
  const heroSubtitleMaxWidth = isTablet ? 560 : 320;
  const heroSubtitleWidth = Math.min(
    heroSubtitleMaxWidth,
    width - contentHorizontalPadding * 2
  );

  const noteCountLabel = useMemo(
    () => `${noteBoards.length} note${noteBoards.length === 1 ? "" : "s"}`,
    [noteBoards.length]
  );
  const todoCountLabel = useMemo(
    () => `${todoGroups.length} list${todoGroups.length === 1 ? "" : "s"}`,
    [todoGroups.length]
  );

  const openNewNoteModal = () => {
    setDraftNoteTitle("");
    setDraftNoteContent("");
    setActiveNoteBoardId(null);
    setNoteModalVisible(true);
  };

  const openExistingNoteModal = (boardId: string) => {
    setActiveNoteBoardId(boardId);
    const board = noteBoards.find((item) => item.id === boardId);
    setActiveNoteContent(board ? board.content : "");
    setNoteDetailVisible(true);
  };

  const closeNoteModal = () => {
    setNoteModalVisible(false);
    setDraftNoteTitle("");
    setDraftNoteContent("");
  };

  const closeNoteDetailModal = () => {
    setNoteDetailVisible(false);
    setActiveNoteBoardId(null);
    setActiveNoteContent("");
  };

  const handleCreateNoteBoard = () => {
    const trimmedTitle = draftNoteTitle.trim();
    if (!trimmedTitle) {
      return;
    }
    setNoteBoards((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmedTitle,
        content: draftNoteContent,
        createdAt: Date.now(),
      },
      ...current,
    ]);
    closeNoteModal();
  };

  const handleUpdateNoteBoard = () => {
    if (!activeNoteBoardId) {
      return;
    }
    setNoteBoards((current) =>
      current.map((board) =>
        board.id === activeNoteBoardId
          ? {
              ...board,
              content: activeNoteContent,
            }
          : board
      )
    );
  };

  const handleDeleteNoteBoard = (boardId: string) => {
    setNoteBoards((current) => current.filter((board) => board.id !== boardId));
    if (activeNoteBoardId === boardId) {
      closeNoteDetailModal();
    }
  };

  const openNewGroupModal = () => {
    setGroupNameInput("");
    setDraftTaskInput("");
    setDraftTasks([]);
    setActiveGroupId(null);
    setTodoModalVisible(true);
  };

  const openExistingGroupModal = (groupId: string) => {
    setActiveGroupId(groupId);
    setActiveTaskInput("");
    setGroupModalVisible(true);
  };

  const closeTodoModal = () => {
    setTodoModalVisible(false);
    setGroupNameInput("");
    setDraftTaskInput("");
    setDraftTasks([]);
  };

  const closeGroupModal = () => {
    setGroupModalVisible(false);
    setActiveGroupId(null);
    setActiveTaskInput("");
  };

  const handleCreateGroup = () => {
    const trimmedName = groupNameInput.trim();
    if (!trimmedName) {
      return;
    }
    const initialTodos = draftTasks.map((task) => ({
      ...task,
      completed: task.completed ?? false,
    }));
    setTodoGroups((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: trimmedName,
        todos: initialTodos,
      },
      ...current,
    ]);
    closeTodoModal();
  };

  const handleAddTaskToActiveGroup = () => {
    if (!activeGroupId) {
      return;
    }
    const trimmedTask = activeTaskInput.trim();
    if (!trimmedTask) {
      return;
    }
    setTodoGroups((current) =>
      current.map((group) =>
        group.id === activeGroupId
          ? {
              ...group,
              todos: [
                ...group.todos,
                {
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                  title: trimmedTask,
                  completed: false,
                },
              ],
            }
          : group
      )
    );
    setActiveTaskInput("");
  };

  const handleAddDraftTask = () => {
    const trimmedTask = draftTaskInput.trim();
    if (!trimmedTask) {
      return;
    }
    setDraftTasks((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmedTask,
        completed: false,
      },
    ]);
    setDraftTaskInput("");
  };

  const handleDeleteDraftTask = (taskId: string) => {
    setDraftTasks((current) => current.filter((task) => task.id !== taskId));
  };

  const handleToggleTask = (groupId: string, taskId: string) => {
    setTodoGroups((current) =>
      current.map((group) =>
        group.id === groupId
          ? {
              ...group,
              todos: group.todos.map((todo) =>
                todo.id === taskId
                  ? { ...todo, completed: !todo.completed }
                  : todo
              ),
            }
          : group
      )
    );
  };

  const handleDeleteTask = (groupId: string, taskId: string) => {
    setTodoGroups((current) =>
      current.map((group) =>
        group.id === groupId
          ? {
              ...group,
              todos: group.todos.filter((todo) => todo.id !== taskId),
            }
          : group
      )
    );
  };

  const handleDeleteGroup = (groupId: string) => {
    setTodoGroups((current) => current.filter((group) => group.id !== groupId));
    if (activeGroupId === groupId) {
      closeGroupModal();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#1e1b4b", "#0f172a"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.heroPanel,
          {
            paddingHorizontal: contentHorizontalPadding,
            paddingTop: heroTopPadding,
            paddingBottom: heroBottomPadding,
          },
        ]}
      >
        <Text style={[styles.heroTitle, { fontSize: isTablet ? 36 : 30 }]}>
          Focus & Flow
        </Text>
        {/* <Text
          style={[
            styles.heroSubtitle,
            { maxWidth: heroSubtitleWidth, fontSize: isTablet ? 17 : 15 },
          ]}
        >
          Capture quick notes or stay on top of your tasks in one place.
        </Text> */}
      </LinearGradient>
      <View
        style={[
          styles.tabBar,
          {
            paddingHorizontal: contentHorizontalPadding,
            marginTop: isTablet ? -40 : -28,
          },
        ]}
      >
        <Pressable
          onPress={() => setActiveTab("notes")}
          style={[
            styles.tabButton,
            activeTab === "notes" && styles.tabButtonActive,
            { paddingVertical: 8 },
          ]}
        >
          <Text
            style={[
              styles.tabButtonText,
              { fontSize: 16 },
              activeTab === "notes" && styles.tabButtonTextActive,
            ]}
          >
            Notes
          </Text>
          <Text
            style={[
              styles.tabBadge,
              { fontSize: isTablet ? 13 : 12 },
              activeTab === "notes" && styles.tabBadgeActive,
            ]}
          >
            {noteBoards.length}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab("todos")}
          style={[
            styles.tabButton,
            activeTab === "todos" && styles.tabButtonActive,
            { paddingVertical: 8 },
          ]}
        >
          <Text
            style={[
              styles.tabButtonText,
              { fontSize: isTablet ? 18 : 16 },
              activeTab === "todos" && styles.tabButtonTextActive,
            ]}
          >
            Todos
          </Text>
          <Text
            style={[
              styles.tabBadge,
              { fontSize: isTablet ? 13 : 12 },
              activeTab === "todos" && styles.tabBadgeActive,
            ]}
          >
            {todoGroups.length}
          </Text>
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: contentHorizontalPadding,
            paddingVertical: contentVerticalPadding,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.contentInner,
            {
              gap: sectionGap,
              maxWidth: isTablet ? 920 : 720,
            },
          ]}
        >
          {activeTab === "notes" ? (
            <View style={[styles.section, { gap: sectionGap }]}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Notes</Text>
                <Text style={styles.sectionCount}>{noteCountLabel}</Text>
              </View>
              <View
                style={[
                  styles.formCard,
                  {
                    borderRadius: surfaceRadius,
                    padding: surfacePadding,
                    gap: surfaceGap,
                  },
                ]}
              >
                <Text style={styles.formTitle}>Ideas hub</Text>
                {/* <Text style={styles.formSubtitle}>
                  Group related thoughts into dedicated note boards.
                </Text> */}
                <TouchableOpacity
                  style={[
                    styles.primaryCTA,
                    {
                      borderRadius: surfaceRadius,
                      paddingVertical: isTablet ? 16 : 14,
                    },
                  ]}
                  onPress={openNewNoteModal}
                >
                  <Text style={styles.primaryCTAText}>Create Note</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                scrollEnabled={false}
                data={noteBoards}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => openExistingNoteModal(item.id)}
                    style={[
                      styles.noteGroupCard,
                      {
                        borderRadius: surfaceRadius,
                        padding: surfacePadding,
                        gap: surfaceGap,
                      },
                    ]}
                  >
                    <View style={styles.groupHeader}>
                      <Text style={styles.noteGroupTitle}>{item.title}</Text>
                      <Text style={styles.noteGroupMeta}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text style={styles.noteGroupPreview} numberOfLines={3}>
                      {item.content.trim().length === 0
                        ? "Empty note. Tap to start writing."
                        : item.content}
                    </Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No notes yet.....</Text>
                }
                contentContainerStyle={
                  noteBoards.length === 0
                    ? [
                        styles.emptyContainer,
                        { paddingVertical: contentVerticalPadding },
                      ]
                    : [styles.noteList, { gap: listGap }]
                }
              />
            </View>
          ) : (
            <View style={[styles.section, { gap: sectionGap }]}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Todo List</Text>
                <Text style={styles.sectionCount}>{todoCountLabel}</Text>
              </View>
              <View
                style={[
                  styles.formCard,
                  {
                    borderRadius: surfaceRadius,
                    padding: surfacePadding,
                    gap: surfaceGap,
                  },
                ]}
              >
                <Text style={styles.formTitle}>Plan the day</Text>
                {/* <Text style={styles.formSubtitle}>
                  Collect tasks into project lists and tackle them in batches.
                </Text> */}
                <TouchableOpacity
                  style={[
                    styles.primaryCTA,
                    {
                      borderRadius: surfaceRadius,
                      paddingVertical: isTablet ? 16 : 14,
                    },
                  ]}
                  onPress={openNewGroupModal}
                >
                  <Text style={styles.primaryCTAText}>Create Todo List</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                scrollEnabled={false}
                data={todoGroups}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => openExistingGroupModal(item.id)}
                    style={[
                      styles.groupCard,
                      {
                        borderRadius: surfaceRadius,
                        padding: surfacePadding,
                        gap: surfaceGap,
                      },
                    ]}
                  >
                    <View style={styles.groupHeader}>
                      <Text style={styles.groupTitle}>{item.name}</Text>
                      <Text style={styles.groupMeta}>
                        {item.todos.filter((todo) => todo.completed).length}/
                        {item.todos.length} done
                      </Text>
                    </View>
                    <Text style={styles.groupPreview} numberOfLines={2}>
                      {item.todos.length === 0
                        ? "No tasks yet. Tap to start planning."
                        : item.todos
                            .map((todo) => `• ${todo.title}`)
                            .join("\n")}
                    </Text>
                  </Pressable>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No todo lists yet.....</Text>
                }
                contentContainerStyle={
                  todoGroups.length === 0
                    ? [
                        styles.emptyContainer,
                        { paddingVertical: contentVerticalPadding },
                      ]
                    : [styles.todoList, { gap: listGap }]
                }
              />
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={isNoteModalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeNoteModal}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.modalContainer}
          >
            <ScrollView
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>New Note</Text>
                <Text style={styles.modalSubtitle}>
                  Give your note a title and start writing below.
                </Text>
                <TextInput
                  value={draftNoteTitle}
                  onChangeText={setDraftNoteTitle}
                  placeholder="Note title"
                  placeholderTextColor="#94a3b8"
                  style={styles.modalInput}
                />
                <TextInput
                  value={draftNoteContent}
                  onChangeText={setDraftNoteContent}
                  placeholder="Write your note here..."
                  placeholderTextColor="#94a3b8"
                  style={styles.modalTextarea}
                  multiline
                  textAlignVertical="top"
                />
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.modalSecondaryButton}
                    onPress={closeNoteModal}
                  >
                    <Text style={styles.modalSecondaryText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalPrimaryButton}
                    onPress={handleCreateNoteBoard}
                  >
                    <Text style={styles.modalPrimaryText}>Save Note</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal
        visible={isNoteDetailVisible}
        animationType="slide"
        transparent
        onRequestClose={closeNoteDetailModal}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.modalContainer}
          >
            <ScrollView
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalCardLarge}>
                {activeNoteBoardId &&
                  (() => {
                    const board = noteBoards.find(
                      (candidate) => candidate.id === activeNoteBoardId
                    );
                    if (!board) {
                      return null;
                    }
                    return (
                      <>
                        <View style={styles.modalHeaderRow}>
                          <Text style={styles.modalTitle}>{board.title}</Text>
                          <TouchableOpacity
                            onPress={() => handleDeleteNoteBoard(board.id)}
                          >
                            <Text style={styles.deleteLink}>Delete note</Text>
                          </TouchableOpacity>
                        </View>
                        <Text style={styles.modalSubtitle}>
                          Created{" "}
                          {new Date(board.createdAt).toLocaleDateString()}
                        </Text>
                        <TextInput
                          value={activeNoteContent}
                          onChangeText={setActiveNoteContent}
                          placeholder="Start typing..."
                          placeholderTextColor="#94a3b8"
                          style={styles.modalTextarea}
                          multiline
                          textAlignVertical="top"
                        />
                        <View style={styles.modalActions}>
                          <TouchableOpacity
                            style={styles.modalPrimaryButton}
                            onPress={handleUpdateNoteBoard}
                          >
                            <Text style={styles.modalPrimaryText}>
                              Save Changes
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </>
                    );
                  })()}
                <TouchableOpacity
                  style={styles.modalSecondaryButtonStandalone}
                  onPress={closeNoteDetailModal}
                >
                  <Text style={styles.modalSecondaryText}>Close</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal
        visible={isTodoModalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeTodoModal}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.modalContainer}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New Todo List</Text>
              <Text style={styles.modalSubtitle}>
                Give your list a name and add the first task.
              </Text>
              <TextInput
                value={groupNameInput}
                onChangeText={setGroupNameInput}
                placeholder="List name"
                placeholderTextColor="#94a3b8"
                style={styles.modalInput}
              />
              <View style={styles.modalInputRow}>
                <TextInput
                  value={draftTaskInput}
                  onChangeText={setDraftTaskInput}
                  placeholder="Add a task"
                  placeholderTextColor="#94a3b8"
                  style={[styles.modalInput, styles.modalInputFlex]}
                  onSubmitEditing={handleAddDraftTask}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  style={styles.modalPrimaryButton}
                  onPress={handleAddDraftTask}
                >
                  <Text style={styles.modalPrimaryText}>Add</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalList}>
                {draftTasks.length === 0 ? (
                  <Text style={styles.emptyText}>
                    No tasks yet. Add a task above.
                  </Text>
                ) : (
                  draftTasks.map((task) => (
                    <View key={task.id} style={styles.draftTaskItem}>
                      <Text style={styles.draftTaskText}>{task.title}</Text>
                      <TouchableOpacity
                        onPress={() => handleDeleteDraftTask(task.id)}
                        style={styles.deletePill}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </ScrollView>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalSecondaryButton}
                  onPress={closeTodoModal}
                >
                  <Text style={styles.modalSecondaryText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalPrimaryButton}
                  onPress={handleCreateGroup}
                >
                  <Text style={styles.modalPrimaryText}>Save List</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal
        visible={isGroupModalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeGroupModal}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.modalContainer}
          >
            <View style={styles.modalCardLarge}>
              {activeGroupId && (
                <>
                  {(() => {
                    const activeGroup = todoGroups.find(
                      (group) => group.id === activeGroupId
                    );
                    if (!activeGroup) {
                      return null;
                    }
                    return (
                      <>
                        <View style={styles.modalHeaderRow}>
                          <Text style={styles.modalTitle}>
                            {activeGroup.name}
                          </Text>
                          <TouchableOpacity
                            onPress={() => handleDeleteGroup(activeGroup.id)}
                          >
                            <Text style={styles.deleteLink}>Delete list</Text>
                          </TouchableOpacity>
                        </View>
                        <Text style={styles.modalSubtitle}>
                          {
                            activeGroup.todos.filter((todo) => todo.completed)
                              .length
                          }{" "}
                          of {activeGroup.todos.length} completed
                        </Text>
                        <View style={styles.modalInputRow}>
                          <TextInput
                            value={activeTaskInput}
                            onChangeText={setActiveTaskInput}
                            placeholder="Add a new task"
                            placeholderTextColor="#94a3b8"
                            style={[styles.modalInput, styles.modalInputFlex]}
                            onSubmitEditing={handleAddTaskToActiveGroup}
                            returnKeyType="done"
                          />
                          <TouchableOpacity
                            style={styles.modalPrimaryButton}
                            onPress={handleAddTaskToActiveGroup}
                          >
                            <Text style={styles.modalPrimaryText}>Add</Text>
                          </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.modalList}>
                          {activeGroup.todos.length === 0 ? (
                            <Text style={styles.emptyText}>
                              No tasks yet. Add your first task above.
                            </Text>
                          ) : (
                            activeGroup.todos.map((todo) => (
                              <View
                                key={todo.id}
                                style={[
                                  styles.todoCard,
                                  styles.todoCardModal,
                                  todo.completed && styles.todoCardDone,
                                ]}
                              >
                                <TouchableOpacity
                                  onPress={() =>
                                    handleToggleTask(activeGroup.id, todo.id)
                                  }
                                  style={[
                                    styles.checkCircle,
                                    todo.completed && styles.checkCircleActive,
                                  ]}
                                >
                                  {todo.completed && (
                                    <Text style={styles.checkMark}>✓</Text>
                                  )}
                                </TouchableOpacity>
                                <Text
                                  style={[
                                    styles.todoText,
                                    todo.completed && styles.todoTextDone,
                                  ]}
                                >
                                  {todo.title}
                                </Text>
                                <TouchableOpacity
                                  onPress={() =>
                                    handleDeleteTask(activeGroup.id, todo.id)
                                  }
                                  style={styles.deletePill}
                                >
                                  <Text style={styles.deleteButtonText}>
                                    Delete
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            ))
                          )}
                        </ScrollView>
                      </>
                    );
                  })()}
                </>
              )}
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalSecondaryButton}
                  onPress={closeGroupModal}
                >
                  <Text style={styles.modalSecondaryText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  heroPanel: {
    width: "100%",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: "hidden",
  },
  heroTitle: {
    color: "#f8fafc",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 16,
  },
  heroSubtitle: {
    color: "#cbd5f5",
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    opacity: 0.9,
  },
  tabBar: {
    flexDirection: "row",
    gap: 12,
    marginTop: -28,
    alignSelf: "center",
    width: "100%",
    maxWidth: 920,
  },
  tabButton: {
    flex: 1,
    backgroundColor: "rgba(30, 41, 59, 0.88)",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.25)",
    // shadowColor: "#020617",
    // shadowOpacity: 0.22,
    // shadowRadius: 12,
    // shadowOffset: { width: 0, height: 6 },
    // elevation: 4,
  },
  tabButtonActive: {
    backgroundColor: "#38bdf8",
    borderColor: "#38bdf8",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  tabButtonText: {
    color: "#94a3b8",
    fontSize: 12,
    fontWeight: "600",
  },
  tabButtonTextActive: {
    color: "#0f172a",
  },
  tabBadge: {
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    color: "#38bdf8",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    fontSize: 8,
    fontWeight: "700",
  },
  tabBadgeActive: {
    backgroundColor: "#0f172a",
    color: "#f8fafc",
  },
  content: {
    flexGrow: 1,
  },
  contentInner: {
    width: "100%",
    alignSelf: "center",
  },
  section: {
    gap: 24,
    width: "100%",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#e0f2fe",
  },
  sectionCount: {
    fontSize: 14,
    color: "#94a3b8",
  },
  formCard: {
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    borderRadius: 20,
    padding: 20,
    gap: 12,
    shadowColor: "#020617",
    shadowOpacity: 0.32,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  formTitle: {
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "700",
  },
  formSubtitle: {
    color: "#cbd5f5",
    fontSize: 14,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
  },
  addButton: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: "center",
  },
  addButtonText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  listItemText: {
    flex: 1,
    color: "#f8fafc",
    fontSize: 16,
  },
  deleteButtonText: {
    color: "#fef2f2",
    fontWeight: "600",
  },
  emptyText: {
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 12,
  },
  emptyContainer: {
    paddingVertical: 24,
  },
  deletePill: {
    backgroundColor: "#ef4444",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  noteList: {
    gap: 16,
  },
  noteGroupCard: {
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    gap: 12,
    shadowColor: "#020617",
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  noteGroupTitle: {
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "700",
  },
  noteGroupMeta: {
    color: "#7dd3fc",
    fontSize: 13,
    fontWeight: "600",
  },
  noteGroupPreview: {
    color: "#cbd5f5",
    lineHeight: 22,
    opacity: 0.9,
  },
  todoList: {
    gap: 16,
  },
  todoCard: {
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    shadowColor: "#020617",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  todoCardDone: {
    borderColor: "#22c55e",
    backgroundColor: "#0f172a",
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#38bdf8",
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleActive: {
    borderColor: "#22c55e",
    backgroundColor: "#22c55e",
  },
  checkMark: {
    color: "#0f172a",
    fontWeight: "800",
  },
  todoText: {
    flex: 1,
    color: "#f8fafc",
    fontSize: 16,
  },
  todoTextDone: {
    color: "#22c55e",
    textDecorationLine: "line-through",
  },
  primaryCTAText: {
    color: "#0f172a",
    fontWeight: "700",
    fontSize: 16,
  },
  primaryCTA: {
    marginTop: 8,
    backgroundColor: "#38bdf8",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    shadowColor: "#0ea5e9",
    shadowOpacity: 0.32,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  groupCard: {
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    gap: 12,
    shadowColor: "#020617",
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  groupTitle: {
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "700",
  },
  groupMeta: {
    color: "#38bdf8",
    fontSize: 13,
    fontWeight: "600",
  },
  groupPreview: {
    color: "#cbd5f5",
    lineHeight: 22,
    opacity: 0.9,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(2, 6, 23, 0.78)",
    justifyContent: "center",
    padding: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
  },
  modalCard: {
    backgroundColor: "#0f172a",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1f2937",
    gap: 16,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },
  modalCardLarge: {
    backgroundColor: "#0f172a",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1f2937",
    gap: 16,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  modalTitle: {
    color: "#f8fafc",
    fontSize: 22,
    fontWeight: "800",
  },
  modalSubtitle: {
    color: "#cbd5f5",
    fontSize: 14,
    lineHeight: 20,
  },
  modalInput: {
    backgroundColor: "#111827",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2937",
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#f8fafc",
  },
  modalTextarea: {
    backgroundColor: "#111827",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1f2937",
    paddingHorizontal: 16,
    paddingVertical: 16,
    color: "#f8fafc",
    minHeight: 200,
    lineHeight: 22,
    marginTop: 12,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 4,
  },
  modalSecondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
  },
  modalSecondaryText: {
    color: "#cbd5f5",
    fontWeight: "600",
  },
  modalPrimaryButton: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#0ea5e9",
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  modalPrimaryText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  modalHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteLink: {
    color: "#f87171",
    fontWeight: "600",
  },
  modalInputRow: {
    flexDirection: "row",
    gap: 12,
  },
  modalInputFlex: {
    flex: 1,
  },
  modalList: {
    marginTop: 12,
  },
  todoCardModal: {
    marginBottom: 12,
  },
  draftTaskItem: {
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
    shadowColor: "#020617",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  draftTaskText: {
    flex: 1,
    color: "#f8fafc",
    fontSize: 16,
  },
  modalSecondaryButtonStandalone: {
    marginTop: 16,
    alignSelf: "flex-end",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 24,
  },
});
