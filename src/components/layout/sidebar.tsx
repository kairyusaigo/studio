
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Flame, LayoutDashboard, Wallet, HelpCircle, Rss, Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/assets', label: 'Assets', icon: Landmark },
  { href: '/balance-tracking', label: 'Balance Tracking', icon: Wallet },
  { href: '/faq', label: 'FAQ', icon: HelpCircle },
  { href: '/blog', label: 'Blog', icon: Rss },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col gap-4 border-r bg-background p-4">
      <Link href="/" className="flex items-center gap-2 px-2">
        <Flame className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">FirePath</h1>
      </Link>
      <nav className="flex flex-col gap-1">
        <TooltipProvider>
          {navItems.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    {
                      'bg-muted text-primary': pathname === item.href,
                    }
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{item.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </nav>
    </aside>
  );
}
