import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Activity, 
  Calendar, 
  Clock, 
  Users, 
  LogOut, 
  Plus,
  MapPin,
  Loader2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import BookingModal from '../components/BookingModal';

const Dashboard = () => {
  const [courts, setCourts] = useState([]);
  const [availableBookings, setAvailableBookings] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedCourt, setSelectedCourt] = useState(null);
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [courtsData, availableData, userBookingsData] = await Promise.all([
        apiService.getCourts(),
        apiService.getAvailableBookings(),
        apiService.getUserBookings()
      ]);
      
      setCourts(courtsData);
      setAvailableBookings(availableData);
      setUserBookings(userBookingsData);
    } catch (err) {
      setError('Erro ao carregar dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBookCourt = (court) => {
    setSelectedCourt(court);
    setShowBookingModal(true);
  };

  const handleJoinBooking = async (bookingId) => {
    try {
      await apiService.joinBooking(bookingId);
      await loadData(); // Reload data
    } catch (err) {
      setError('Erro ao entrar no agendamento. Tente novamente.');
    }
  };

  const getCourtTypeColor = (type) => {
    const colors = {
      CLAY: 'bg-orange-100 text-orange-800',
      HARD: 'bg-blue-100 text-blue-800',
      GRASS: 'bg-green-100 text-green-800',
      SYNTHETIC: 'bg-purple-100 text-purple-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status) => {
    const colors = {
      WAITING_OPPONENT: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
      COMPLETED: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDateTime = (dateTime) => {
    return new Date(dateTime).toLocaleString('pt-BR');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-green-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">Tennis Tournament</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Olá, {user?.firstName} {user?.lastName}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="courts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="courts">Quadras Disponíveis</TabsTrigger>
            <TabsTrigger value="available">Jogos Disponíveis</TabsTrigger>
            <TabsTrigger value="my-bookings">Meus Agendamentos</TabsTrigger>
          </TabsList>

          {/* Courts Tab */}
          <TabsContent value="courts">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courts.map((court) => (
                <Card key={court.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center">
                          <MapPin className="h-5 w-5 mr-2 text-green-600" />
                          {court.name}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {court.description}
                        </CardDescription>
                      </div>
                      <Badge className={getCourtTypeColor(court.type)}>
                        {court.type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full" 
                      onClick={() => handleBookCourt(court)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Agendar Quadra
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Available Bookings Tab */}
          <TabsContent value="available">
            <div className="space-y-4">
              {availableBookings.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Nenhum jogo disponível para participar no momento.</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                availableBookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-lg">{booking.courtName}</h3>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4 mr-1" />
                            {formatDateTime(booking.startTime)}
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Clock className="h-4 w-4 mr-1" />
                            {formatDateTime(booking.endTime)}
                          </div>
                          <div className="flex items-center text-sm">
                            <Users className="h-4 w-4 mr-1" />
                            Jogador 1: {booking.player1Name}
                          </div>
                          <Badge className={getStatusColor(booking.status)}>
                            Aguardando Oponente
                          </Badge>
                        </div>
                        <Button onClick={() => handleJoinBooking(booking.id)}>
                          Participar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* My Bookings Tab */}
          <TabsContent value="my-bookings">
            <div className="space-y-4">
              {userBookings.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Você ainda não tem agendamentos.</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                userBookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-lg">{booking.courtName}</h3>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status === 'WAITING_OPPONENT' ? 'Aguardando Oponente' :
                             booking.status === 'CONFIRMED' ? 'Confirmado' :
                             booking.status === 'CANCELLED' ? 'Cancelado' : 'Concluído'}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <div className="flex items-center text-sm text-muted-foreground mb-1">
                              <Calendar className="h-4 w-4 mr-1" />
                              Início: {formatDateTime(booking.startTime)}
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 mr-1" />
                              Fim: {formatDateTime(booking.endTime)}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm">
                              <strong>Jogador 1:</strong> {booking.player1Name}
                            </div>
                            {booking.player2Name && (
                              <div className="text-sm">
                                <strong>Jogador 2:</strong> {booking.player2Name}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          court={selectedCourt}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedCourt(null);
          }}
          onSuccess={() => {
            setShowBookingModal(false);
            setSelectedCourt(null);
            loadData();
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;

