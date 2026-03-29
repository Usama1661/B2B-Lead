import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  useColorScheme,
  Linking,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useLeads, DiscoveredLead } from "@/context/LeadsContext";

export default function DiscoverDetailScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { saveLead, leads } = useLeads();
  const { data } = useLocalSearchParams<{ data: string }>();

  let item: DiscoveredLead | null = null;
  try {
    item = JSON.parse(data);
  } catch {}

  if (!item) {
    return (
      <View style={{ flex: 1, backgroundColor: C.background, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: C.textSecondary }}>Not found.</Text>
      </View>
    );
  }

  const isSaved = leads.some((l) => l.companyName === item!.companyName);

  const handleSave = async () => {
    if (isSaved) return;
    await saveLead(item!);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const openLink = (url: string) => {
    if (!url) return;
    const full = url.startsWith("http") ? url : `https://${url}`;
    Linking.openURL(full).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.navBar, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={[styles.closeBtn, { backgroundColor: C.surface }]}>
          <Feather name="x" size={16} color={C.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: C.text, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
          Company Details
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        <View style={styles.heroSection}>
          <View style={[styles.heroAvatar, { backgroundColor: C.accentBg }]}>
            <Text style={[styles.heroAvatarText, { color: C.accent, fontFamily: "Inter_700Bold" }]}>
              {item.companyName.charAt(0)}
            </Text>
          </View>
          <Text style={[styles.heroCompany, { color: C.text, fontFamily: "Inter_700Bold" }]}>
            {item.companyName}
          </Text>
          <Text style={[styles.heroDesc, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
            {item.description}
          </Text>

          <View style={styles.metaRow}>
            <View style={[styles.metaPill, { backgroundColor: C.surfaceSecondary }]}>
              <Feather name="briefcase" size={11} color={C.textSecondary} />
              <Text style={[styles.metaPillText, { color: C.textSecondary, fontFamily: "Inter_500Medium" }]}>
                {item.industry}
              </Text>
            </View>
            <View style={[styles.metaPill, { backgroundColor: C.surfaceSecondary }]}>
              <Feather name="map-pin" size={11} color={C.textSecondary} />
              <Text style={[styles.metaPillText, { color: C.textSecondary, fontFamily: "Inter_500Medium" }]}>
                {item.location}
              </Text>
            </View>
            <View style={[styles.metaPill, { backgroundColor: C.surfaceSecondary }]}>
              <Feather name="users" size={11} color={C.textSecondary} />
              <Text style={[styles.metaPillText, { color: C.textSecondary, fontFamily: "Inter_500Medium" }]}>
                {item.companySize}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.section, { paddingHorizontal: 20 }]}>
          <Text style={[styles.sectionTitle, { color: C.textTertiary, fontFamily: "Inter_500Medium" }]}>
            CONTACT PERSON
          </Text>
          <View style={[styles.card, { backgroundColor: C.surface }]}>
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: C.surfaceSecondary }]}>
                <Feather name="user" size={14} color={C.textSecondary} />
              </View>
              <View>
                <Text style={[styles.infoLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                  Name
                </Text>
                <Text style={[styles.infoValue, { color: C.text, fontFamily: "Inter_500Medium" }]}>
                  {item.contactPerson}
                </Text>
              </View>
            </View>

            <View style={{ height: 1, backgroundColor: C.border, marginLeft: 54 }} />

            <Pressable style={styles.infoRow} onPress={() => Linking.openURL(`mailto:${item!.email}`).catch(() => {})}>
              <View style={[styles.infoIcon, { backgroundColor: C.surfaceSecondary }]}>
                <Feather name="mail" size={14} color={C.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                  Email
                </Text>
                <Text style={[styles.infoValue, { color: C.accent, fontFamily: "Inter_400Regular" }]}>
                  {item.email}
                </Text>
              </View>
              <Feather name="external-link" size={12} color={C.textTertiary} />
            </Pressable>

            <View style={{ height: 1, backgroundColor: C.border, marginLeft: 54 }} />

            <Pressable style={styles.infoRow} onPress={() => Linking.openURL(`tel:${item!.phone}`).catch(() => {})}>
              <View style={[styles.infoIcon, { backgroundColor: C.surfaceSecondary }]}>
                <Feather name="phone" size={14} color={C.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                  Phone
                </Text>
                <Text style={[styles.infoValue, { color: C.accent, fontFamily: "Inter_400Regular" }]}>
                  {item.phone}
                </Text>
              </View>
              <Feather name="external-link" size={12} color={C.textTertiary} />
            </Pressable>

            <View style={{ height: 1, backgroundColor: C.border, marginLeft: 54 }} />

            <Pressable style={styles.infoRow} onPress={() => openLink(item!.linkedin)}>
              <View style={[styles.infoIcon, { backgroundColor: C.surfaceSecondary }]}>
                <Feather name="linkedin" size={14} color={C.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                  LinkedIn
                </Text>
                <Text style={[styles.infoValue, { color: C.accent, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
                  {item.linkedin}
                </Text>
              </View>
              <Feather name="external-link" size={12} color={C.textTertiary} />
            </Pressable>

            <View style={{ height: 1, backgroundColor: C.border, marginLeft: 54 }} />

            <Pressable style={styles.infoRow} onPress={() => openLink(item!.website)}>
              <View style={[styles.infoIcon, { backgroundColor: C.surfaceSecondary }]}>
                <Feather name="globe" size={14} color={C.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoLabel, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                  Website
                </Text>
                <Text style={[styles.infoValue, { color: C.accent, fontFamily: "Inter_400Regular" }]}>
                  {item.website}
                </Text>
              </View>
              <Feather name="external-link" size={12} color={C.textTertiary} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.saveSection, { paddingHorizontal: 20 }]}>
          <Pressable
            style={({ pressed }) => [
              styles.saveLeadBtn,
              {
                backgroundColor: isSaved ? C.accentBg : C.accent,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            onPress={handleSave}
            disabled={isSaved}
          >
            <Feather
              name={isSaved ? "check" : "bookmark"}
              size={18}
              color={isSaved ? C.accent : "#fff"}
            />
            <Text
              style={[
                styles.saveLeadText,
                { color: isSaved ? C.accent : "#fff", fontFamily: "Inter_600SemiBold" },
              ]}
            >
              {isSaved ? "Saved to Leads" : "Save to Leads"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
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
    fontSize: 16,
    textAlign: "center",
  },
  heroSection: {
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 24,
    gap: 10,
  },
  heroAvatar: {
    width: 80,
    height: 80,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroAvatarText: {
    fontSize: 34,
  },
  heroCompany: {
    fontSize: 22,
    letterSpacing: -0.3,
    textAlign: "center",
  },
  heroDesc: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  metaPillText: {
    fontSize: 12,
  },
  section: {
    paddingTop: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 14,
    overflow: "hidden",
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
  saveSection: {
    paddingTop: 24,
  },
  saveLeadBtn: {
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  saveLeadText: {
    fontSize: 16,
  },
});
