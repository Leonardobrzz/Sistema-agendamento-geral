import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/layout/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { format, parseISO, isPast, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar, Clock, MapPin, X, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  notes: string | null;
  provider_id: string;
  service_id: string;
  provider_name?: string;
  service_name?: string;
  service_price?: number | null;
  service_duration?: number;
}

const MyAppointments = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?mode=login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchAppointments();
    }
  }, [user]);

  const fetchAppointments = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('id, appointment_date, start_time, end_time, status, notes, provider_id, service_id')
        .eq('client_id', user.id)
        .order('appointment_date', { ascending: true })
        .order('start_time', { ascending: true });

      if (error) throw error;
      
      // Fetch related data separately
      if (data && data.length > 0) {
        const providerIds = [...new Set(data.map(a => a.provider_id))];
        const serviceIds = [...new Set(data.map(a => a.service_id))];
        
        const [profilesRes, servicesRes] = await Promise.all([
          supabase.from('profiles').select('user_id, full_name').in('user_id', providerIds),
          supabase.from('services').select('id, name, price, duration_minutes').in('id', serviceIds)
        ]);
        
        const profilesMap = new Map(profilesRes.data?.map(p => [p.user_id, p.full_name]) || []);
        const servicesMap = new Map(servicesRes.data?.map(s => [s.id, { name: s.name, price: s.price, duration: s.duration_minutes }]) || []);
        
        const enrichedData: Appointment[] = data.map(apt => ({
          ...apt,
          provider_name: profilesMap.get(apt.provider_id) || 'Profissional',
          service_name: servicesMap.get(apt.service_id)?.name || 'Serviço',
          service_price: servicesMap.get(apt.service_id)?.price,
          service_duration: servicesMap.get(apt.service_id)?.duration || 30,
        }));
        
        setAppointments(enrichedData);
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', id);

      if (error) throw error;
      toast.success('Agendamento cancelado');
      fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      toast.error('Erro ao cancelar agendamento');
    } finally {
      setCancellingId(null);
      setConfirmCancelId(null);
    }
  };

  const upcomingAppointments = appointments.filter(
    apt => !isPast(parseISO(apt.appointment_date)) && apt.status !== 'cancelled' && apt.status !== 'completed'
  );
  const pastAppointments = appointments.filter(
    apt => isPast(parseISO(apt.appointment_date)) || apt.status === 'cancelled' || apt.status === 'completed'
  );

  const getStatusBadge = (status: string, date: string) => {
    if (status === 'cancelled') {
      return <span className="px-2 py-1 text-xs rounded-full bg-destructive/10 text-destructive">Cancelado</span>;
    }
    if (status === 'completed') {
      return <span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">Concluído</span>;
    }
    if (isToday(parseISO(date))) {
      return <span className="px-2 py-1 text-xs rounded-full bg-accent/20 text-accent-foreground font-medium">Hoje</span>;
    }
    if (status === 'confirmed') {
      return <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">Confirmado</span>;
    }
    return <span className="px-2 py-1 text-xs rounded-full bg-accent/10 text-accent-foreground">Pendente</span>;
  };

  const AppointmentCard = ({ apt, showCancel = false }: { apt: Appointment; showCancel?: boolean }) => (
    <Card className="shadow-soft border-0 overflow-hidden">
      <CardContent className="p-0">
        <div className="flex">
          <div className="w-24 bg-gradient-primary text-primary-foreground p-4 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold">{format(parseISO(apt.appointment_date), 'd')}</span>
            <span className="text-sm uppercase">{format(parseISO(apt.appointment_date), 'MMM', { locale: ptBR })}</span>
          </div>
          <div className="flex-1 p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{apt.service_name || 'Serviço'}</h3>
                <p className="text-sm text-muted-foreground">{apt.provider_name || 'Profissional'}</p>
              </div>
              {getStatusBadge(apt.status, apt.appointment_date)}
            </div>
            <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {apt.start_time.slice(0, 5)}
              </div>
              {apt.service_duration && (
                <span>{apt.service_duration} min</span>
              )}
              {apt.service_price && (
                <span className="font-medium text-foreground">
                  R$ {apt.service_price.toFixed(2)}
                </span>
              )}
            </div>
            {showCancel && apt.status !== 'cancelled' && (
              <div className="mt-4 flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmCancelId(apt.id)}
                  disabled={cancellingId === apt.id}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  {cancellingId === apt.id ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                  ) : (
                    <X className="h-4 w-4 mr-1" />
                  )}
                  Cancelar
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Meus Agendamentos</h1>
            <p className="text-muted-foreground">Acompanhe seus compromissos</p>
          </div>

          <Button variant="hero" onClick={() => navigate('/book')}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Agendamento
          </Button>
        </div>

        <Tabs defaultValue="upcoming">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming">
              Próximos ({upcomingAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="past">
              Histórico ({pastAppointments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            {upcomingAppointments.length === 0 ? (
              <Card className="shadow-soft border-0">
                <CardContent className="py-16 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold mb-2">Nenhum agendamento próximo</h3>
                  <p className="text-muted-foreground mb-6">
                    Que tal agendar um novo serviço?
                  </p>
                  <Button variant="hero" onClick={() => navigate('/book')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Agendar agora
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((apt) => (
                  <AppointmentCard key={apt.id} apt={apt} showCancel />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past">
            {pastAppointments.length === 0 ? (
              <Card className="shadow-soft border-0">
                <CardContent className="py-16 text-center">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold mb-2">Nenhum histórico</h3>
                  <p className="text-muted-foreground">
                    Seus agendamentos passados aparecerão aqui
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {pastAppointments.map((apt) => (
                  <AppointmentCard key={apt.id} apt={apt} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <AlertDialog open={!!confirmCancelId} onOpenChange={() => setConfirmCancelId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar agendamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O horário será liberado para outros clientes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmCancelId && handleCancel(confirmCancelId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Cancelar agendamento
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyAppointments;
