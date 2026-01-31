import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

interface BusinessHour {
  id?: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

const DAYS = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Segunda-feira' },
  { value: 2, label: 'Terça-feira' },
  { value: 3, label: 'Quarta-feira' },
  { value: 4, label: 'Quinta-feira' },
  { value: 5, label: 'Sexta-feira' },
  { value: 6, label: 'Sábado' },
];

const DEFAULT_HOURS: BusinessHour[] = DAYS.map(day => ({
  day_of_week: day.value,
  start_time: '09:00',
  end_time: '18:00',
  is_active: day.value !== 0, // All days active except Sunday
}));

const Schedule = () => {
  const { user, loading: authLoading } = useAuth();
  const { isProvider, loading: roleLoading } = useUserRole();
  const navigate = useNavigate();
  const [hours, setHours] = useState<BusinessHour[]>(DEFAULT_HOURS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?mode=login');
    } else if (!roleLoading && !isProvider) {
      navigate('/dashboard');
    }
  }, [user, authLoading, isProvider, roleLoading, navigate]);

  useEffect(() => {
    if (user && isProvider) {
      fetchBusinessHours();
    }
  }, [user, isProvider]);

  const fetchBusinessHours = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('business_hours')
        .select('*')
        .eq('provider_id', user.id)
        .order('day_of_week');

      if (error) throw error;

      if (data && data.length > 0) {
        // Merge fetched data with defaults
        const mergedHours = DEFAULT_HOURS.map(defaultHour => {
          const existingHour = data.find(h => h.day_of_week === defaultHour.day_of_week);
          return existingHour || defaultHour;
        });
        setHours(mergedHours);
      }
    } catch (error) {
      console.error('Error fetching business hours:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHourChange = (dayOfWeek: number, field: keyof BusinessHour, value: string | boolean) => {
    setHours(prev => prev.map(hour => 
      hour.day_of_week === dayOfWeek ? { ...hour, [field]: value } : hour
    ));
  };

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    
    try {
      // Delete existing hours
      await supabase
        .from('business_hours')
        .delete()
        .eq('provider_id', user.id);

      // Insert new hours
      const hoursToInsert = hours.map(hour => ({
        provider_id: user.id,
        day_of_week: hour.day_of_week,
        start_time: hour.start_time,
        end_time: hour.end_time,
        is_active: hour.is_active,
      }));

      const { error } = await supabase
        .from('business_hours')
        .insert(hoursToInsert);

      if (error) throw error;
      toast.success('Horários salvos com sucesso!');
    } catch (error) {
      console.error('Error saving business hours:', error);
      toast.error('Erro ao salvar horários');
    } finally {
      setSaving(false);
    }
  };

  const applyToAll = (startTime: string, endTime: string) => {
    setHours(prev => prev.map(hour => ({
      ...hour,
      start_time: startTime,
      end_time: endTime,
    })));
  };

  if (authLoading || roleLoading || loading) {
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
            <h1 className="text-2xl font-display font-bold text-foreground">Horários de Atendimento</h1>
            <p className="text-muted-foreground">Configure os dias e horários que você atende</p>
          </div>

          <Button variant="hero" onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Salvar Horários
          </Button>
        </div>

        <Card className="shadow-soft border-0 mb-6">
          <CardHeader>
            <CardTitle className="text-base">Aplicar horário padrão a todos os dias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-4">
              <div className="space-y-2">
                <Label>Início</Label>
                <Input
                  type="time"
                  defaultValue="09:00"
                  className="w-32"
                  id="default-start"
                />
              </div>
              <div className="space-y-2">
                <Label>Fim</Label>
                <Input
                  type="time"
                  defaultValue="18:00"
                  className="w-32"
                  id="default-end"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  const startInput = document.getElementById('default-start') as HTMLInputElement;
                  const endInput = document.getElementById('default-end') as HTMLInputElement;
                  applyToAll(startInput.value, endInput.value);
                }}
              >
                Aplicar a todos
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-0">
          <CardContent className="p-0">
            <div className="divide-y">
              {hours.map((hour) => {
                const day = DAYS.find(d => d.value === hour.day_of_week);
                return (
                  <div
                    key={hour.day_of_week}
                    className={`p-4 flex items-center gap-4 transition-colors ${
                      !hour.is_active ? 'bg-muted/30' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-[180px]">
                      <Switch
                        checked={hour.is_active}
                        onCheckedChange={(checked) => handleHourChange(hour.day_of_week, 'is_active', checked)}
                      />
                      <span className={`font-medium ${!hour.is_active ? 'text-muted-foreground' : ''}`}>
                        {day?.label}
                      </span>
                    </div>

                    {hour.is_active ? (
                      <div className="flex items-center gap-4 flex-1">
                        <div className="flex items-center gap-2">
                          <Input
                            type="time"
                            value={hour.start_time}
                            onChange={(e) => handleHourChange(hour.day_of_week, 'start_time', e.target.value)}
                            className="w-32"
                          />
                          <span className="text-muted-foreground">até</span>
                          <Input
                            type="time"
                            value={hour.end_time}
                            onChange={(e) => handleHourChange(hour.day_of_week, 'end_time', e.target.value)}
                            className="w-32"
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Fechado</span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Schedule;
