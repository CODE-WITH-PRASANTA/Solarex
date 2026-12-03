
import {
  LayoutDashboard,
  Users,
  Settings,
  FileText,
  Briefcase,
  MessageSquare,
  UserCircle,
  Sun,
  Building2,
} from "lucide-react";

export const menuSections = [
  {
    label: "MAIN MENU",
    title: "MAIN MENU",
    items: [
      {
        label: "Dashboard",
        title: "Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "MANAGEMENT",
    title: "MANAGEMENT",
    items: [
      {
        label: "Residential",
        title: "Residential",
        path: "/admin/residential",
        icon: Sun,
      },
      {
        label: "Commercial",
        title: "Commercial",
        path: "/admin/commercial",
        icon: Building2,
      },
      {
        label: "Packages",
        title: "Packages",
        path: "/admin/packages",
        icon: Briefcase,
      },
      {
        label: "Enquiries",
        title: "Enquiries",
        path: "/admin/enquiries",
        icon: MessageSquare,
      },
      {
        label: "Users",
        title: "Users",
        path: "/admin/users",
        icon: Users,
      },
    ],
  },
  {
    label: "GENERAL",
    title: "GENERAL",
    items: [
      {
        label: "Reports",
        title: "Reports",
        path: "/admin/reports",
        icon: FileText,
      },
      {
        label: "Profile",
        title: "Profile",
        path: "/admin/profile",
        icon: UserCircle,
      },
      {
        label: "Settings",
        title: "Settings",
        path: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

export const adminMenu = menuSections;

export const flatRoutes = menuSections.flatMap(
  (section) => section.items
);

export const findRoute = (pathname) => {
  return flatRoutes.find((item) => item.path === pathname);
};

export const prettify = (text = "") =>
  text.replace(/[-_]/g, " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
