import { Link, useLocation } from "wouter";
import { Home, Workflow, Edit, Image, Bot, Download, User } from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Page Flow", href: "/flow-editor", icon: Workflow },
  { name: "Page Editor", href: "/page-editor", icon: Edit },
  { name: "Media Library", href: "/media-library", icon: Image },
  { name: "AI Generator", href: "/ai-generator", icon: Bot },
  { name: "Export Site", href: "/export", icon: Download },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-slate-200 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900 font-inter">AI Site Builder</h1>
        <p className="text-sm text-slate-500 mt-1">v2.5</p>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <a className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive 
                  ? 'text-primary bg-primary/10' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}>
                <Icon className="mr-3 h-4 w-4" />
                {item.name}
              </a>
            </Link>
          );
        })}
      </nav>
      
      {/* Footer */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <User className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">Admin User</p>
            <p className="text-xs text-slate-500">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
