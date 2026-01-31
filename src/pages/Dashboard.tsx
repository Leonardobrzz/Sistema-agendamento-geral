import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { format, startOfWeek, addDays, isToday, isSameDay, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar, Clock, Users, TrendingUp, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  notes: string | null;
  client_id: string;
  service_id: string;
  client_name?: string;
  service_name?: string;
  service_duration?: number;
}

interface Stats {
  today: number;
  week: number;
  pending: number;
  clients: number;
}

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const { isProvider, loading: roleLoading } = useUserRole();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<Stats>({ today: 0, week: 0, pending: 0, clients: 0 });
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 0 }));
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?mode=login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && isProvider) {
      fetchAppointments();
      fetchStats();
    } else if (user && !isProvider && !roleLoading) {
      navigate('/my-appointments');
    }
  }, [user, isProvider, roleLoading, currentWeekStart]);

  const fetchAppointments = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const weekEnd = addDays(currentWeekStart, 6);
      
      const { data, error } = await supabase
        .from('appointments')
        .select('id, appointment_date, start_time, end_time, status, notes, client_id, service_id')
        .eq('provider_id', user.id)
        .gte('appointment_date', format(currentWeekStart, 'yyyy-MM-dd'))
        .lte('appointment_date', format(weekEnd, 'yyyy-MM-dd'))
        .order('appointment_date', { ascending: true })
        .order('start_time', { ascending: true });

      if (error) throw error;
      
      // Fetch related data separately
      if (data && data.length > 0) {
        const clientIds = [...new Set(data.map(a => a.client_id))];
        const serviceIds = [...new Set(data.map(a => a.service_id))];
        
        const [profilesRes, servicesRes] = await Promise.all([
          supabase.from('profiles').select('user_id, full_name').in('user_id', clientIds),
          supabase.from('services').select('id, name, duration_minutes').in('id', serviceIds)
        ]);
        
        const profilesMap = new Map(profilesRes.data?.map(p => [p.user_id, p.full_name]) || []);
        const servicesMap = new Map(servicesRes.data?.map(s => [s.id, { name: s.name, duration: s.duration_minutes }]) || []);
        
        const enrichedData: Appointment[] = data.map(apt => ({
          ...apt,
          client_name: profilesMap.get(apt.client_id) || 'Cliente',
          service_name: servicesMap.get(apt.service_id)?.name || 'Serviço',
          service_duration: servicesMap.get(apt.service_id)?.duration || 30,
        }));
        
        setAppointments(enrichedData);
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!user) return;
    
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const weekEnd = format(addDays(currentWeekStart, 6), 'yyyy-MM-dd');
      const weekStart = format(currentWeekStart, 'yyyy-MM-dd');

      // Today's appointments
      const { count: todayCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', user.id)
        .eq('appointment_date', today)
        .neq('status', 'cancelled');

      // Week's appointments
      const { count: weekCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', user.id)
        .gte('appointment_date', weekStart)
        .lte('appointment_date', weekEnd)
        .neq('status', 'cancelled');

      // Pending appointments
      const { count: pendingCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', user.id)
        .eq('status', 'pending');

      // Unique clients
      const { data: clientsData } = await supabase
        .from('appointments')
        .select('client_id')
        .eq('provider_id', user.id);

      const uniqueClients = new Set(clientsData?.map(a => a.client_id)).size;

      setStats({
        today: todayCount || 0,
        week: weekCount || 0,
        pending: pendingCount || 0,
        clients: uniqueClients,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));

  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter(apt => 
      isSameDay(parseISO(apt.appointment_date), date)
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-primary/10 text-primary border-primary/30';
      case 'pending': return 'bg-accent/10 text-accent-foreground border-accent/30';
      case 'cancelled': return 'bg-destructive/10 text-destructive border-destructive/30';
      case 'completed': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmado';
      case 'pending': return 'Pendente';
      case 'cancelled': return 'Cancelado';
      case 'completed': return 'Concluído';
      default: return status;
    }
  };

  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-48 mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-soft border-0">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.today}</p>
                  <p className="text-sm text-muted-foreground">Hoje</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft border-0">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.week}</p>
                  <p className="text-sm text-muted-foreground">Semana</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft border-0">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.pending}</p>
                  <p className="text-sm text-muted-foreground">Pendentes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft border-0">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                  <Users className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.clients}</p>
                  <p className="text-sm text-muted-foreground">Clientes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Week Calendar */}
        <Card className="shadow-soft border-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display">Agenda Semanal</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentWeekStart(addDays(currentWeekStart, -7))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium min-w-[180px] text-center">
                {format(currentWeekStart, "d 'de' MMMM", { locale: ptBR })} -{' '}
                {format(addDays(currentWeekStart, 6), "d 'de' MMMM", { locale: ptBR })}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentWeekStart(addDays(currentWeekStart, 7))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {weekDays.map((day) => {
                const dayAppointments = getAppointmentsForDate(day);
                const isSelected = isSameDay(day, selectedDate);
                
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => setSelectedDate(day)}
                    className={`p-3 rounded-xl text-center transition-all ${
                      isSelected
                        ? 'bg-primary text-primary-foreground shadow-medium'
                        : isToday(day)
                        ? 'bg-accent/20 border-2 border-accent'
                        : 'bg-muted/50 hover:bg-muted'
                    }`}
                  >
                    <p className="text-xs font-medium uppercase opacity-70">
                      {format(day, 'EEE', { locale: ptBR })}
                    </p>
                    <p className="text-lg font-bold">{format(day, 'd')}</p>
                    {dayAppointments.length > 0 && (
                      <p className={`text-xs mt-1 ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        {dayAppointments.length} agend.
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Day Appointments */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">
                  {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
                </h3>
                <Button variant="outline" size="sm" onClick={() => navigate('/services')}>
                  <Plus className="h-4 w-4 mr-1" />
                  Gerenciar Serviços
                </Button>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : getAppointmentsForDate(selectedDate).length > 0 ? (
                <div className="space-y-3">
                  {getAppointmentsForDate(selectedDate).map((apt) => (
                    <div
                      key={apt.id}
                      className={`p-4 rounded-xl border ${getStatusColor(apt.status)} transition-all hover:shadow-soft`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{apt.client_name || 'Cliente'}</p>
                          <p className="text-sm opacity-80">{apt.service_name || 'Serviço'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            {apt.start_time.slice(0, 5)} - {apt.end_time.slice(0, 5)}
                          </p>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-background/50">
                            {getStatusLabel(apt.status)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum agendamento para este dia</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Dashboard;
