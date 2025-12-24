'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth, initiateEmailSignIn, initiateAnonymousSignIn } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Flame, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';


export default function Auth() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);


  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningIn(true);
    initiateEmailSignIn(auth, email, password);
  };
  
  const handleAnonymousSignIn = async () => {
    setIsSigningIn(true);
    initiateAnonymousSignIn(auth);
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      setIsSigningIn(false);
      if (user) {
        router.push('/');
      }
    });
    const unsubscribeError = auth.onIdTokenChanged(null, (error: any) => {
        setIsSigningIn(false);
        toast({
            title: 'Authentication Error',
            description: error.message,
            variant: 'destructive',
        });
    });

    return () => {
        unsubscribe();
        unsubscribeError();
    }
  }, [auth, router, toast]);

  if (isUserLoading || user) {
    return (
        <div className="flex items-center justify-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <div className="flex items-center gap-2 mb-6">
            <Flame className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">FirePath</h1>
        </div>
        <p className="text-muted-foreground mb-8">Your journey to financial independence starts now.</p>
      <Tabs defaultValue="anon" className="w-full max-w-sm">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="anon">Guest Access</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
        </TabsList>
        <TabsContent value="anon">
          <Card>
            <CardHeader>
              <CardTitle>Guest Access</CardTitle>
              <CardDescription>
                Sign in anonymously to try out the app. Your data will be stored locally.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button onClick={handleAnonymousSignIn} className="w-full" disabled={isSigningIn}>
                {isSigningIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Sign In Anonymously
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="email">
          <form onSubmit={handleEmailSignIn}>
            <Card>
              <CardHeader>
                <CardTitle>Sign In with Email</CardTitle>
                <CardDescription>
                  Enter your email and password below to access your account.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isSigningIn}>
                  {isSigningIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Sign In
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>
      </Tabs>
      <p className="text-xs text-center text-muted-foreground mt-8">
        Don&apos;t have an account? An account will be created for you automatically <br /> when you sign in with email for the first time.
      </p>
    </div>
  );
}
