import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  useColorScheme,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useLeads, LeadStatus } from "@/context/LeadsContext";

const STATUSES: LeadStatus[] = ["New", "Contacted", "Interested", "Closed"];
const STATUS_COLORS: Record<LeadStatus, string> = {
  New: "#3B82F6",
  Contacted: "#F59E0B",
  Interested: "#10B981",
  Closed: "#6366F1",
};

const SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];

export default function LeadFormScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { addLead } = useLeads();

  const [form, setForm] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    linkedin: "",
    website: "",
    industry: "",
    location: "",
    companySize: "",
    status: "New" as LeadStatus,
    tags: [] as string[],
    notes: "",
  });
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key: keyof typeof form, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (!tag || form.tags.includes(tag)) {
      setTagInput("");
      return;
    }
    update("tags", [...form.tags, tag]);
    setTagInput("");
  };

  const handleSubmit = async () => {
    if (!form.companyName.trim()) {
      setError("Company name is required.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await addLead({ ...form, companyName: form.companyName.trim() });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      setError("Failed to save lead. Please try again.");
    }
    setSaving(false);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: C.background }}
    >
      <View
        style={[
          styles.navBar,
          { paddingTop: insets.top + 12, backgroundColor: C.background },
        ]}
      >
        <Pressable onPress={() => router.back()} style={[styles.closeBtn, { backgroundColor: C.surface }]}>
          <Feather name="x" size={16} color={C.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: C.text, fontFamily: "Inter_700Bold" }]}>
          New Lead
        </Text>
        <Pressable
          style={[styles.saveBtn, { backgroundColor: C.accent, opacity: saving ? 0.7 : 1 }]}
          onPress={handleSubmit}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={[styles.saveBtnText, { fontFamily: "Inter_600SemiBold" }]}>Save</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {error ? (
          <View style={[styles.errorBox, { backgroundColor: C.dangerBg, marginHorizontal: 20, marginTop: 12 }]}>
            <Feather name="alert-circle" size={14} color={C.danger} />
            <Text style={[styles.errorText, { color: C.danger, fontFamily: "Inter_400Regular" }]}>
              {error}
            </Text>
          </View>
        ) : null}

        <Section label="COMPANY INFO" C={C}>
          <FormField
            icon="briefcase"
            label="Company Name *"
            value={form.companyName}
            onChangeText={(v) => update("companyName", v)}
            placeholder="Acme Corp"
            C={C}
          />
          <Sep C={C} />
          <FormField
            icon="layers"
            label="Industry"
            value={form.industry}
            onChangeText={(v) => update("industry", v)}
            placeholder="Technology"
            C={C}
          />
          <Sep C={C} />
          <FormField
            icon="map-pin"
            label="Location"
            value={form.location}
            onChangeText={(v) => update("location", v)}
            placeholder="San Francisco, CA"
            C={C}
          />
          <Sep C={C} />
          <FormField
            icon="globe"
            label="Website"
            value={form.website}
            onChangeText={(v) => update("website", v)}
            placeholder="acme.com"
            C={C}
          />
        </Section>

        <Section label="COMPANY SIZE" C={C}>
          <View style={styles.chipRow}>
            {SIZES.map((s) => {
              const selected = form.companySize === s;
              return (
                <Pressable
                  key={s}
                  onPress={() => update("companySize", selected ? "" : s)}
                  style={[
                    styles.sizeChip,
                    {
                      backgroundColor: selected ? C.accent : C.surface,
                      borderColor: selected ? C.accent : C.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.sizeChipText,
                      { color: selected ? "#fff" : C.textSecondary, fontFamily: "Inter_500Medium" },
                    ]}
                  >
                    {s}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section label="CONTACT DETAILS" C={C}>
          <FormField
            icon="user"
            label="Contact Person"
            value={form.contactPerson}
            onChangeText={(v) => update("contactPerson", v)}
            placeholder="John Smith"
            C={C}
          />
          <Sep C={C} />
          <FormField
            icon="mail"
            label="Email"
            value={form.email}
            onChangeText={(v) => update("email", v)}
            placeholder="john@acme.com"
            keyboardType="email-address"
            C={C}
          />
          <Sep C={C} />
          <FormField
            icon="phone"
            label="Phone"
            value={form.phone}
            onChangeText={(v) => update("phone", v)}
            placeholder="+1 415 555 0100"
            keyboardType="phone-pad"
            C={C}
          />
          <Sep C={C} />
          <FormField
            icon="linkedin"
            label="LinkedIn"
            value={form.linkedin}
            onChangeText={(v) => update("linkedin", v)}
            placeholder="linkedin.com/in/johnsmith"
            C={C}
          />
        </Section>

        <Section label="PIPELINE STATUS" C={C}>
          <View style={styles.chipRow}>
            {STATUSES.map((s) => {
              const selected = form.status === s;
              const color = STATUS_COLORS[s];
              return (
                <Pressable
                  key={s}
                  onPress={() => update("status", s)}
                  style={[
                    styles.sizeChip,
                    {
                      backgroundColor: selected ? color + "20" : C.surface,
                      borderColor: selected ? color : C.border,
                    },
                  ]}
                >
                  <View style={[styles.statusDot, { backgroundColor: color, opacity: selected ? 1 : 0.4 }]} />
                  <Text
                    style={[
                      styles.sizeChipText,
                      { color: selected ? color : C.textSecondary, fontFamily: "Inter_500Medium" },
                    ]}
                  >
                    {s}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section label="TAGS" C={C}>
          <View style={styles.tagsWrap}>
            {form.tags.map((tag) => (
              <Pressable
                key={tag}
                style={[styles.tag, { backgroundColor: C.accentBg }]}
                onPress={() => update("tags", form.tags.filter((t) => t !== tag))}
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
        </Section>

        <Section label="NOTES" C={C}>
          <TextInput
            style={[styles.notesInput, { color: C.text, fontFamily: "Inter_400Regular" }]}
            value={form.notes}
            onChangeText={(v) => update("notes", v)}
            placeholder="Add any notes about this lead..."
            placeholderTextColor={C.textTertiary}
            multiline
          />
        </Section>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({ label, children, C }: { label: string; children: React.ReactNode; C: any }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.textTertiary, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <View style={[styles.sectionCard, { backgroundColor: C.surface }]}>
        {children}
      </View>
    </View>
  );
}

function Sep({ C }: { C: any }) {
  return <View style={{ height: 1, backgroundColor: C.border, marginLeft: 54 }} />;
}

function FormField({
  icon,
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  C,
}: {
  icon: string;
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  keyboardType?: any;
  C: any;
}) {
  return (
    <View style={styles.formRow}>
      <View style={[styles.fieldIcon, { backgroundColor: C.surfaceSecondary }]}>
        <Feather name={icon as any} size={14} color={C.textSecondary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.fieldLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
          {label}
        </Text>
        <TextInput
          style={[styles.fieldInput, { color: C.text, fontFamily: "Inter_400Regular" }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.textTertiary}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  navTitle: {
    flex: 1,
    fontSize: 18,
    letterSpacing: -0.3,
  },
  saveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 14,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  errorText: {
    fontSize: 13,
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  sectionCard: {
    borderRadius: 14,
    overflow: "hidden",
  },
  formRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fieldIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  fieldLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  fieldInput: {
    fontSize: 14,
    padding: 0,
    lineHeight: 20,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sizeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  sizeChipText: {
    fontSize: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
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
  },
  notesInput: {
    fontSize: 14,
    lineHeight: 20,
    minHeight: 100,
    textAlignVertical: "top",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
