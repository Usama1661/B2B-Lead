import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  useColorScheme,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useLeads } from "@/context/LeadsContext";

const INDUSTRIES = [
  "Technology", "Finance", "Healthcare", "Marketing", "Logistics",
  "Manufacturing", "Real Estate", "Education", "Retail", "Other"
];

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { user, updateProfile, logout } = useAuth();
  const { leads } = useLeads();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    companyName: user?.companyName || "",
    industry: user?.industry || "",
    location: user?.location || "",
    website: user?.website || "",
    description: user?.description || "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        companyName: user.companyName || "",
        industry: user.industry || "",
        location: user.location || "",
        website: user.website || "",
        description: user.description || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(form);
      setEditing(false);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    setSaving(false);
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const totalLeads = leads.length;
  const closedLeads = leads.filter((l) => l.status === "Closed").length;
  const interestedLeads = leads.filter((l) => l.status === "Interested").length;

  const isProfileComplete =
    !!user?.companyName && !!user?.industry && !!user?.location;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: C.background }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={[styles.topSection, { paddingTop: insets.top + 16 }]}>
          <View style={styles.titleRow}>
            <Text style={[styles.pageTitle, { color: C.text, fontFamily: "Inter_700Bold" }]}>
              Profile
            </Text>
            <Pressable
              onPress={() => (editing ? handleSave() : setEditing(true))}
              style={({ pressed }) => [
                styles.editBtn,
                {
                  backgroundColor: editing ? C.accent : C.surface,
                  borderColor: editing ? C.accent : C.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather
                    name={editing ? "check" : "edit-2"}
                    size={14}
                    color={editing ? "#fff" : C.textSecondary}
                  />
                  <Text
                    style={[
                      styles.editBtnText,
                      {
                        color: editing ? "#fff" : C.textSecondary,
                        fontFamily: "Inter_500Medium",
                      },
                    ]}
                  >
                    {editing ? "Save" : "Edit"}
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          <View style={[styles.avatarSection, { backgroundColor: C.surface }]}>
            <View style={[styles.bigAvatar, { backgroundColor: C.accentBg }]}>
              <Text style={[styles.bigAvatarText, { color: C.accent, fontFamily: "Inter_700Bold" }]}>
                {(user?.name || "?").charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              {editing ? (
                <TextInput
                  style={[styles.nameInput, { color: C.text, borderColor: C.border, fontFamily: "Inter_600SemiBold" }]}
                  value={form.name}
                  onChangeText={(v) => setForm((p) => ({ ...p, name: v }))}
                  placeholder="Your name"
                  placeholderTextColor={C.textTertiary}
                />
              ) : (
                <Text style={[styles.userName, { color: C.text, fontFamily: "Inter_600SemiBold" }]}>
                  {user?.name || "Your Name"}
                </Text>
              )}
              <Text style={[styles.userEmail, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
                {user?.email}
              </Text>
            </View>
          </View>

          {!isProfileComplete && !editing && (
            <Pressable
              style={[styles.completeBanner, { backgroundColor: C.warningBg }]}
              onPress={() => setEditing(true)}
            >
              <Feather name="alert-circle" size={14} color={C.warning} />
              <Text style={[styles.completeBannerText, { color: C.warning, fontFamily: "Inter_400Regular" }]}>
                Complete your profile to optimize lead matching
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.statsRow}>
          {[
            { label: "Total Leads", value: totalLeads, icon: "users" },
            { label: "Interested", value: interestedLeads, icon: "star" },
            { label: "Closed", value: closedLeads, icon: "check-circle" },
          ].map((s) => (
            <View key={s.label} style={[styles.statItem, { backgroundColor: C.surface }]}>
              <Text style={[styles.statNum, { color: C.text, fontFamily: "Inter_700Bold" }]}>
                {s.value}
              </Text>
              <Text style={[styles.statLbl, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.section, { paddingHorizontal: 20 }]}>
          <Text style={[styles.sectionLabel, { color: C.textSecondary, fontFamily: "Inter_500Medium" }]}>
            COMPANY PROFILE
          </Text>
          <View style={[styles.card, { backgroundColor: C.surface }]}>
            <ProfileField
              icon="briefcase"
              label="Company Name"
              value={form.companyName}
              editing={editing}
              placeholder="Your company name"
              onChangeText={(v) => setForm((p) => ({ ...p, companyName: v }))}
              C={C}
            />
            <Divider C={C} />
            <ProfileField
              icon="layers"
              label="Industry"
              value={form.industry}
              editing={editing}
              placeholder="e.g. Technology"
              onChangeText={(v) => setForm((p) => ({ ...p, industry: v }))}
              C={C}
            />
            <Divider C={C} />
            <ProfileField
              icon="map-pin"
              label="Location"
              value={form.location}
              editing={editing}
              placeholder="City, State"
              onChangeText={(v) => setForm((p) => ({ ...p, location: v }))}
              C={C}
            />
            <Divider C={C} />
            <ProfileField
              icon="globe"
              label="Website"
              value={form.website}
              editing={editing}
              placeholder="yourcompany.com"
              onChangeText={(v) => setForm((p) => ({ ...p, website: v }))}
              C={C}
            />
            <Divider C={C} />
            <ProfileField
              icon="file-text"
              label="Description"
              value={form.description}
              editing={editing}
              placeholder="What does your company do?"
              onChangeText={(v) => setForm((p) => ({ ...p, description: v }))}
              multiline
              C={C}
            />
          </View>
        </View>

        <View style={[styles.section, { paddingHorizontal: 20 }]}>
          <Pressable
            style={({ pressed }) => [
              styles.logoutBtn,
              { borderColor: C.danger, opacity: pressed ? 0.8 : 1 },
            ]}
            onPress={handleLogout}
          >
            <Feather name="log-out" size={16} color={C.danger} />
            <Text style={[styles.logoutText, { color: C.danger, fontFamily: "Inter_500Medium" }]}>
              Sign Out
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Divider({ C }: { C: any }) {
  return <View style={{ height: 1, backgroundColor: C.border, marginLeft: 44 }} />;
}

function ProfileField({
  icon,
  label,
  value,
  editing,
  placeholder,
  onChangeText,
  multiline,
  C,
}: {
  icon: string;
  label: string;
  value: string;
  editing: boolean;
  placeholder: string;
  onChangeText: (v: string) => void;
  multiline?: boolean;
  C: any;
}) {
  return (
    <View style={styles.profileField}>
      <View style={[styles.fieldIcon, { backgroundColor: C.surfaceSecondary }]}>
        <Feather name={icon as any} size={14} color={C.textSecondary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.fieldLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
          {label}
        </Text>
        {editing ? (
          <TextInput
            style={[
              styles.fieldInput,
              { color: C.text, fontFamily: "Inter_400Regular" },
              multiline && { minHeight: 60, textAlignVertical: "top" },
            ]}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={C.textTertiary}
            multiline={multiline}
          />
        ) : (
          <Text
            style={[
              styles.fieldValue,
              { color: value ? C.text : C.textTertiary, fontFamily: "Inter_400Regular" },
            ]}
          >
            {value || placeholder}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topSection: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 14,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pageTitle: {
    fontSize: 28,
    letterSpacing: -0.5,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  editBtnText: {
    fontSize: 13,
  },
  avatarSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 14,
    padding: 14,
  },
  bigAvatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  bigAvatarText: {
    fontSize: 24,
  },
  nameInput: {
    fontSize: 17,
    borderBottomWidth: 1,
    paddingBottom: 2,
  },
  userName: {
    fontSize: 17,
  },
  userEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  completeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  completeBannerText: {
    fontSize: 13,
    flex: 1,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  statItem: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statNum: {
    fontSize: 22,
    letterSpacing: -0.5,
  },
  statLbl: {
    fontSize: 11,
    textAlign: "center",
  },
  section: {
    marginTop: 24,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 14,
    overflow: "hidden",
  },
  profileField: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 16,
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
  fieldValue: {
    fontSize: 14,
    lineHeight: 20,
  },
  fieldInput: {
    fontSize: 14,
    lineHeight: 20,
    padding: 0,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  logoutText: {
    fontSize: 15,
  },
});
