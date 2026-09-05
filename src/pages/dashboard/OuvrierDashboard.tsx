import { Calendar, MapPin, Clock } from 'lucide-react';

const OuvrierDashboard = () => {
  const interventions = [
    {
      id: 1,
      client: 'Client A',
      adresse: '12 rue de Paris, 75001 Paris',
      type: 'Nettoyage',
      status: 'encours',
      heure: '09:00',
    },
    {
      id: 2,
      client: 'Client B',
      adresse: '45 avenue des Champs, 75008 Paris',
      type: 'Piscine',
      status: 'planifiee',
      heure: '14:30',
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Mes interventions du jour</h1>
        <span className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </span>
      </div>

      <div className="space-y-4">
        {interventions.map((intervention) => (
          <div
            key={intervention.id}
            className="bg-card rounded-lg border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <div
                className={`p-2 rounded-lg ${
                  intervention.status === 'encours'
                    ? 'bg-blue-500/10 text-blue-500'
                    : 'bg-gray-500/10 text-gray-500'
                }`}
              >
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">{intervention.client}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span>{intervention.adresse}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <Clock className="h-3 w-3" />
                  <span>{intervention.heure}</span>
                  <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded">
                    {intervention.type}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-xs rounded ${
                      intervention.status === 'encours'
                        ? 'bg-blue-500/10 text-blue-500'
                        : 'bg-gray-500/10 text-gray-500'
                    }`}
                  >
                    {intervention.status === 'encours' ? 'En cours' : 'Planifiée'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors">
                Démarrer
              </button>
              <button className="px-4 py-2 border border-border rounded-md text-sm hover:bg-accent transition-colors">
                Détails
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OuvrierDashboard;
