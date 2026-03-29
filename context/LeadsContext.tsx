import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

export type LeadStatus = "New" | "Contacted" | "Interested" | "Closed";

export interface Lead {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  linkedin: string;
  website: string;
  industry: string;
  location: string;
  companySize: string;
  status: LeadStatus;
  tags: string[];
  notes: string;
  savedAt: string;
  updatedAt: string;
  isDiscovered?: boolean;
}

export interface DiscoveredLead {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  linkedin: string;
  website: string;
  industry: string;
  location: string;
  companySize: string;
  description: string;
}

interface LeadsContextValue {
  leads: Lead[];
  isLoading: boolean;
  addLead: (lead: Omit<Lead, "id" | "savedAt" | "updatedAt">) => Promise<Lead>;
  updateLead: (id: string, updates: Partial<Lead>) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  getLead: (id: string) => Lead | undefined;
  saveLead: (discovered: DiscoveredLead) => Promise<Lead>;
  exportToCSV: () => string;
  activityFeed: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: "added" | "updated" | "status_changed";
  leadName: string;
  detail: string;
  timestamp: string;
}

const LeadsContext = createContext<LeadsContextValue | null>(null);

const LEADS_KEY = "leadflow_leads";
const ACTIVITY_KEY = "leadflow_activity";

export function LeadsProvider({ children }: { children: ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [leadsRaw, activityRaw] = await Promise.all([
          AsyncStorage.getItem(LEADS_KEY),
          AsyncStorage.getItem(ACTIVITY_KEY),
        ]);
        if (leadsRaw) setLeads(JSON.parse(leadsRaw));
        if (activityRaw) setActivityFeed(JSON.parse(activityRaw));
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const persistLeads = async (updated: Lead[]) => {
    await AsyncStorage.setItem(LEADS_KEY, JSON.stringify(updated));
  };

  const addActivity = useCallback(
    async (item: Omit<ActivityItem, "id" | "timestamp">) => {
      const newItem: ActivityItem = {
        ...item,
        id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
        timestamp: new Date().toISOString(),
      };
      setActivityFeed((prev) => {
        const updated = [newItem, ...prev].slice(0, 50);
        AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const addLead = useCallback(
    async (lead: Omit<Lead, "id" | "savedAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const newLead: Lead = {
        ...lead,
        id: Date.now().toString() + Math.random().toString(36).slice(2, 9),
        savedAt: now,
        updatedAt: now,
      };
      setLeads((prev) => {
        const updated = [newLead, ...prev];
        persistLeads(updated);
        return updated;
      });
      await addActivity({
        type: "added",
        leadName: lead.companyName,
        detail: `New lead added - ${lead.industry || "Unknown industry"}`,
      });
      return newLead;
    },
    [addActivity]
  );

  const updateLead = useCallback(
    async (id: string, updates: Partial<Lead>) => {
      let leadName = "";
      setLeads((prev) => {
        const updated = prev.map((l) => {
          if (l.id === id) {
            leadName = l.companyName;
            return { ...l, ...updates, updatedAt: new Date().toISOString() };
          }
          return l;
        });
        persistLeads(updated);
        return updated;
      });
      if (updates.status) {
        await addActivity({
          type: "status_changed",
          leadName,
          detail: `Status changed to ${updates.status}`,
        });
      } else {
        await addActivity({
          type: "updated",
          leadName,
          detail: "Lead details updated",
        });
      }
    },
    [addActivity]
  );

  const deleteLead = useCallback(async (id: string) => {
    setLeads((prev) => {
      const updated = prev.filter((l) => l.id !== id);
      persistLeads(updated);
      return updated;
    });
  }, []);

  const getLead = useCallback(
    (id: string) => leads.find((l) => l.id === id),
    [leads]
  );

  const saveLead = useCallback(
    async (discovered: DiscoveredLead) => {
      return addLead({
        companyName: discovered.companyName,
        contactPerson: discovered.contactPerson,
        email: discovered.email,
        phone: discovered.phone,
        linkedin: discovered.linkedin,
        website: discovered.website,
        industry: discovered.industry,
        location: discovered.location,
        companySize: discovered.companySize,
        status: "New",
        tags: [],
        notes: "",
        isDiscovered: true,
      });
    },
    [addLead]
  );

  const exportToCSV = useCallback(() => {
    const headers = [
      "Company Name",
      "Contact Person",
      "Email",
      "Phone",
      "LinkedIn",
      "Website",
      "Industry",
      "Location",
      "Company Size",
      "Status",
      "Tags",
      "Notes",
      "Saved At",
    ];
    const rows = leads.map((l) => [
      `"${l.companyName}"`,
      `"${l.contactPerson}"`,
      `"${l.email}"`,
      `"${l.phone}"`,
      `"${l.linkedin}"`,
      `"${l.website}"`,
      `"${l.industry}"`,
      `"${l.location}"`,
      `"${l.companySize}"`,
      `"${l.status}"`,
      `"${l.tags.join(", ")}"`,
      `"${l.notes.replace(/"/g, '""')}"`,
      `"${l.savedAt}"`,
    ]);
    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }, [leads]);

  const value = useMemo(
    () => ({
      leads,
      isLoading,
      addLead,
      updateLead,
      deleteLead,
      getLead,
      saveLead,
      exportToCSV,
      activityFeed,
    }),
    [leads, isLoading, addLead, updateLead, deleteLead, getLead, saveLead, exportToCSV, activityFeed]
  );

  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>;
}

export function useLeads() {
  const ctx = useContext(LeadsContext);
  if (!ctx) throw new Error("useLeads must be used within LeadsProvider");
  return ctx;
}
