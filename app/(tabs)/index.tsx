import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useLeads, LeadStatus } from "@/context/LeadsContext";
import Animated, { FadeInDown } from "react-native-reanimated";

const STATUS_COLORS: Record<LeadStatus, { dot: string; bg: string; label: string }> = {
  New: { dot: "#3B82F6", bg: "#DBEAFE", label: "New" },
  Contacted: { dot: "#F59E0B", bg: "#FEF3C7", label: "Contacted" },
  Interested: { dot: "#10B981", bg: "#D1FAE5", label: "Interested" },
  Closed: { dot: "#6366F1", bg: "#EDE9FE", label: "Closed" },
};

function StatCard({
  icon,
  label,
  value,
  color,
  bg,
  delay,
}: {
  icon: string;
  label: string;
  value: string | number;
  color: string;
  bg: string;
  delay: number;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;

  return (
    <Animated.View entering={FadeInDown.delay(delay).springify()} style={styles.statCardWrapper}>
      <View style={[styles.statCard, { backgroundColor: C.surface, shadowColor: C.cardShadow }]}>
        <View style={[styles.statIconBg, { backgroundColor: bg }]}>
          <Feather name={icon as any} size={18} color={color} />
        </View>
        <Text style={[styles.statValue, { color: C.text, fontFamily: "Inter_700Bold" }]}>
          {value}
        </Text>
        <Text numberOfLines={1} style={[styles.statLabel, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
          {label}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { leads, activityFeed } = useLeads();

  const stats = useMemo(() => {
    const total = leads.length;
    const byStatus = leads.reduce(
      (acc, l) => {
        acc[l.status] = (acc[l.status] || 0) + 1;
        return acc;
      },
      {} as Record<LeadStatus, number>
    );
    return { total, byStatus };
  }, [leads]);

  const recentActivity = activityFeed.slice(0, 5);

  const timeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const firstName = user?.name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.background }}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View style={[styles.topSection, { paddingTop: insets.top + 16 }]}>
        <View style={styles.greetRow}>
          <View>
            <Text style={[styles.greetSub, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
              {greeting},
            </Text>
            <Text style={[styles.greetName, { color: C.text, fontFamily: "Inter_700Bold" }]}>
              {firstName}
            </Text>
          </View>
          <Pressable
            style={[styles.addBtn, { backgroundColor: C.accent }]}
            onPress={() => router.push("/lead-form")}
          >
            <Feather name="plus" size={20} color="#fff" />
          </Pressable>
        </View>

        <View style={[styles.summaryBanner, { backgroundColor: C.accent }]}>
          <View>
            <Text style={[styles.bannerTitle, { fontFamily: "Inter_700Bold" }]}>
              {stats.total} Total Leads
            </Text>
            <Text style={[styles.bannerSub, { fontFamily: "Inter_400Regular" }]}>
              {(stats.byStatus["Interested"] || 0) + (stats.byStatus["Contacted"] || 0)} in active pipeline
            </Text>
          </View>
          <Ionicons name="trending-up" size={36} color="rgba(255,255,255,0.4)" />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: C.text, fontFamily: "Inter_600SemiBold" }]}>
          Pipeline Overview
        </Text>
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatCard
              icon="user-plus"
              label="New"
              value={stats.byStatus["New"] || 0}
              color={C.statusNew}
              bg={C.statusNewBg}
              delay={0}
            />
            <StatCard
              icon="send"
              label="Contacted"
              value={stats.byStatus["Contacted"] || 0}
              color={C.statusContacted}
              bg={C.statusContactedBg}
              delay={60}
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              icon="star"
              label="Interested"
              value={stats.byStatus["Interested"] || 0}
              color={C.statusInterested}
              bg={C.statusInterestedBg}
              delay={120}
            />
            <StatCard
              icon="check-circle"
              label="Closed"
              value={stats.byStatus["Closed"] || 0}
              color={C.statusClosed}
              bg={C.statusClosedBg}
              delay={180}
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: C.text, fontFamily: "Inter_600SemiBold" }]}>
            Pipeline Status
          </Text>
          <Pressable onPress={() => router.push("/(tabs)/leads")}>
            <Text style={[styles.seeAll, { color: C.accent, fontFamily: "Inter_500Medium" }]}>
              See all
            </Text>
          </Pressable>
        </View>
        <View style={[styles.pipelineCard, { backgroundColor: C.surface }]}>
          {(["New", "Contacted", "Interested", "Closed"] as LeadStatus[]).map((status) => {
            const count = stats.byStatus[status] || 0;
            const total = stats.total || 1;
            const pct = (count / total) * 100;
            const sc = STATUS_COLORS[status];
            return (
              <View key={status} style={styles.pipelineRow}>
                <View style={styles.pipelineLeft}>
                  <View style={[styles.pipelineDot, { backgroundColor: isDark ? sc.dot : sc.dot }]} />
                  <Text style={[styles.pipelineLabel, { color: C.text, fontFamily: "Inter_500Medium" }]}>
                    {status}
                  </Text>
                </View>
                <View style={styles.pipelineBarContainer}>
                  <View
                    style={[
                      styles.pipelineBar,
                      { width: `${pct}%`, backgroundColor: isDark ? sc.dot : sc.dot },
                    ]}
                  />
                </View>
                <Text style={[styles.pipelineCount, { color: C.textSecondary, fontFamily: "Inter_600SemiBold" }]}>
                  {count}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: C.text, fontFamily: "Inter_600SemiBold" }]}>
          Recent Activity
        </Text>
        <View style={[styles.activityCard, { backgroundColor: C.surface }]}>
          {recentActivity.length === 0 ? (
            <View style={styles.emptyActivity}>
              <Feather name="activity" size={28} color={C.textTertiary} />
              <Text style={[styles.emptyText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                No activity yet. Add your first lead!
              </Text>
            </View>
          ) : (
            recentActivity.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.activityItem,
                  index < recentActivity.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: C.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.activityDot,
                    {
                      backgroundColor:
                        item.type === "added"
                          ? C.statusNew
                          : item.type === "status_changed"
                          ? C.statusInterested
                          : C.statusContacted,
                    },
                  ]}
                />
                <View style={styles.activityContent}>
                  <Text style={[styles.activityLeadName, { color: C.text, fontFamily: "Inter_600SemiBold" }]}>
                    {item.leadName}
                  </Text>
                  <Text style={[styles.activityDetail, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
                    {item.detail}
                  </Text>
                </View>
                <Text style={[styles.activityTime, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
                  {timeAgo(item.timestamp)}
                </Text>
              </View>
            ))
          )}
        </View>
      </View>

      <View style={styles.section}>
        <View style={[styles.quickActions, { backgroundColor: C.surface }]}>
          <Pressable
            style={[styles.quickAction, { borderRightWidth: 1, borderRightColor: C.border }]}
            onPress={() => router.push("/(tabs)/discover")}
          >
            <Feather name="search" size={20} color={C.accent} />
            <Text style={[styles.quickActionText, { color: C.text, fontFamily: "Inter_500Medium" }]}>
              Discover
            </Text>
          </Pressable>
          <Pressable
            style={styles.quickAction}
            onPress={() => router.push("/lead-form")}
          >
            <Feather name="user-plus" size={20} color={C.accent} />
            <Text style={[styles.quickActionText, { color: C.text, fontFamily: "Inter_500Medium" }]}>
              Add Lead
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topSection: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  greetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greetSub: {
    fontSize: 14,
    marginBottom: 2,
  },
  greetName: {
    fontSize: 26,
    letterSpacing: -0.5,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryBanner: {
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bannerTitle: {
    fontSize: 22,
    color: "#fff",
    letterSpacing: -0.3,
  },
  bannerSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 13,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "column",
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCardWrapper: {
    flex: 1,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    gap: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: 28,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 12,
    marginTop: -4,
  },
  pipelineCard: {
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },
  pipelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pipelineLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: 90,
  },
  pipelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pipelineLabel: {
    fontSize: 13,
  },
  pipelineBarContainer: {
    flex: 1,
    height: 6,
    backgroundColor: "rgba(100,116,139,0.15)",
    borderRadius: 3,
    overflow: "hidden",
  },
  pipelineBar: {
    height: 6,
    borderRadius: 3,
    minWidth: 4,
  },
  pipelineCount: {
    fontSize: 13,
    width: 24,
    textAlign: "right",
  },
  activityCard: {
    borderRadius: 14,
    overflow: "hidden",
  },
  emptyActivity: {
    alignItems: "center",
    padding: 32,
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  activityContent: {
    flex: 1,
    gap: 2,
  },
  activityLeadName: {
    fontSize: 13,
  },
  activityDetail: {
    fontSize: 12,
  },
  activityTime: {
    fontSize: 11,
  },
  quickActions: {
    borderRadius: 14,
    flexDirection: "row",
    overflow: "hidden",
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 18,
    gap: 8,
  },
  quickActionText: {
    fontSize: 13,
  },
});
