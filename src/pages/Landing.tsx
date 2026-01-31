import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/layout/Header';
import { Calendar, Clock, Users, CheckCircle, ArrowRight, Sparkles, Shield, Smartphone } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Calendar,
      title: 'Agenda Inteligente',
      description: 'Visualize sua agenda diária e semanal com facilidade. Bloqueio automático evita conflitos.',
    },
    {
      icon: Clock,
      title: 'Horários Flexíveis',
      description: 'Configure seus horários de trabalho por dia da semana. Você no controle total.',
    },
    {
      icon: Users,
      title: 'Gestão de Clientes',
      description: 'Acompanhe histórico de agendamentos e mantenha relacionamento com seus clientes.',
    },
    {
      icon: Shield,
      title: 'Sem Conflitos',
      description: 'Sistema de bloqueio automático impede agendamentos sobrepostos.',
    },
    {
      icon: Smartphone,
      title: '100% Responsivo',
      description: 'Funciona perfeitamente em qualquer dispositivo, do celular ao desktop.',
    },
    {
      icon: Sparkles,
      title: 'Interface Moderna',
      description: 'Design clean e intuitivo que seus clientes vão adorar usar.',
    },
  ];

  const steps = [
    { number: '01', title: 'Crie sua conta', description: 'Cadastro rápido e gratuito em segundos.' },
    { number: '02', title: 'Configure seus serviços', description: 'Adicione os serviços que você oferece com preços e duração.' },
    { number: '03', title: 'Defina seus horários', description: 'Configure os dias e horários de atendimento.' },
    { number: '04', title: 'Receba agendamentos', description: 'Clientes agendam online, você gerencia tudo.' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 text-sm font-medium mb-6 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              Sistema de agendamento para pequenos negócios
            </div>
            
            <h1 className="text-4xl md:text-6xl font-display font-bold text-foreground mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              Organize sua agenda.{' '}
              <span className="text-gradient-primary">Encante seus clientes.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Barbearias, clínicas e salões usam o AgendaPro para gerenciar horários sem conflitos 
              e oferecer uma experiência de agendamento online perfeita.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <Button variant="hero" size="xl" onClick={() => navigate('/auth?mode=signup')}>
                Começar Grátis
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              <Button variant="heroOutline" size="xl" onClick={() => navigate('/auth?mode=login')}>
                Já tenho conta
              </Button>
            </div>

            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                Sem cartão de crédito
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                Setup em minutos
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                Suporte incluído
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              Tudo que você precisa para gerenciar sua agenda
            </h2>
            <p className="text-muted-foreground text-lg">
              Funcionalidades pensadas para simplificar seu dia a dia e impressionar seus clientes.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-medium transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-gradient-primary group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="h-6 w-6 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              Como funciona
            </h2>
            <p className="text-muted-foreground text-lg">
              Em 4 passos simples você estará recebendo agendamentos online.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={step.number} className="relative animate-fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/30 to-transparent" />
                )}
                <div className="text-5xl font-display font-bold text-primary/20 mb-4">{step.number}</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="relative rounded-3xl bg-gradient-primary p-8 md:p-16 text-center overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            </div>
            
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
                Pronto para transformar sua gestão de agenda?
              </h2>
              <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
                Junte-se a milhares de profissionais que já simplificaram seus agendamentos.
              </p>
              <Button
                variant="secondary"
                size="xl"
                onClick={() => navigate('/auth?mode=signup')}
                className="shadow-strong"
              >
                Criar conta gratuita
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Calendar className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-display font-semibold">AgendaPro</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 AgendaPro. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
