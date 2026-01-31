import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { Calendar, LogOut, Menu, User, X } from 'lucide-react';
import { useState } from 'react';

export const Header = () => {
  const { user, signOut } = useAuth();
  const { isProvider } = useUserRole();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-glass border-b border-border/50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-gradient-primary flex items-center justify-center">
            <Calendar className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-semibold text-foreground">AgendaPro</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {user ? (
            <>
              {isProvider ? (
                <>
                  <Link to="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/services" className="text-muted-foreground hover:text-foreground transition-colors">
                    Serviços
                  </Link>
                  <Link to="/schedule" className="text-muted-foreground hover:text-foreground transition-colors">
                    Horários
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/book" className="text-muted-foreground hover:text-foreground transition-colors">
                    Agendar
                  </Link>
                  <Link to="/my-appointments" className="text-muted-foreground hover:text-foreground transition-colors">
                    Meus Agendamentos
                  </Link>
                </>
              )}
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
                  <User className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleSignOut}>
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to="/auth?mode=login" className="text-muted-foreground hover:text-foreground transition-colors">
                Entrar
              </Link>
              <Button variant="hero" onClick={() => navigate('/auth?mode=signup')}>
                Começar Grátis
              </Button>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-card border-b border-border shadow-medium animate-fade-in">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
            {user ? (
              <>
                {isProvider ? (
                  <>
                    <Link to="/dashboard" className="py-2 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                      Dashboard
                    </Link>
                    <Link to="/services" className="py-2 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                      Serviços
                    </Link>
                    <Link to="/schedule" className="py-2 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                      Horários
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/book" className="py-2 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                      Agendar
                    </Link>
                    <Link to="/my-appointments" className="py-2 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                      Meus Agendamentos
                    </Link>
                  </>
                )}
                <Button variant="outline" className="justify-start" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Link to="/auth?mode=login" className="py-2 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                  Entrar
                </Link>
                <Button variant="hero" onClick={() => { navigate('/auth?mode=signup'); setMobileMenuOpen(false); }}>
                  Começar Grátis
                </Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
