import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  useColorScheme,
  Alert,
  Share,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useLeads, Lead, LeadStatus } from "@/context/LeadsContext";
import Animated, { FadeInDown } from "react-native-reanimated";

const STATUS_CONFIG: Record<
  LeadStatus,
  { color: string; bgKey: keyof typeof Colors.light; colorKey: keyof typeof Colors.light; label: string }
> = {
  New: { color: "#3B82F6", bgKey: "statusNewBg", colorKey: "statusNew", label: "New" },
  Contacted: { color: "#F59E0B", bgKey: "statusContactedBg", colorKey: "statusContacted", label: "Contacted" },
  Interested: { color: "#10B981", bgKey: "statusInterestedBg", colorKey: "statusInterested", label: "Interested" },
  Closed: { color: "#6366F1", bgKey: "statusClosedBg", colorKey: "statusClosed", label: "Closed" },
};

const STATUSES: LeadStatus[] = ["New", "Contacted", "Interested", "Closed"];

function LeadCard({
  lead,
  onPress,
  onDelete,
  index,
}: {
  lead: Lead;
  onPress: () => void;
  onDelete: () => void;
  index: number;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const sc = STATUS_CONFIG[lead.status];

  return (
    <Animated.View entering={FadeInDown.delay(index * 40).springify()}>
      <Pressable
        style={({ pressed }) => [
          styles.leadCard,
          { backgroundColor: C.surface, opacity: pressed ? 0.95 : 1 },
        ]}
        onPress={onPress}
        onLongPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          Alert.alert("Delete Lead", `Remove ${lead.companyName} from your leads?`, [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: onDelete },
          ]);
        }}
      >
        <View style={styles.leadTop}>
          <View style={[styles.leadAvatar, { backgroundColor: C.accentBg }]}>
            <Text style={[styles.avatarChar, { color: C.accent, fontFamily: "Inter_700Bold" }]}>
              {lead.companyName.charAt(0)}
            </Text>
          </View>
          <View style={styles.leadInfo}>
            <Text style={[styles.leadCompany, { color: C.text, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
              {lead.companyName}
            </Text>
            <Text style={[styles.leadContact, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
              {lead.contactPerson || lead.industry || "—"}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: C[sc.bgKey] as string },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: C[sc.colorKey] as string, fontFamily: "Inter_500Medium" },
              ]}
            >
              {sc.label}
            </Text>
          </View>
        </View>

        <View style={styles.leadMeta}>
          {lead.industry ? (
            <View style={styles.metaItem}>
              <Feather name="briefcase" size={11} color={C.textTertiary} />
              <Text style={[styles.metaText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                {lead.industry}
              </Text>
            </View>
          ) : null}
          {lead.location ? (
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={11} color={C.textTertiary} />
              <Text style={[styles.metaText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                {lead.location}
              </Text>
            </View>
          ) : null}
          {lead.tags.length > 0 ? (
            <View style={styles.metaItem}>
              <Feather name="tag" size={11} color={C.textTertiary} />
              <Text style={[styles.metaText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                {lead.tags[0]}{lead.tags.length > 1 ? ` +${lead.tags.length - 1}` : ""}
              </Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function LeadsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { leads, deleteLead, exportToCSV } = useLeads();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "All">("All");

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return leads.filter((l) => {
      const matchStatus = statusFilter === "All" || l.status === statusFilter;
      const matchQuery =
        !q ||
        l.companyName.toLowerCase().includes(q) ||
        l.contactPerson.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [leads, query, statusFilter]);

  const handleExport = async () => {
    const csv = exportToCSV();
    try {
      await Share.share({ message: csv, title: "LeadFlow Export" });
    } catch {}
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.headerTitle, { color: C.text, fontFamily: "Inter_700Bold" }]}>
              Leads
            </Text>
            <Text style={[styles.headerSub, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
              {filtered.length} of {leads.length} leads
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              style={[styles.iconBtn, { backgroundColor: C.surface, borderColor: C.border }]}
              onPress={handleExport}
            >
              <Feather name="download" size={16} color={C.textSecondary} />
            </Pressable>
            <Pressable
              style={[styles.addBtn, { backgroundColor: C.accent }]}
              onPress={() => router.push("/lead-form")}
            >
              <Feather name="plus" size={18} color="#fff" />
            </Pressable>
          </View>
        </View>

        <View style={[styles.searchBar, { backgroundColor: C.surface, borderColor: C.border }]}>
          <Feather name="search" size={16} color={C.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: C.text, fontFamily: "Inter_400Regular" }]}
            placeholder="Search leads..."
            placeholderTextColor={C.textTertiary}
            value={query}
            onChangeText={setQuery}
          />
          {query ? (
            <Pressable onPress={() => setQuery("")}>
              <Feather name="x" size={14} color={C.textTertiary} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.statusTabs}>
          {(["All", ...STATUSES] as const).map((s) => {
            const isSelected = statusFilter === s;
            return (
              <Pressable
                key={s}
                style={[
                  styles.statusTab,
                  isSelected
                    ? { backgroundColor: C.accent }
                    : { backgroundColor: C.surface, borderColor: C.border, borderWidth: 1 },
                ]}
                onPress={() => setStatusFilter(s)}
              >
                <Text
                  style={[
                    styles.statusTabText,
                    { color: isSelected ? "#fff" : C.textSecondary, fontFamily: "Inter_500Medium" },
                  ]}
                >
                  {s}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <LeadCard
            lead={item}
            index={index}
            onPress={() =>
              router.push({ pathname: "/lead/[id]", params: { id: item.id } })
            }
            onDelete={() => deleteLead(item.id)}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="users" size={36} color={C.textTertiary} />
            <Text style={[styles.emptyTitle, { color: C.text, fontFamily: "Inter_600SemiBold" }]}>
              {leads.length === 0 ? "No leads yet" : "No results"}
            </Text>
            <Text style={[styles.emptyText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
              {leads.length === 0
                ? "Discover leads or add them manually"
                : "Try adjusting your search or filters"}
            </Text>
            {leads.length === 0 && (
              <Pressable
                style={[styles.emptyBtn, { backgroundColor: C.accent }]}
                onPress={() => router.push("/lead-form")}
              >
                <Text style={[styles.emptyBtnText, { fontFamily: "Inter_600SemiBold" }]}>
                  Add First Lead
                </Text>
              </Pressable>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 28,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  statusTabs: {
    flexDirection: "row",
    gap: 8,
  },
  statusTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusTabText: {
    fontSize: 12,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 100,
    gap: 10,
  },
  leadCard: {
    borderRadius: 14,
    padding: 14,
    gap: 10,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  leadTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  leadAvatar: {
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarChar: {
    fontSize: 18,
  },
  leadInfo: {
    flex: 1,
    gap: 2,
  },
  leadCompany: {
    fontSize: 15,
  },
  leadContact: {
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
  },
  leadMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 11,
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 70,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
  },
  emptyBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyBtnText: {
    color: "#fff",
    fontSize: 14,
  },
});
