"use client"

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  Flame,
  Bot,
  User,
  LogOut,
  Settings,
  Sidebar as SidebarIcon,
  LogIn,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PlaceHolderImages } from '@/lib/placeholder-images'
import SavingsSuggestions from './savings-suggestions'
import { useSidebar, SidebarTrigger } from '@/components/ui/sidebar'
import { useUser, useAuth } from '@/firebase'
import { useRouter } from 'next/navigation'

export default function Header() {
  const userAvatar = PlaceHolderImages.find(p => p.id === "user-avatar");
  const { isMobile, setOpen } = useSidebar();
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    auth.signOut();
  }

  const handleLogin = () => {
    router.push('/login');
  }

  const getInitials = (email: string | null | undefined) => {
    if (!email) return "U";
    return email.substring(0, 2).toUpperCase();
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
      <div className="flex items-center gap-2">
        {mounted && isMobile && (
          <SidebarTrigger />
        )}
        {!isMobile && (
            <div onClick={() => setOpen(true)} className="p-2 cursor-pointer">
                <SidebarIcon />
            </div>
        )}
        <Flame className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">FirePath</h1>
      </div>

      <div className="flex w-full items-center justify-end gap-4">
        <SavingsSuggestions>
          <Button variant="outline" size="sm">
            <Bot className="mr-2 h-4 w-4" />
            AI Suggestions
          </Button>
        </SavingsSuggestions>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  {user?.photoURL ? (
                    <AvatarImage src={user.photoURL} alt="User Avatar" />
                  ) : userAvatar && (
                    <AvatarImage src={userAvatar.imageUrl} alt="User Avatar" data-ai-hint={userAvatar.imageHint} />
                  )}
                  <AvatarFallback>{getInitials(user?.email)}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.isAnonymous ? 'Anonymous User' : (user?.displayName || 'User')}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email || 'No email provided'}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button onClick={handleLogin} size="sm">
            <LogIn className="mr-2 h-4 w-4" />
            Sign In
          </Button>
        )}
      </div>
    </header>
  )
}
