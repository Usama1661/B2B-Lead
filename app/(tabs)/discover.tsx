import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useLeads, DiscoveredLead } from "@/context/LeadsContext";

const SAMPLE_LEADS: DiscoveredLead[] = [
  { id: "d1", companyName: "TechNova Solutions", contactPerson: "Sarah Chen", email: "sarah@technova.io", phone: "+1 415 555 0101", linkedin: "linkedin.com/in/sarahchen", website: "technova.io", industry: "Technology", location: "San Francisco, CA", companySize: "51-200", description: "Enterprise SaaS platform for workflow automation" },
  { id: "d2", companyName: "GrowthPath Analytics", contactPerson: "Marcus Rivera", email: "m.rivera@growthpath.com", phone: "+1 312 555 0192", linkedin: "linkedin.com/in/mrivera", website: "growthpath.com", industry: "Analytics", location: "Chicago, IL", companySize: "11-50", description: "Data analytics and business intelligence firm" },
  { id: "d3", companyName: "CloudBridge Corp", contactPerson: "Emma Williams", email: "ewilliams@cloudbridge.co", phone: "+1 206 555 0148", linkedin: "linkedin.com/in/emmaw", website: "cloudbridge.co", industry: "Technology", location: "Seattle, WA", companySize: "201-500", description: "Cloud infrastructure and DevOps services" },
  { id: "d4", companyName: "FinEdge Partners", contactPerson: "David Kim", email: "dkim@finedge.com", phone: "+1 212 555 0173", linkedin: "linkedin.com/in/davidkim", website: "finedge.com", industry: "Finance", location: "New York, NY", companySize: "11-50", description: "B2B fintech solutions for SMBs" },
  { id: "d5", companyName: "MarketPulse Inc", contactPerson: "Lisa Johnson", email: "lisa@marketpulse.io", phone: "+1 617 555 0134", linkedin: "linkedin.com/in/lisaj", website: "marketpulse.io", industry: "Marketing", location: "Boston, MA", companySize: "51-200", description: "AI-driven market research and insights" },
  { id: "d6", companyName: "Nexus Supply Chain", contactPerson: "Robert Brown", email: "r.brown@nexussupply.com", phone: "+1 713 555 0167", linkedin: "linkedin.com/in/rbrown", website: "nexussupply.com", industry: "Logistics", location: "Houston, TX", companySize: "201-500", description: "End-to-end supply chain management" },
  { id: "d7", companyName: "HealthTech Dynamics", contactPerson: "Jennifer Lee", email: "jlee@healthtechdyn.com", phone: "+1 858 555 0189", linkedin: "linkedin.com/in/jlee", website: "healthtechdyn.com", industry: "Healthcare", location: "San Diego, CA", companySize: "51-200", description: "Digital health platform for clinics" },
  { id: "d8", companyName: "Apex Manufacturing", contactPerson: "Tom Walker", email: "t.walker@apexmfg.com", phone: "+1 313 555 0156", linkedin: "linkedin.com/in/tomwalker", website: "apexmfg.com", industry: "Manufacturing", location: "Detroit, MI", companySize: "500+", description: "Precision manufacturing solutions" },
  { id: "d9", companyName: "DataStream Labs", contactPerson: "Priya Patel", email: "priya@datastreamlabs.io", phone: "+1 512 555 0122", linkedin: "linkedin.com/in/priyap", website: "datastreamlabs.io", industry: "Technology", location: "Austin, TX", companySize: "11-50", description: "Real-time data streaming infrastructure" },
  { id: "d10", companyName: "BrandForge Agency", contactPerson: "Alex Thompson", email: "alex@brandforge.co", phone: "+1 305 555 0145", linkedin: "linkedin.com/in/alexthompson", website: "brandforge.co", industry: "Marketing", location: "Miami, FL", companySize: "11-50", description: "B2B brand strategy and content marketing" },
  { id: "d11", companyName: "SecureNet Systems", contactPerson: "Chris Davis", email: "cdavis@securenet.com", phone: "+1 703 555 0177", linkedin: "linkedin.com/in/chrisdavis", website: "securenet.com", industry: "Technology", location: "Washington, DC", companySize: "51-200", description: "Cybersecurity solutions for enterprises" },
  { id: "d12", companyName: "PropTech Ventures", contactPerson: "Amanda Foster", email: "afoster@proptechv.com", phone: "+1 602 555 0163", linkedin: "linkedin.com/in/amandaf", website: "proptechv.com", industry: "Real Estate", location: "Phoenix, AZ", companySize: "11-50", description: "Commercial real estate technology platform" },
];

const INDUSTRIES = ["All", "Technology", "Analytics", "Finance", "Marketing", "Healthcare", "Logistics", "Manufacturing", "Real Estate"];
const SIZES = ["All", "1-10", "11-50", "51-200", "201-500", "500+"];
const LOCATIONS = ["All", "San Francisco, CA", "New York, NY", "Chicago, IL", "Seattle, WA", "Austin, TX", "Boston, MA", "Miami, FL"];

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: C.accent, borderColor: C.accent }
          : { backgroundColor: C.surface, borderColor: C.border },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: selected ? "#fff" : C.textSecondary, fontFamily: "Inter_500Medium" },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function DiscoverCard({
  item,
  isSaved,
  onSave,
  onPress,
}: {
  item: DiscoveredLead;
  isSaved: boolean;
  onSave: () => void;
  onPress: () => void;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.discoverCard,
        { backgroundColor: C.surface, opacity: pressed ? 0.95 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={styles.cardTop}>
        <View
          style={[
            styles.companyAvatar,
            { backgroundColor: C.accentBg },
          ]}
        >
          <Text style={[styles.avatarText, { color: C.accent, fontFamily: "Inter_700Bold" }]}>
            {item.companyName.charAt(0)}
          </Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardCompany, { color: C.text, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
            {item.companyName}
          </Text>
          <Text style={[styles.cardContact, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
            {item.contactPerson}
          </Text>
        </View>
        <Pressable
          onPress={onSave}
          style={[
            styles.saveBtn,
            { backgroundColor: isSaved ? C.accentBg : C.surfaceSecondary },
          ]}
        >
          <Feather
            name={isSaved ? "check" : "bookmark"}
            size={14}
            color={isSaved ? C.accent : C.textSecondary}
          />
        </Pressable>
      </View>

      <Text style={[styles.cardDesc, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.cardMeta}>
        <View style={styles.metaItem}>
          <Feather name="briefcase" size={11} color={C.textTertiary} />
          <Text style={[styles.metaText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
            {item.industry}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="map-pin" size={11} color={C.textTertiary} />
          <Text style={[styles.metaText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
            {item.location}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="users" size={11} color={C.textTertiary} />
          <Text style={[styles.metaText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
            {item.companySize}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { leads, saveLead } = useLeads();

  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All");
  const [size, setSize] = useState("All");
  const [location, setLocation] = useState("All");
  const [activeFilter, setActiveFilter] = useState<"industry" | "size" | "location" | null>(null);

  const savedIds = useMemo(() => new Set(leads.map((l) => l.companyName)), [leads]);

  const filtered = useMemo(() => {
    return SAMPLE_LEADS.filter((l) => {
      const q = query.toLowerCase();
      const matchQuery =
        !q ||
        l.companyName.toLowerCase().includes(q) ||
        l.contactPerson.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q);
      const matchIndustry = industry === "All" || l.industry === industry;
      const matchSize = size === "All" || l.companySize === size;
      const matchLocation = location === "All" || l.location === location;
      return matchQuery && matchIndustry && matchSize && matchLocation;
    });
  }, [query, industry, size, location]);

  const handleSave = async (item: DiscoveredLead) => {
    if (savedIds.has(item.companyName)) return;
    await saveLead(item);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.headerTitle, { color: C.text, fontFamily: "Inter_700Bold" }]}>
          Discover
        </Text>
        <Text style={[styles.headerSub, { color: C.textSecondary, fontFamily: "Inter_400Regular" }]}>
          {filtered.length} companies found
        </Text>
        <View style={[styles.searchBar, { backgroundColor: C.surface, borderColor: C.border }]}>
          <Feather name="search" size={16} color={C.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: C.text, fontFamily: "Inter_400Regular" }]}
            placeholder="Search companies, contacts..."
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

        <View style={styles.filterTabs}>
          {(["industry", "size", "location"] as const).map((f) => (
            <Pressable
              key={f}
              style={[
                styles.filterTab,
                {
                  backgroundColor:
                    activeFilter === f ? C.accent : C.surface,
                  borderColor: activeFilter === f ? C.accent : C.border,
                },
              ]}
              onPress={() => setActiveFilter(activeFilter === f ? null : f)}
            >
              <Feather
                name={f === "industry" ? "briefcase" : f === "size" ? "users" : "map-pin"}
                size={12}
                color={activeFilter === f ? "#fff" : C.textSecondary}
              />
              <Text
                style={[
                  styles.filterTabText,
                  {
                    color: activeFilter === f ? "#fff" : C.textSecondary,
                    fontFamily: "Inter_500Medium",
                  },
                ]}
              >
                {f === "industry"
                  ? industry === "All"
                    ? "Industry"
                    : industry
                  : f === "size"
                  ? size === "All"
                    ? "Size"
                    : size
                  : location === "All"
                  ? "Location"
                  : location.split(",")[0]}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeFilter && (
          <View style={styles.filterOptions}>
            {(activeFilter === "industry"
              ? INDUSTRIES
              : activeFilter === "size"
              ? SIZES
              : LOCATIONS
            ).map((opt) => (
              <FilterChip
                key={opt}
                label={opt}
                selected={
                  activeFilter === "industry"
                    ? industry === opt
                    : activeFilter === "size"
                    ? size === opt
                    : location === opt
                }
                onPress={() => {
                  if (activeFilter === "industry") setIndustry(opt);
                  else if (activeFilter === "size") setSize(opt);
                  else setLocation(opt);
                  setActiveFilter(null);
                }}
              />
            ))}
          </View>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DiscoverCard
            item={item}
            isSaved={savedIds.has(item.companyName)}
            onSave={() => handleSave(item)}
            onPress={() =>
              router.push({
                pathname: "/discover-detail",
                params: { data: JSON.stringify(item) },
              })
            }
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="search" size={32} color={C.textTertiary} />
            <Text style={[styles.emptyTitle, { color: C.text, fontFamily: "Inter_600SemiBold" }]}>
              No results
            </Text>
            <Text style={[styles.emptyText, { color: C.textTertiary, fontFamily: "Inter_400Regular" }]}>
              Try adjusting your filters
            </Text>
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
  headerTitle: {
    fontSize: 28,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    marginTop: -4,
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
  filterTabs: {
    flexDirection: "row",
    gap: 8,
  },
  filterTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 12,
  },
  filterOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 100,
    gap: 12,
  },
  discoverCard: {
    borderRadius: 14,
    padding: 16,
    gap: 10,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  companyAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  cardCompany: {
    fontSize: 15,
  },
  cardContact: {
    fontSize: 12,
  },
  saveBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  cardMeta: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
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
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    marginTop: 4,
  },
  emptyText: {
    fontSize: 13,
  },
});
