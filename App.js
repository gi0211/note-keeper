import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StatusBar,
  Switch,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Storage Keys ──────────────────────────────────────────────
const KEYS = {
  ENTRIES: 'minidiary:entries',
  DARK_MODE: 'minidiary:darkmode',
  STATS: 'minidiary:stats',
};

// ─── Helpers ────────────────────────────────────────────────────
const formatDate = (isoString) => {
  const d = new Date(isoString);
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (isoString) => {
  const d = new Date(isoString);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

const getMoodEmoji = (mood) => {
  const map = { '😊': 'Senang', '😔': 'Sedih', '😡': 'Marah', '😴': 'Lelah', '🤩': 'Bersemangat' };
  return map[mood] ? `${mood} ${map[mood]}` : mood;
};

// ─── Color Themes ───────────────────────────────────────────────
const lightTheme = {
  bg: '#F8F6F0',
  surface: '#FFFFFF',
  surfaceAlt: '#F0EDE4',
  text: '#1A1A1A',
  textSecondary: '#666660',
  textMuted: '#999992',
  border: '#E0DDD4',
  accent: '#5C6BC0',
  accentLight: '#EEF0FB',
  danger: '#C0392B',
  dangerLight: '#FDECEA',
  success: '#27AE60',
  successLight: '#EAFAF1',
  tag: '#F4F0FF',
  tagText: '#5C3D99',
  headerBg: '#5C6BC0',
  headerText: '#FFFFFF',
};

const darkTheme = {
  bg: '#121212',
  surface: '#1E1E1E',
  surfaceAlt: '#2A2A2A',
  text: '#F0F0F0',
  textSecondary: '#AAAAAA',
  textMuted: '#666666',
  border: '#333333',
  accent: '#7986CB',
  accentLight: '#1A1D3A',
  danger: '#E57373',
  dangerLight: '#2D1515',
  success: '#66BB6A',
  successLight: '#0D2B10',
  tag: '#2A2040',
  tagText: '#B39DDB',
  headerBg: '#1A1A2E',
  headerText: '#E0E0E0',
};

// ─── Main App ───────────────────────────────────────────────────
export default function App() {
  const [entries, setEntries] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [stats, setStats] = useState({ totalCreated: 0, totalDeleted: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [statsVisible, setStatsVisible] = useState(false);

  // form state
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formMood, setFormMood] = useState('😊');
  const [formCategory, setFormCategory] = useState('Harian');
  const [sortOrder, setSortOrder] = useState('newest');

  const T = darkMode ? darkTheme : lightTheme;

  // ── Load on mount ──────────────────────────────────────────────
  useEffect(() => {
    const loadAll = async () => {
      try {
        const [rawEntries, rawDark, rawStats] = await Promise.all([
          AsyncStorage.getItem(KEYS.ENTRIES),
          AsyncStorage.getItem(KEYS.DARK_MODE),
          AsyncStorage.getItem(KEYS.STATS),
        ]);

        if (rawEntries) setEntries(JSON.parse(rawEntries));
        if (rawDark) setDarkMode(JSON.parse(rawDark));
        if (rawStats) setStats(JSON.parse(rawStats));
      } catch (e) {
        console.error('Load error:', e);
      }
    };
    loadAll();
  }, []);

  // ── Persist entries ────────────────────────────────────────────
  const saveEntries = useCallback(async (newEntries) => {
    await AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(newEntries));
  }, []);

  const saveStats = useCallback(async (newStats) => {
    await AsyncStorage.setItem(KEYS.STATS, JSON.stringify(newStats));
  }, []);

  // ── Dark Mode toggle ───────────────────────────────────────────
  const toggleDarkMode = async () => {
    const next = !darkMode;
    setDarkMode(next);
    await AsyncStorage.setItem(KEYS.DARK_MODE, JSON.stringify(next));
  };

  // ── Open modal ────────────────────────────────────────────────
  const openAddModal = () => {
    setEditingEntry(null);
    setFormTitle('');
    setFormBody('');
    setFormMood('😊');
    setFormCategory('Harian');
    setModalVisible(true);
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setFormTitle(entry.title);
    setFormBody(entry.body);
    setFormMood(entry.mood);
    setFormCategory(entry.category);
    setModalVisible(true);
  };

  // ── Save entry (create or update) ─────────────────────────────
  const handleSave = async () => {
    if (!formTitle.trim()) {
      Alert.alert('Judul kosong', 'Tulis judul untuk entri ini dulu ya.');
      return;
    }
    if (!formBody.trim()) {
      Alert.alert('Isi kosong', 'Ceritakan sesuatu di kolom isi.');
      return;
    }

    let newEntries;

    if (editingEntry) {
      // UPDATE
      newEntries = entries.map((e) =>
        e.id === editingEntry.id
          ? { ...e, title: formTitle.trim(), body: formBody.trim(), mood: formMood, category: formCategory, updatedAt: new Date().toISOString() }
          : e
      );
    } else {
      // CREATE
      const newEntry = {
        id: Date.now().toString(),
        title: formTitle.trim(),
        body: formBody.trim(),
        mood: formMood,
        category: formCategory,
        createdAt: new Date().toISOString(),
        updatedAt: null,
      };
      newEntries = [newEntry, ...entries];
      const newStats = { ...stats, totalCreated: stats.totalCreated + 1 };
      setStats(newStats);
      await saveStats(newStats);
    }

    setEntries(newEntries);
    await saveEntries(newEntries);
    setModalVisible(false);
  };

  // ── Delete ─────────────────────────────────────────────────────
  const handleDelete = (entry) => {
    Alert.alert(
      'Hapus Entri?',
      `"${entry.title}" akan dihapus permanen.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const newEntries = entries.filter((e) => e.id !== entry.id);
            const newStats = { ...stats, totalDeleted: stats.totalDeleted + 1 };
            setEntries(newEntries);
            setStats(newStats);
            await saveEntries(newEntries);
            await saveStats(newStats);
          },
        },
      ]
    );
  };

  // ── Delete All ────────────────────────────────────────────────
  const handleDeleteAll = () => {
    if (entries.length === 0) return;
    Alert.alert(
      'Hapus Semua?',
      `Semua ${entries.length} entri akan dihapus. Tindakan ini tidak bisa dibatalkan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: async () => {
            const newStats = { ...stats, totalDeleted: stats.totalDeleted + entries.length };
            setEntries([]);
            setStats(newStats);
            await AsyncStorage.removeItem(KEYS.ENTRIES);
            await saveStats(newStats);
          },
        },
      ]
    );
  };

  // ── Filter + Sort ─────────────────────────────────────────────
  const displayedEntries = entries
    .filter((e) => {
      const q = searchText.toLowerCase();
      return (
        e.title.toLowerCase().includes(q) ||
        e.body.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortOrder === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortOrder === 'az') return a.title.localeCompare(b.title);
      return 0;
    });

  // ─── Render Entry Card ────────────────────────────────────────
  const renderEntry = ({ item }) => (
    <View style={[styles.card, { backgroundColor: T.surface, borderColor: T.border }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.categoryBadge, { backgroundColor: T.tag }]}>
          <Text style={[styles.categoryText, { color: T.tagText }]}>{item.category}</Text>
        </View>
        <Text style={[styles.moodText]}>{item.mood}</Text>
      </View>

      <Text style={[styles.cardTitle, { color: T.text }]} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={[styles.cardBody, { color: T.textSecondary }]} numberOfLines={3}>
        {item.body}
      </Text>

      <View style={[styles.cardFooter, { borderTopColor: T.border }]}>
        <View>
          <Text style={[styles.dateText, { color: T.textMuted }]}>
            {formatDate(item.createdAt)} · {formatTime(item.createdAt)}
          </Text>
          {item.updatedAt && (
            <Text style={[styles.updatedText, { color: T.textMuted }]}>
              ✏️ Diubah {formatTime(item.updatedAt)}
            </Text>
          )}
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: T.accentLight }]}
            onPress={() => openEditModal(item)}
          >
            <Text style={{ color: T.accent, fontSize: 14 }}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: T.dangerLight }]}
            onPress={() => handleDelete(item)}
          >
            <Text style={{ color: T.danger, fontSize: 14 }}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  // ─── Empty State ──────────────────────────────────────────────
  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>📔</Text>
      <Text style={[styles.emptyTitle, { color: T.text }]}>
        {searchText ? 'Entri tidak ditemukan' : 'Diary kamu masih kosong'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: T.textMuted }]}>
        {searchText
          ? `Tidak ada entri yang cocok dengan "${searchText}"`
          : 'Mulai catat hari-harimu sekarang. Tekan tombol + di bawah!'}
      </Text>
    </View>
  );

  // ─── Stats Modal ──────────────────────────────────────────────
  const StatsModal = () => {
    const categories = entries.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + 1;
      return acc;
    }, {});

    const moods = entries.reduce((acc, e) => {
      acc[e.mood] = (acc[e.mood] || 0) + 1;
      return acc;
    }, {});

    return (
      <Modal visible={statsVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.statsSheet, { backgroundColor: T.surface }]}>
            <View style={styles.statsHeader}>
              <Text style={[styles.statsTitle, { color: T.text }]}>Statistik Diary</Text>
              <TouchableOpacity onPress={() => setStatsVisible(false)}>
                <Text style={{ color: T.accent, fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.statGrid}>
                <View style={[styles.statCard, { backgroundColor: T.accentLight }]}>
                  <Text style={[styles.statNumber, { color: T.accent }]}>{entries.length}</Text>
                  <Text style={[styles.statLabel, { color: T.textSecondary }]}>Total Entri</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: T.successLight }]}>
                  <Text style={[styles.statNumber, { color: T.success }]}>{stats.totalCreated}</Text>
                  <Text style={[styles.statLabel, { color: T.textSecondary }]}>Dibuat</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: T.dangerLight }]}>
                  <Text style={[styles.statNumber, { color: T.danger }]}>{stats.totalDeleted}</Text>
                  <Text style={[styles.statLabel, { color: T.textSecondary }]}>Dihapus</Text>
                </View>
              </View>

              <Text style={[styles.statSection, { color: T.textSecondary }]}>Per Kategori</Text>
              {Object.entries(categories).map(([cat, count]) => (
                <View key={cat} style={[styles.statRow, { borderBottomColor: T.border }]}>
                  <View style={[styles.categoryBadge, { backgroundColor: T.tag }]}>
                    <Text style={[styles.categoryText, { color: T.tagText }]}>{cat}</Text>
                  </View>
                  <Text style={[styles.statRowCount, { color: T.text }]}>{count} entri</Text>
                </View>
              ))}

              <Text style={[styles.statSection, { color: T.textSecondary }]}>Mood Terbanyak</Text>
              {Object.entries(moods)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([mood, count]) => (
                  <View key={mood} style={[styles.statRow, { borderBottomColor: T.border }]}>
                    <Text style={styles.moodText}>{mood}</Text>
                    <Text style={[styles.statRowCount, { color: T.text }]}>{count}×</Text>
                  </View>
                ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // ─── Entry Form Modal ──────────────────────────────────────────
  const MOODS = ['😊', '😔', '😡', '😴', '🤩'];
  const CATEGORIES = ['Harian', 'Pekerjaan', 'Keluarga', 'Kesehatan', 'Perjalanan', 'Lainnya'];

  const EntryModal = () => (
    <Modal visible={modalVisible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.formSheet, { backgroundColor: T.surface }]}>
            <View style={styles.formHeader}>
              <Text style={[styles.formTitle, { color: T.text }]}>
                {editingEntry ? 'Edit Entri' : 'Entri Baru'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={{ color: T.danger, fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Mood Picker */}
              <Text style={[styles.fieldLabel, { color: T.textSecondary }]}>Mood hari ini</Text>
              <View style={styles.moodRow}>
                {MOODS.map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setFormMood(m)}
                    style={[
                      styles.moodOption,
                      { backgroundColor: formMood === m ? T.accentLight : T.surfaceAlt, borderColor: formMood === m ? T.accent : 'transparent' },
                    ]}
                  >
                    <Text style={{ fontSize: 24 }}>{m}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Category Picker */}
              <Text style={[styles.fieldLabel, { color: T.textSecondary }]}>Kategori</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {CATEGORIES.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setFormCategory(c)}
                    style={[
                      styles.catOption,
                      {
                        backgroundColor: formCategory === c ? T.accent : T.surfaceAlt,
                        borderColor: formCategory === c ? T.accent : T.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: formCategory === c ? '#fff' : T.textSecondary,
                        fontSize: 13,
                        fontWeight: '500',
                      }}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Title */}
              <Text style={[styles.fieldLabel, { color: T.textSecondary }]}>Judul</Text>
              <TextInput
                style={[styles.input, { color: T.text, borderColor: T.border, backgroundColor: T.surfaceAlt }]}
                placeholder="Judul entri..."
                placeholderTextColor={T.textMuted}
                value={formTitle}
                onChangeText={setFormTitle}
                maxLength={80}
              />

              {/* Body */}
              <Text style={[styles.fieldLabel, { color: T.textSecondary }]}>Ceritakan harimu</Text>
              <TextInput
                style={[styles.textarea, { color: T.text, borderColor: T.border, backgroundColor: T.surfaceAlt }]}
                placeholder="Apa yang terjadi hari ini?"
                placeholderTextColor={T.textMuted}
                value={formBody}
                onChangeText={setFormBody}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: T.accent }]}
                onPress={handleSave}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>
                  {editingEntry ? '💾 Simpan Perubahan' : '✍️ Catat Entri'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );

  // ─── Main Render ───────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: T.bg }]}>
      <StatusBar
        barStyle={darkMode ? 'light-content' : 'light-content'}
        backgroundColor={T.headerBg}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: T.headerBg }]}>
        <View>
          <Text style={[styles.headerTitle, { color: T.headerText }]}>📔 Mini Diary</Text>
          <Text style={[styles.headerSub, { color: T.headerText + 'CC' }]}>
            {entries.length} entri tersimpan
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setStatsVisible(true)} style={styles.headerBtn}>
            <Text style={{ color: T.headerText, fontSize: 20 }}>📊</Text>
          </TouchableOpacity>
          <View style={styles.darkToggle}>
            <Text style={{ color: T.headerText, fontSize: 13, marginRight: 4 }}>
              {darkMode ? '🌙' : '☀️'}
            </Text>
            <Switch
              value={darkMode}
              onValueChange={toggleDarkMode}
              thumbColor={darkMode ? '#7986CB' : '#fff'}
              trackColor={{ false: '#999', true: '#3F4A8A' }}
              style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
            />
          </View>
        </View>
      </View>

      {/* Search + Sort */}
      <View style={[styles.toolbar, { backgroundColor: T.surface, borderBottomColor: T.border }]}>
        <View style={[styles.searchBox, { backgroundColor: T.surfaceAlt, borderColor: T.border }]}>
          <Text style={{ color: T.textMuted, marginRight: 6 }}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: T.text }]}
            placeholder="Cari entri..."
            placeholderTextColor={T.textMuted}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Text style={{ color: T.textMuted }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sortRow}>
          {['newest', 'oldest', 'az'].map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setSortOrder(s)}
              style={[
                styles.sortBtn,
                {
                  backgroundColor: sortOrder === s ? T.accent : T.surfaceAlt,
                  borderColor: sortOrder === s ? T.accent : T.border,
                },
              ]}
            >
              <Text
                style={{
                  color: sortOrder === s ? '#fff' : T.textSecondary,
                  fontSize: 11,
                  fontWeight: '500',
                }}
              >
                {s === 'newest' ? 'Terbaru' : s === 'oldest' ? 'Terlama' : 'A-Z'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={displayedEntries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        contentContainerStyle={[
          styles.listContent,
          displayedEntries.length === 0 && { flex: 1 },
        ]}
        ListEmptyComponent={<EmptyState />}
        showsVerticalScrollIndicator={false}
      />

      {/* Footer action bar */}
      <View style={[styles.fab, { borderTopColor: T.border, backgroundColor: T.surface }]}>
        {entries.length > 0 && (
          <TouchableOpacity
            style={[styles.deleteAllBtn, { borderColor: T.danger }]}
            onPress={handleDeleteAll}
          >
            <Text style={{ color: T.danger, fontSize: 13, fontWeight: '600' }}>🗑 Hapus Semua</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: T.accent }]}
          onPress={openAddModal}
          activeOpacity={0.85}
        >
          <Text style={styles.addBtnText}>+ Tulis Entri</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <EntryModal />
      <StatsModal />
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    paddingTop: Platform.OS === 'ios' ? 52 : 36,
    paddingBottom: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerTitle: { fontSize: 22, fontWeight: '700', letterSpacing: 0.3 },
  headerSub: { fontSize: 12, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerBtn: { padding: 4 },
  darkToggle: { flexDirection: 'row', alignItems: 'center' },

  // Toolbar
  toolbar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    gap: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 0.5,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  sortRow: { flexDirection: 'row', gap: 6 },
  sortBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 0.5,
  },

  // List
  listContent: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 90 },

  // Card
  card: {
    borderRadius: 14,
    borderWidth: 0.5,
    padding: 14,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  categoryText: { fontSize: 11, fontWeight: '600' },
  moodText: { fontSize: 20 },
  cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 6, lineHeight: 22 },
  cardBody: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 0.5,
    paddingTop: 10,
  },
  dateText: { fontSize: 11 },
  updatedText: { fontSize: 10, marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 6 },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Empty
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '600', textAlign: 'center', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },

  // FAB Bar
  fab: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 26 : 12,
    borderTopWidth: 0.5,
    gap: 10,
  },
  deleteAllBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addBtn: {
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  addBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  // Modal overlay
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },

  // Form Sheet
  formSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  formTitle: { fontSize: 18, fontWeight: '700' },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  moodRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  moodOption: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  catOption: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  input: {
    borderWidth: 0.5,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 4,
  },
  textarea: {
    borderWidth: 0.5,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    minHeight: 130,
    marginBottom: 16,
  },
  saveBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  // Stats Sheet
  statsSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '75%',
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statsTitle: { fontSize: 18, fontWeight: '700' },
  statGrid: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statNumber: { fontSize: 28, fontWeight: '700' },
  statLabel: { fontSize: 11, marginTop: 2, textAlign: 'center' },
  statSection: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  statRowCount: { fontSize: 14, fontWeight: '500' },
});