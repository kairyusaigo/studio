'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth, initiateEmailSignIn, initiateEmailSignUp, initiateGoogleSignIn, initiatePasswordReset } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Flame, Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
        <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
        />
        <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
        />
        <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
        />
        <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
        />
    </svg>
);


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
  
  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningIn(true);
    initiateEmailSignIn(auth, email, password);
  };
  
  const handleEmailSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningIn(true);
    initiateEmailSignUp(auth, email, password);
  }

  const handleGoogleSignIn = () => {
    setIsSigningIn(true);
    initiateGoogleSignIn(auth);
  }

  const handlePasswordReset = () => {
    if (!email) {
        toast({
            title: 'Email required',
            description: 'Please enter your email address to reset your password.',
            variant: 'destructive',
        });
        return;
    }
    initiatePasswordReset(auth, email);
    toast({
        title: 'Password Reset Email Sent',
        description: `If an account exists for ${email}, a password reset link has been sent.`,
    });
  }

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      setIsSigningIn(false);
      if (user) {
        router.push('/');
      }
    }, (error) => {
        setIsSigningIn(false);
        if (error.code === 'auth/operation-not-allowed') {
            toast({
                title: 'Authentication Method Not Enabled',
                description: 'Please enable this sign-in method in your Firebase console.',
                variant: 'destructive',
            });
        } else {
            toast({
                title: 'Authentication Error',
                description: error.message,
                variant: 'destructive',
            });
        }
    });

    return () => {
        unsubscribe();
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <div className="w-full max-w-sm">
             <Button variant="ghost" onClick={() => router.push('/')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
        </div>
        <div className="flex items-center gap-2 mb-6">
            <Flame className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">FirePath</h1>
        </div>
        <p className="text-muted-foreground mb-8 text-center">Your journey to financial independence starts here.</p>
        <div className="w-full max-w-sm space-y-4">
           <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isSigningIn}>
              {isSigningIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon />}
              Sign In with Google
            </Button>
            <div className="flex items-center">
              <Separator className="flex-1" />
              <span className="px-4 text-xs text-muted-foreground">OR</span>
              <Separator className="flex-1" />
            </div>
           <form>
            <Card>
              <CardHeader>
                <CardTitle>Email & Password</CardTitle>
                <CardDescription>
                  Sign in or create an account with your email.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <div className='flex justify-between items-center'>
                    <Label htmlFor="password">Password</Label>
                    <Button type="button" variant="link" className="h-auto p-0 text-xs" onClick={handlePasswordReset}>
                        Forgot Password?
                    </Button>
                  </div>
                  <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-2">
                <Button type="submit" onClick={handleEmailSignIn} className="w-full" disabled={isSigningIn}>
                  {isSigningIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Sign In
                </Button>
                <Button type="button" onClick={handleEmailSignUp} variant="secondary" className="w-full" disabled={isSigningIn}>
                  Create Account
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
    </div>
  );
}
