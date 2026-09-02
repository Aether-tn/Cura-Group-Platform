import { Users, FileText, Calendar, CheckCircle } from 'lucide-react';

const GestionnaireDashboard = () => {
  // Données fictives (à remplacer par de vraies données API)
  const stats = [
    { label: 'Clients actifs', value: '48', icon: Users, color: 'text-blue-500' },
    { label: 'Contrats en cours', value: '32', icon: FileText, color: 'text-green-500' },
    { label: 'Interventions aujourd\'hui', value: '12', icon: Calendar, color: 'text-purple-500' },
    { label: 'Photos à valider', value: '7', icon: CheckCircle, color: 'text-orange-500' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Tableau de bord — Gestionnaire</h1>
        <span className="text-sm text-muted-foreground">
          Bienvenue, Administrateur
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-card rounded-lg border border-border p-4 flex items-center gap-4"
          >
            <div className={`p-3 rounded-lg bg-primary/10 ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg border border-border p-4">
          <h3 className="font-semibold mb-3">Dernières interventions</h3>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 rounded-md hover:bg-accent transition-colors"
              >
                <div>
                  <p className="text-sm font-medium">Client #{i}</p>
                  <p className="text-xs text-muted-foreground">
                    Nettoyage — En cours
                  </p>
                </div>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Aujourd'hui
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border p-4">
          <h3 className="font-semibold mb-3">Prochaines échéances</h3>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 rounded-md hover:bg-accent transition-colors"
              >
                <div>
                  <p className="text-sm font-medium">Contrat #{i}</p>
                  <p className="text-xs text-muted-foreground">
                    Renouvellement dans 5 jours
                  </p>
                </div>
                <span className="text-xs bg-yellow-500/10 text-yellow-600 px-2 py-1 rounded">
                  Alerte
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestionnaireDashboard;