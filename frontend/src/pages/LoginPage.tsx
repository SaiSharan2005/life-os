import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/auth';
import { Terminal, Command, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { cn } from '../lib/utils';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuthStore();

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await authApi.login(email, password);
      if (response.data) {
        login(response.data.user, response.data.access_token);
        setIsLoading(false);
        navigate('/');
      } else {
        throw new Error('No data received');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid credentials or server unreachable.';
      setError(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
      {/* Ambient background blobs */}
      <div className="absolute top-[-15%] left-[-5%] w-[45%] h-[45%] bg-primary/15 blur-[130px] rounded-full pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] right-[20%] w-[25%] h-[25%] bg-violet-500/8 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-[400px] px-6 z-10">
        {/* Logo area */}
        <div className="mb-8 text-center">
          <div className={cn(
            'w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5',
            'bg-gradient-to-br from-primary/20 to-blue-500/10 border border-primary/20',
            'shadow-xl shadow-primary/10 glow-sm'
          )}>
            <Command className="text-primary" size={30} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground mb-1.5">System Access</h1>
          <p className="text-muted-foreground text-sm">Sign in to your Personal Operating System</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl shadow-2xl overflow-hidden">
          <form onSubmit={handleLogin} className="p-7 space-y-5">
            
            {error && (
              <div className={cn(
                'flex items-start gap-2.5 bg-destructive/10 border border-destructive/25',
                'text-destructive text-sm px-4 py-3 rounded-lg'
              )}>
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Email Address
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary/40 border-border/60 h-11 focus-visible:ring-primary/50 transition-all"
                  placeholder="admin@pos.local"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Password
                </Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-secondary/40 border-border/60 h-11 focus-visible:ring-primary/50 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className={cn(
                'w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground',
                'font-medium text-sm gap-2 transition-all shadow-lg shadow-primary/25',
                'disabled:opacity-70 group mt-1'
              )}
            >
              {isLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Initialize Session
                  <ArrowRight size={17} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </Button>
          </form>
          
          <div className="bg-secondary/20 border-t border-border/40 px-7 py-3.5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Terminal size={13} />
            <span>POS System Terminal · Secure Connection</span>
          </div>
        </div>
      </div>
    </div>
  );
};


