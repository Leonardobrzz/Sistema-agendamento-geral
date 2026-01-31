import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { format, addDays, parseISO, isToday, isBefore, startOfDay, addMinutes, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar, Clock, ArrowRight, Check, Loader2, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

interface Provider {
  id: string;
  full_name: string;
}

interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number | null;
}

interface BusinessHour {
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

interface ExistingAppointment {
  start_time: string;
  end_time: string;
}

const Book = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  // Step management
  const [step, setStep] = useState(1);
  
  // Data
  const [providers, setProviders] = useState<Provider[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
  const [existingAppointments, setExistingAppointments] = useState<ExistingAppointment[]>([]);
  
  // Selections
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  
  // UI State
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dateRangeStart, setDateRangeStart] = useState(new Date());

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?mode=login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    fetchProviders();
  }, []);

  useEffect(() => {
    if (selectedProvider) {
      fetchServices(selectedProvider.id);
      fetchBusinessHours(selectedProvider.id);
    }
  }, [selectedProvider]);

  useEffect(() => {
    if (selectedProvider && selectedDate) {
      fetchExistingAppointments(selectedProvider.id, selectedDate);
    }
  }, [selectedProvider, selectedDate]);

  const fetchProviders = async () => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'provider');

      if (error) throw error;

      if (data && data.length > 0) {
        const providerIds = data.map(r => r.user_id);
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, full_name')
          .in('user_id', providerIds);

        if (profilesError) throw profilesError;
        
        setProviders(profiles?.map(p => ({ id: p.user_id, full_name: p.full_name })) || []);
      }
    } catch (error) {
      console.error('Error fetching providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async (providerId: string) => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('provider_id', providerId)
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const fetchBusinessHours = async (providerId: string) => {
    try {
      const { data, error } = await supabase
        .from('business_hours')
        .select('*')
        .eq('provider_id', providerId)
        .eq('is_active', true);

      if (error) throw error;
      setBusinessHours(data || []);
    } catch (error) {
      console.error('Error fetching business hours:', error);
    }
  };

  const fetchExistingAppointments = async (providerId: string, date: Date) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('start_time, end_time')
        .eq('provider_id', providerId)
        .eq('appointment_date', format(date, 'yyyy-MM-dd'))
        .neq('status', 'cancelled');

      if (error) throw error;
      setExistingAppointments(data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const getAvailableDates = () => {
    const dates: Date[] = [];
    for (let i = 0; i < 14; i++) {
      const date = addDays(dateRangeStart, i);
      const dayOfWeek = date.getDay();
      const hasHours = businessHours.some(h => h.day_of_week === dayOfWeek && h.is_active);
      
      if (hasHours && !isBefore(date, startOfDay(new Date()))) {
        dates.push(date);
      }
    }
    return dates;
  };

  const getAvailableTimeSlots = () => {
    if (!selectedDate || !selectedService) return [];

    const dayOfWeek = selectedDate.getDay();
    const hours = businessHours.find(h => h.day_of_week === dayOfWeek);
    if (!hours) return [];

    const slots: string[] = [];
    const startTime = parse(hours.start_time, 'HH:mm:ss', new Date());
    const endTime = parse(hours.end_time, 'HH:mm:ss', new Date());
    const duration = selectedService.duration_minutes;

    let currentSlot = startTime;
    
    while (addMinutes(currentSlot, duration) <= endTime) {
      const slotStr = format(currentSlot, 'HH:mm');
      const slotEnd = format(addMinutes(currentSlot, duration), 'HH:mm');
      
      // Check if slot overlaps with existing appointments
      const isOverlapping = existingAppointments.some(apt => {
        const aptStart = apt.start_time.slice(0, 5);
        const aptEnd = apt.end_time.slice(0, 5);
        return (slotStr < aptEnd && slotEnd > aptStart);
      });

      // Check if slot is in the past for today
      const isPastSlot = isToday(selectedDate) && 
        parse(slotStr, 'HH:mm', selectedDate) <= new Date();

      if (!isOverlapping && !isPastSlot) {
        slots.push(slotStr);
      }

      currentSlot = addMinutes(currentSlot, 30); // 30 min intervals
    }

    return slots;
  };

  const handleSubmit = async () => {
    if (!user || !selectedProvider || !selectedService || !selectedDate || !selectedTime) return;

    setSubmitting(true);

    try {
      const endTime = format(
        addMinutes(parse(selectedTime, 'HH:mm', new Date()), selectedService.duration_minutes),
        'HH:mm'
      );

      const { error } = await supabase
        .from('appointments')
        .insert({
          provider_id: selectedProvider.id,
          client_id: user.id,
          service_id: selectedService.id,
          appointment_date: format(selectedDate, 'yyyy-MM-dd'),
          start_time: selectedTime,
          end_time: endTime,
          notes: notes.trim() || null,
          status: 'pending',
        });

      if (error) throw error;

      toast.success('Agendamento realizado com sucesso!');
      navigate('/my-appointments');
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast.error('Erro ao criar agendamento');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-display font-semibold">Escolha o profissional</h2>
            {providers.length === 0 ? (
              <Card className="shadow-soft border-0">
                <CardContent className="py-12 text-center">
                  <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">Nenhum profissional disponível no momento</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-3">
                {providers.map((provider) => (
                  <button
                    key={provider.id}
                    onClick={() => {
                      setSelectedProvider(provider);
                      setStep(2);
                    }}
                    className="p-4 rounded-xl bg-card border border-border hover:border-primary hover:shadow-soft transition-all text-left flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center">
                        <span className="text-lg font-semibold text-primary-foreground">
                          {provider.full_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="font-medium">{provider.full_name}</span>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-display font-semibold">Escolha o serviço</h2>
            {services.length === 0 ? (
              <Card className="shadow-soft border-0">
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">Este profissional não possui serviços cadastrados</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-3">
                {services.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => {
                      setSelectedService(service);
                      setStep(3);
                    }}
                    className="p-4 rounded-xl bg-card border border-border hover:border-primary hover:shadow-soft transition-all text-left group"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-medium">{service.name}</h3>
                        {service.description && (
                          <p className="text-sm text-muted-foreground mt-1">{service.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {service.duration_minutes} min
                          </span>
                          {service.price && (
                            <span className="font-medium text-foreground">
                              R$ {service.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors mt-1" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 3:
        const availableDates = getAvailableDates();
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-display font-semibold">Escolha a data</h2>
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDateRangeStart(addDays(dateRangeStart, -7))}
                disabled={isBefore(dateRangeStart, new Date())}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium">
                {format(dateRangeStart, 'MMMM yyyy', { locale: ptBR })}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDateRangeStart(addDays(dateRangeStart, 7))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            
            {availableDates.length === 0 ? (
              <Card className="shadow-soft border-0">
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">Nenhuma data disponível neste período</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {availableDates.map((date) => (
                  <button
                    key={date.toISOString()}
                    onClick={() => {
                      setSelectedDate(date);
                      setSelectedTime(null);
                      setStep(4);
                    }}
                    className={`p-3 rounded-xl text-center transition-all ${
                      isToday(date)
                        ? 'bg-accent/20 border-2 border-accent hover:border-primary'
                        : 'bg-card border border-border hover:border-primary hover:shadow-soft'
                    }`}
                  >
                    <p className="text-xs font-medium uppercase text-muted-foreground">
                      {format(date, 'EEE', { locale: ptBR })}
                    </p>
                    <p className="text-lg font-bold">{format(date, 'd')}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 4:
        const timeSlots = getAvailableTimeSlots();
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-display font-semibold">Escolha o horário</h2>
            <p className="text-muted-foreground">
              {selectedDate && format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
            </p>
            
            {timeSlots.length === 0 ? (
              <Card className="shadow-soft border-0">
                <CardContent className="py-12 text-center">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">Nenhum horário disponível nesta data</p>
                  <Button variant="outline" className="mt-4" onClick={() => setStep(3)}>
                    Escolher outra data
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => {
                      setSelectedTime(time);
                      setStep(5);
                    }}
                    className="p-3 rounded-xl bg-card border border-border hover:border-primary hover:shadow-soft transition-all text-center font-medium"
                  >
                    {time}
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-display font-semibold">Confirmar agendamento</h2>
            
            <Card className="shadow-soft border-0">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center">
                    <span className="text-lg font-semibold text-primary-foreground">
                      {selectedProvider?.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{selectedProvider?.full_name}</p>
                    <p className="text-sm text-muted-foreground">{selectedService?.name}</p>
                  </div>
                </div>

                <div className="border-t pt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Data</p>
                    <p className="font-medium">
                      {selectedDate && format(selectedDate, "d 'de' MMMM", { locale: ptBR })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Horário</p>
                    <p className="font-medium">{selectedTime}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duração</p>
                    <p className="font-medium">{selectedService?.duration_minutes} minutos</p>
                  </div>
                  {selectedService?.price && (
                    <div>
                      <p className="text-sm text-muted-foreground">Valor</p>
                      <p className="font-medium">R$ {selectedService.price.toFixed(2)}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Label htmlFor="notes">Observações (opcional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Alguma informação adicional..."
                rows={3}
              />
            </div>

            <Button
              variant="hero"
              size="lg"
              className="w-full"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <Check className="h-5 w-5 mr-2" />
              )}
              Confirmar Agendamento
            </Button>
          </div>
        );
    }
  };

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

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center">
              <button
                onClick={() => s < step && setStep(s)}
                disabled={s > step}
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  s === step
                    ? 'bg-gradient-primary text-primary-foreground shadow-medium'
                    : s < step
                    ? 'bg-primary/20 text-primary cursor-pointer hover:bg-primary/30'
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                }`}
              >
                {s < step ? <Check className="h-4 w-4" /> : s}
              </button>
              {s < 5 && (
                <div className={`w-8 sm:w-16 h-0.5 mx-1 ${s < step ? 'bg-primary' : 'bg-muted'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Back Button */}
        {step > 1 && (
          <Button
            variant="ghost"
            size="sm"
            className="mb-4"
            onClick={() => setStep(step - 1)}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Voltar
          </Button>
        )}

        {renderStep()}
      </main>
    </div>
  );
};

export default Book;
