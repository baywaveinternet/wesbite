import React, { useMemo, useState } from "react";
import {
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity,
  View, TextInput, Platform
} from "react-native";

const C = {
  navy: "#083252", navy2: "#0B4266", aqua: "#20C7C6", ink: "#183448",
  muted: "#718394", bg: "#F3F7FA", white: "#FFFFFF", line: "#E4EDF2",
  pale: "#E9F8F7", green: "#16866B", amber: "#A86C16"
};

type Tab = "Overview" | "Customers" | "Billing" | "Support" | "Profile";

function Metric({ label, value, hint, icon }: { label: string; value: string; hint: string; icon: string }) {
  return <View style={s.metric}>
    <View style={s.metricTop}><Text style={s.metricLabel}>{label}</Text><View style={s.metricIcon}><Text style={s.metricIconText}>{icon}</Text></View></View>
    <Text style={s.metricValue}>{value}</Text><Text style={s.metricHint}>{hint}</Text>
  </View>;
}

function Action({ title, detail, icon, onPress }: { title: string; detail: string; icon: string; onPress: () => void }) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={s.action}>
    <View style={s.actionIcon}><Text style={s.actionIconText}>{icon}</Text></View>
    <View style={{ flex: 1 }}><Text style={s.actionTitle}>{title}</Text><Text style={s.actionDetail}>{detail}</Text></View>
    <Text style={s.chevron}>›</Text>
  </TouchableOpacity>;
}

export default function App() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [search, setSearch] = useState("");
  const tabs: Tab[] = ["Overview", "Customers", "Billing", "Support", "Profile"];
  const subtitle = useMemo(() => ({
    Overview: "Your business at a glance",
    Customers: "Manage Baywave customer accounts",
    Billing: "Invoices and EFT payment reviews",
    Support: "Customer requests and assistance",
    Profile: "Workspace and account settings"
  }[tab]), [tab]);

  const renderContent = () => {
    if (tab === "Overview") return <>
      <View style={s.welcome}><Text style={s.eyebrow}>BAYWAVE MASTER</Text><Text style={s.heading}>Good morning.</Text><Text style={s.subheading}>Here’s your business overview.</Text></View>
      <View style={s.metrics}>
        <Metric label="Active customers" value="0" hint="No accounts added yet" icon="♙" />
        <Metric label="Monthly revenue" value="R 0.00" hint="Recurring revenue" icon="R" />
        <Metric label="Outstanding" value="R 0.00" hint="Unpaid invoices" icon="▤" />
        <Metric label="To verify" value="0" hint="EFT claims awaiting review" icon="↗" />
      </View>
      <Text style={s.sectionTitle}>Quick actions</Text>
      <View style={s.panel}>
        <Action title="Add a customer" detail="Create a customer account" icon="＋" onPress={() => setTab("Customers")} />
        <Action title="Review payments" detail="Verify EFT proof of payment" icon="✓" onPress={() => setTab("Billing")} />
        <Action title="Open support" detail="View customer support requests" icon="✉" onPress={() => setTab("Support")} />
      </View>
      <View style={s.notice}><Text style={s.noticeTitle}>Your workspace is ready</Text><Text style={s.noticeText}>This is the first app preview. Connect the secure Baywave backend to load real customer and billing information.</Text></View>
    </>;
    if (tab === "Customers") return <>
      <Text style={s.sectionTitle}>Customers</Text>
      <Text style={s.body}>Customer accounts will appear here once the secure backend is connected.</Text>
      <TextInput value={search} onChangeText={setSearch} placeholder="Search customers" placeholderTextColor={C.muted} style={s.search} />
      <View style={s.empty}><Text style={s.emptyIcon}>♙</Text><Text style={s.emptyTitle}>No customers yet</Text><Text style={s.body}>Your customer directory will be available here.</Text></View>
    </>;
    if (tab === "Billing") return <>
      <Text style={s.sectionTitle}>Billing & payments</Text>
      <View style={s.panel}>
        <Action title="Invoices" detail="Monthly customer invoices" icon="▤" onPress={() => {}} />
        <Action title="EFT verification" detail="Review submitted payment claims" icon="✓" onPress={() => {}} />
        <Action title="Payment history" detail="Verified receipts and allocations" icon="↗" onPress={() => {}} />
      </View>
      <View style={s.empty}><Text style={s.emptyIcon}>R</Text><Text style={s.emptyTitle}>No billing records</Text><Text style={s.body}>Invoices and payments will show here after setup.</Text></View>
    </>;
    if (tab === "Support") return <>
      <Text style={s.sectionTitle}>Support centre</Text>
      <View style={s.panel}>
        <Action title="WhatsApp support" detail="Official Baywave Business channel" icon="◉" onPress={() => {}} />
        <Action title="Support tickets" detail="Customer queries and service issues" icon="✉" onPress={() => {}} />
      </View>
      <View style={s.notice}><Text style={s.noticeTitle}>WhatsApp integration planned</Text><Text style={s.noticeText}>The app will connect to the official Meta WhatsApp Cloud API after business verification, consent and webhook setup.</Text></View>
    </>;
    return <>
      <Text style={s.sectionTitle}>Profile & settings</Text>
      <View style={s.panel}>
        <Action title="Business profile" detail="Baywave Internet · South Africa" icon="⌂" onPress={() => {}} />
        <Action title="Staff access" detail="Roles and permissions" icon="♙" onPress={() => {}} />
        <Action title="App information" detail="Baywave Master · Version 0.1.0" icon="ⓘ" onPress={() => {}} />
      </View>
    </>;
  };

  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="light-content" backgroundColor={C.navy} />
    <View style={s.header}>
      <View style={s.brandMark}><Text style={s.brandMarkText}>B</Text></View>
      <View style={{ flex: 1 }}><Text style={s.brandName}>BAYWAVE</Text><Text style={s.brandSub}>MASTER</Text></View>
      <View style={s.status}><View style={s.statusDot} /><Text style={s.statusText}>PREVIEW</Text></View>
    </View>
    <ScrollView style={s.scroll} contentContainerStyle={s.content}>
      <Text style={s.pageLabel}>{tab.toUpperCase()}</Text>
      <Text style={s.pageSubtitle}>{subtitle}</Text>
      {renderContent()}
      <Text style={s.footer}>BAYWAVE INTERNET  ·  SOUTH AFRICA</Text>
    </ScrollView>
    <View style={s.nav}>{tabs.map((item, i) => <TouchableOpacity key={item} onPress={() => setTab(item)} style={s.navItem} accessibilityRole="button" accessibilityState={{ selected: tab === item }}>
      <Text style={[s.navIcon, tab === item && s.navIconActive]}>{["▦", "♙", "R", "✉", "⚙"][i]}</Text>
      <Text style={[s.navText, tab === item && s.navTextActive]}>{item}</Text>
    </TouchableOpacity>)}</View>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg, paddingTop: Platform.OS === "android" ? 0 : 0 },
  header: { backgroundColor: C.navy, paddingHorizontal: 20, paddingVertical: 15, flexDirection: "row", alignItems: "center", gap: 11 },
  brandMark: { width: 39, height: 39, borderRadius: 12, backgroundColor: C.aqua, alignItems: "center", justifyContent: "center" },
  brandMarkText: { color: C.navy, fontSize: 23, fontWeight: "900" },
  brandName: { color: C.white, fontSize: 14, fontWeight: "900", letterSpacing: 1.2 },
  brandSub: { color: "#A9C8D8", fontSize: 10, letterSpacing: 2 },
  status: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#155274", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.aqua },
  statusText: { color: "#D8F7F3", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  scroll: { flex: 1 }, content: { padding: 20, paddingBottom: 30 },
  pageLabel: { color: "#178B91", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, marginBottom: 4 },
  pageSubtitle: { color: C.muted, fontSize: 12, marginBottom: 22 },
  welcome: { marginBottom: 20 }, eyebrow: { color: "#178B91", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  heading: { color: C.navy, fontSize: 29, fontWeight: "800", letterSpacing: -0.7, marginTop: 5 },
  subheading: { color: C.muted, fontSize: 13, marginTop: 4 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 11 },
  metric: { width: "47%", flexGrow: 1, backgroundColor: C.white, borderColor: C.line, borderWidth: 1, borderRadius: 14, padding: 14, minHeight: 119 },
  metricTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  metricLabel: { color: C.muted, fontSize: 10, fontWeight: "600", flex: 1 },
  metricIcon: { width: 27, height: 27, borderRadius: 8, backgroundColor: C.pale, alignItems: "center", justifyContent: "center" },
  metricIconText: { color: "#07858A", fontSize: 13, fontWeight: "800" },
  metricValue: { color: C.navy, fontSize: 21, fontWeight: "800", marginTop: 13 },
  metricHint: { color: C.muted, fontSize: 9, marginTop: 3 },
  sectionTitle: { color: C.navy, fontSize: 17, fontWeight: "800", marginTop: 25, marginBottom: 12 },
  panel: { backgroundColor: C.white, borderColor: C.line, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14 },
  action: { flexDirection: "row", alignItems: "center", paddingVertical: 14, gap: 12, borderBottomWidth: 1, borderBottomColor: "#EEF3F6" },
  actionIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.pale, alignItems: "center", justifyContent: "center" },
  actionIconText: { color: "#07858A", fontSize: 17, fontWeight: "700" },
  actionTitle: { color: C.navy, fontSize: 12, fontWeight: "700" },
  actionDetail: { color: C.muted, fontSize: 10, marginTop: 3 },
  chevron: { color: "#9AAAB5", fontSize: 24, paddingHorizontal: 4 },
  notice: { backgroundColor: "#F0FBFA", borderColor: "#CCEFEB", borderWidth: 1, borderRadius: 12, padding: 15, marginTop: 17 },
  noticeTitle: { color: "#176E70", fontSize: 12, fontWeight: "800", marginBottom: 5 },
  noticeText: { color: "#326B70", fontSize: 11, lineHeight: 17 },
  body: { color: C.muted, fontSize: 12, lineHeight: 18 },
  search: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 13, paddingVertical: 12, marginTop: 15, color: C.ink },
  empty: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 25, alignItems: "center", marginTop: 15 },
  emptyIcon: { color: "#07858A", fontSize: 28, fontWeight: "700", marginBottom: 8 },
  emptyTitle: { color: C.navy, fontWeight: "800", fontSize: 14, marginBottom: 5 },
  footer: { textAlign: "center", color: "#9AAAB5", fontSize: 9, letterSpacing: 1.2, marginTop: 30, marginBottom: 10 },
  nav: { flexDirection: "row", backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 9, paddingBottom: Platform.OS === "android" ? 10 : 18, paddingHorizontal: 5 },
  navItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, paddingVertical: 3 },
  navIcon: { color: "#90A1AD", fontSize: 17, fontWeight: "700" },
  navIconActive: { color: "#07858A" },
  navText: { color: "#90A1AD", fontSize: 9, fontWeight: "600" },
  navTextActive: { color: C.navy, fontWeight: "800" }
});