import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface BottomNavProps {
  onNavigate: (path: string) => void;
}

export function BottomNav({ onNavigate }: BottomNavProps) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: "fas fa-home", label: "Home" },
    { path: "/medications", icon: "fas fa-pills", label: "Medications" },
    { path: "/history", icon: "fas fa-history", label: "History" },
    { path: "/settings", icon: "fas fa-cog", label: "Settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200">
      <div className="grid grid-cols-4">
        {navItems.map(({ path, icon, label }) => (
          <button
            key={path}
            onClick={() => onNavigate(path)}
            className={cn(
              "flex flex-col items-center py-3",
              location === path ? "text-ios-blue" : "text-ios-gray"
            )}
            data-testid={`nav-${label.toLowerCase()}`}
          >
            <i className={`${icon} text-lg mb-1`}></i>
            <span className="text-xs">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
