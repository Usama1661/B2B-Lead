import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  useColorScheme,
  Alert,
  Linking,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useLeads, LeadStatus } from "@/context/LeadsContext";

const STATUSES: LeadStatus[] = ["New", "Contacted", "Interested", "Closed"];

const STATUS_CONFIG = {
  New: { color: "#3B82F6", bg: "#DBEAFE" },
  Contacted: { color: "#F59E0B", bg: "#FEF3C7" },
  Interested: { color: "#10B981", bg: "#D1FAE5" },
  Closed: { color: "#6366F1", bg: "#EDE9FE" },
};

export default function LeadDetailScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getLead, updateLead, deleteLead } = useLeads();

  const lead = getLead(id);
  const [notes, setNotes] = useState(lead?.notes || "");
  const [tagInput, setTagInput] = useState("");
  const [editingNotes, setEditingNotes] = useState(false);

  if (!lead) {
    return (
      <View style={[styles.container, { backgroundColor: C.background }]}>
        <Text style={{ color: C.textSecondary }}>Lead not found.</Text>
      </View>
    );
  }

  const sc = STATUS_CONFIG[lead.status];

  const handleStatusChange = async (status: LeadStatus) => {
    await updateLead(id, { status });
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSaveNotes = async () => {
    await updateLead(id, { notes });
    setEditingNotes(false);
  };

  const handleAddTag = async () => {
    const tag = tagInput.trim();
    if (!tag || lead.tags.includes(tag)) {
      setTagInput("");
      return;
    }
    await updateLead(id, { tags: [...lead.tags, tag] });
    setTagInput("");
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleRemoveTag = async (tag: string) => {
    await updateLead(id, { tags: lead.tags.filter((t) => t !== tag) });
  };

  const handleDelete = () => {
    Alert.alert("Delete Lead", `Remove ${lead.companyName} from your leads?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteLead(id);
          router.back();
        },
      },
    ]);
  };

  const openLink = (url: string) => {
    if (!url) return;
    const full = url.startsWith("http") ? url : `https://${url}`;
    Linking.openURL(full).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View
        style={[
          styles.navBar,
          { paddingTop: insets.top + 8, backgroundColor: C.background },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: C.surface }]}
        >
          <Feather name="arrow-left" size={18} color={C.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: C.text, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
          {lead.companyName}
        </Text>
        <Pressable onPress={handleDelete} style={[styles.backBtn, { backgroundColor: C.surface }]}>
          <Feather name="trash-2" size={16} color={C.danger} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.heroSection}>
          <View style={[styles.heroAvatar, { backgroundColor: C.accentBg }]}>
            <Text style={[styles.heroAvatarText, { color: C.accent, fontFamily: "Inter_700Bold" }]}>
              {lead.companyName.charAt(0)}
            </Text>
          </View>
          <Text style={[styles.heroCompany, { color: C.text, fontFamily: "Inter_700Bold" }]}>
            {lead.companyName}
          </Text>
          {lead.contactPerson ? (
            <Text style={[styles.heroContact, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
              {lead.contactPerson}
            </Text>
          ) : null}
          <View style={[styles.heroBadge, { backgroundColor: sc.bg }]}>
            <Text style={[styles.heroBadgeText, { color: sc.color, fontFamily: "Inter_600SemiBold" }]}>
              {lead.status}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.textTertiary, fontFamily: "Inter_500Medium" }]}>
            STATUS
          </Text>
          <View style={[styles.statusRow, { backgroundColor: C.surface }]}>
            {STATUSES.map((s) => {
              const active = lead.status === s;
              const sc2 = STATUS_CONFIG[s];
              return (
                <Pressable
                  key={s}
                  style={[
                    styles.statusOption,
                    active && { backgroundColor: sc2.bg },
                  ]}
                  onPress={() => handleStatusChange(s)}
                >
                  <View
                    style={[styles.statusDot, { backgroundColor: sc2.color, opacity: active ? 1 : 0.35 }]}
                  />
                  <Text
                    style={[
                      styles.statusOptionText,
                      {
                        color: active ? sc2.color : C.textTertiary,
                        fontFamily: active ? "Inter_600SemiBold" : "Inter_400Regular",
                      },
                    ]}
                  >
                    {s}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.textTertiary, fontFamily: "Inter_500Medium" }]}>
            CONTACT INFO
          </Text>
          <View style={[styles.card, { backgroundColor: C.surface }]}>
            {[
              { icon: "mail", label: "Email", value: lead.email, action: lead.email ? () => Linking.openURL(`mailto:${lead.email}`) : undefined },
              { icon: "phone", label: "Phone", value: lead.phone, action: lead.phone ? () => Linking.openURL(`tel:${lead.phone}`) : undefined },
              { icon: "linkedin", label: "LinkedIn", value: lead.linkedin, action: lead.linkedin ? () => openLink(lead.linkedin) : undefined },
              { icon: "globe", label: "Website", value: lead.website, action: lead.website ? () => openLink(lead.website) : undefined },
            ].map((row, i, arr) => (
              <View key={row.label}>
                <Pressable
                  style={styles.infoRow}
                  onPress={row.action}
                  disabled={!row.action}
                >
                  <View style={[styles.infoIcon, { backgroundColor: C.surfaceSecondary }]}>
                    <Feather name={row.icon as any} size={14} color={C.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                      {row.label}
                    </Text>
                    <Text
                      style={[
                        styles.infoValue,
                        { color: row.value && row.action ? C.accent : row.value ? C.text : C.textTertiary, fontFamily: "Inter_400Regular" },
                      ]}
                      numberOfLines={1}
                    >
                      {row.value || "—"}
                    </Text>
                  </View>
                  {row.action && row.value ? (
                    <Feather name="external-link" size={12} color={C.textTertiary} />
                  ) : null}
                </Pressable>
                {i < arr.length - 1 && (
                  <View style={{ height: 1, backgroundColor: C.border, marginLeft: 54 }} />
                )}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.textTertiary, fontFamily: "Inter_500Medium" }]}>
            COMPANY DETAILS
          </Text>
          <View style={[styles.card, { backgroundColor: C.surface }]}>
            {[
              { icon: "briefcase", label: "Industry", value: lead.industry },
              { icon: "map-pin", label: "Location", value: lead.location },
              { icon: "users", label: "Company Size", value: lead.companySize },
            ].map((row, i, arr) => (
              <View key={row.label}>
                <View style={styles.infoRow}>
                  <View style={[styles.infoIcon, { backgroundColor: C.surfaceSecondary }]}>
                    <Feather name={row.icon as any} size={14} color={C.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                      {row.label}
                    </Text>
                    <Text style={[styles.infoValue, { color: row.value ? C.text : C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                      {row.value || "—"}
                    </Text>
                  </View>
                </View>
                {i < arr.length - 1 && (
                  <View style={{ height: 1, backgroundColor: C.border, marginLeft: 54 }} />
                )}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.textTertiary, fontFamily: "Inter_500Medium" }]}>
            TAGS
          </Text>
          <View style={[styles.card, { backgroundColor: C.surface, padding: 14 }]}>
            <View style={styles.tagsWrap}>
              {lead.tags.map((tag) => (
                <Pressable
                  key={tag}
                  style={[styles.tag, { backgroundColor: C.accentBg }]}
                  onPress={() => handleRemoveTag(tag)}
                >
                  <Text style={[styles.tagText, { color: C.accent, fontFamily: "Inter_500Medium" }]}>
                    {tag}
                  </Text>
                  <Feather name="x" size={10} color={C.accent} />
                </Pressable>
              ))}
              <View style={[styles.tagInput, { borderColor: C.border }]}>
                <TextInput
                  style={[styles.tagInputField, { color: C.text, fontFamily: "Inter_400Regular" }]}
                  placeholder="Add tag..."
                  placeholderTextColor={C.textTertiary}
                  value={tagInput}
                  onChangeText={setTagInput}
                  onSubmitEditing={handleAddTag}
                  returnKeyType="done"
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={[styles.sectionTitle, { color: C.textTertiary, fontFamily: "Inter_500Medium" }]}>
              NOTES
            </Text>
            <Pressable onPress={() => editingNotes ? handleSaveNotes() : setEditingNotes(true)}>
              <Text style={[styles.sectionAction, { color: C.accent, fontFamily: "Inter_500Medium" }]}>
                {editingNotes ? "Save" : "Edit"}
              </Text>
            </Pressable>
          </View>
          <View style={[styles.card, { backgroundColor: C.surface, padding: 14 }]}>
            {editingNotes ? (
              <TextInput
                style={[styles.notesInput, { color: C.text, fontFamily: "Inter_400Regular" }]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add notes about this lead..."
                placeholderTextColor={C.textTertiary}
                multiline
                autoFocus
              />
            ) : (
              <Text style={[styles.notesText, { color: lead.notes ? C.text : C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                {lead.notes || "No notes yet. Tap Edit to add notes."}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  navTitle: {
    flex: 1,
    fontSize: 16,
    textAlign: "center",
  },
  heroSection: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 20,
    gap: 8,
  },
  heroAvatar: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroAvatarText: {
    fontSize: 30,
  },
  heroCompany: {
    fontSize: 22,
    letterSpacing: -0.3,
    textAlign: "center",
  },
  heroContact: {
    fontSize: 14,
    textAlign: "center",
  },
  heroBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 4,
  },
  heroBadgeText: {
    fontSize: 12,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 10,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  sectionAction: {
    fontSize: 13,
  },
  card: {
    borderRadius: 14,
    overflow: "hidden",
  },
  statusRow: {
    flexDirection: "row",
    borderRadius: 14,
    overflow: "hidden",
    padding: 6,
    gap: 4,
  },
  statusOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusOptionText: {
    fontSize: 11,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 12,
  },
  tagInput: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    height: 30,
    minWidth: 80,
  },
  tagInputField: {
    fontSize: 12,
    flex: 1,
  },
  notesInput: {
    fontSize: 14,
    lineHeight: 20,
    minHeight: 80,
    textAlignVertical: "top",
  },
  notesText: {
    fontSize: 14,
    lineHeight: 22,
  },
});
