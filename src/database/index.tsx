import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import React, { createContext, useContext, ReactNode } from 'react';
import { Platform } from 'react-native';

import schema from './schema';
import { modelClasses } from './models';
// import migrations from './migrations'; // À activer quand nous aurons des migrations

// 1. Configuration de l'adaptateur
// En mode Expo Go, JSI n'est pas disponible nativement sans Dev Client custom.
// Nous configurons l'adaptateur pour fonctionner de manière optimale en build natif/dev client.
const adapter = new SQLiteAdapter({
  schema,
  // migrations, // (Optionnel pour l'instant)
  // dbName: 'gordia_japan_db', // (Optionnel, défaut: 'watermelon')
  jsi: Platform.OS !== 'web', // JSI activé sur iOS/Android pour performance max (nécessite build natif)
  onSetUpError: (error) => {
    // Fallback ou log si l'initialisation échoue (ex: mauvaises permissions)
    console.error('Database failed to load:', error);
  },
});

// 2. Instanciation de la Database
export const database = new Database({
  adapter,
  modelClasses,
});

// 3. Création du Context et Provider
const DatabaseContext = createContext<Database | null>(null);

export const DatabaseProvider = ({ children }: { children: ReactNode }) => {
  return (
    <DatabaseContext.Provider value={database}>
      {children}
    </DatabaseContext.Provider>
  );
};

// 4. Hook pour utiliser la DB dans les composants (si besoin d'accès direct hors hooks spécialisés)
export const useDatabase = () => {
  const db = useContext(DatabaseContext);
  if (!db) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return db;
};
