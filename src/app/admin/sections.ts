// Shared by the server page and the client dashboard, so this file must not be "use client".
import { Bell, ChartColumn, Flag, LayoutDashboard, Megaphone, MessagesSquare, Newspaper, Send, Settings, UserCheck, Users } from "lucide-react";

export const sections = [["overview", "Overview", LayoutDashboard], ["users", "Users", Users], ["accounts", "Accounts", UserCheck], ["chats", "Live Chats", MessagesSquare], ["reports", "Reports", Flag], ["sponsors", "Sponsors", Megaphone], ["notifications", "Push Notifications", Send], ["blog", "Blog", Newspaper], ["announcements", "Announcements", Bell], ["analytics", "Analytics", ChartColumn], ["settings", "Settings", Settings]] as const;
