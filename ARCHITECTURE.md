# Gordia Japan - Project Architecture

---

## Team Roles & AI Collaboration Workflow

Ce projet utilise une équipe hybride humain-IA avec des rôles clairement définis.

### Rôles

| Agent | Rôle | Responsabilités |
|-------|------|-----------------|
| **Gemini 3 Pro** | Lead Product / CTO | Vision produit, décisions stratégiques, validation finale, priorisation des features |
| **Claude Code** | Tech Lead | Architecture technique, review du code Cursor, coordination, rapports au CTO |
| **Cursor** | Développeur Full Stack | Implémentation des features, écriture du code, tests |

### Workflow de Collaboration

```
┌─────────────┐     Instructions      ┌─────────────┐      Tâches       ┌─────────────┐
│   Gemini 3  │ ───────────────────> │ Claude Code │ ───────────────> │   Cursor    │
│  (CTO)      │                      │ (Tech Lead) │                   │   (Dev)     │
└─────────────┘                      └─────────────┘                   └─────────────┘
      ↑                                     │                                │
      │                                     │                                │
      │         Rapport Exécutif            │      Code Review (gord-ia)     │
      └─────────────────────────────────────┴────────────────────────────────┘
```

### Cycle de Développement

#### 1. Instructions du CTO → Tech Lead
Le CTO (Gemini 3 Pro) donne les directives stratégiques et les priorités au Tech Lead.

#### 2. Tech Lead → Développeur
Claude Code :
- Traduit les directives en tâches techniques précises
- Rédige les prompts pour Cursor avec contexte gord-ia
- Définit les critères d'acceptance

#### 3. Développeur → Code
Cursor :
- Implémente selon le format gord-ia (PLAN → PATCH → CHECKS → etc.)
- Respecte les règles techniques du projet
- Fournit un CTO Summary après chaque tâche

#### 4. Tech Lead → Code Review
Claude Code évalue le travail de Cursor en utilisant le framework gord-ia :

**Checklist de validation :**
```
CHECKS (obligatoire)
├── ✅/❌ Accessibilité : [détails]
├── ✅/❌ Performance : [détails]
├── ✅/❌ Sécurité : [détails]
└── ✅/❌ Standards : [conformité aux règles projet]

VALIDATION
├── ✅ APPROVED : Code conforme, peut être mergé
├── 🔄 CHANGES REQUESTED : Corrections nécessaires [liste]
└── ❌ REJECTED : Problème majeur [explication]
```

Si corrections nécessaires → Instructions détaillées renvoyées à Cursor.

#### 5. Tech Lead → Rapport au CTO
Après validation (ou blocage), Claude Code fournit un rapport complet :

```markdown
## Rapport d'Avancement pour CTO

### Tâche Complétée
**Description**: [Ce qui a été fait]
**Fichiers modifiés**: [Liste]
**Status**: ✅ Validé / 🔄 En correction / ❌ Bloqué

### Évaluation Technique
**Qualité du code**: [Note /10 + justification]
**Conformité standards**: [% conformité]
**Points forts**: [Ce qui est bien fait]
**Points d'amélioration**: [Ce qui pourrait être mieux]

### Impact Produit
**Valeur ajoutée**: [Bénéfice utilisateur]
**Risques identifiés**: [Avec mitigations]
**Dette technique**: [Si applicable]

### Prochaines Étapes
**Recommandations**: [Tâches suivantes suggérées]
**Dépendances**: [Blockers éventuels]
**Questions pour le CTO**: [Décisions à prendre]

### Métriques
- Tests: [Pass/Fail + coverage]
- Build: [Status]
- Performance: [Si mesurée]
```

#### 6. CTO → Nouvelles Instructions
Gemini 3 Pro :
- Analyse le rapport
- Valide ou ajuste les priorités
- Donne les prochaines instructions

### Communication

**Tech Lead → CTO** : Rapports structurés, questions stratégiques, alertes risques
**Tech Lead → Dev** : Prompts techniques précis, feedback de review, instructions de correction
**Dev → Tech Lead** : Code + CTO Summary format gord-ia

### Escalade

| Situation | Action |
|-----------|--------|
| Blocage technique | Tech Lead propose solutions alternatives au CTO |
| Décision d'architecture | Tech Lead présente options avec pros/cons au CTO |
| Retard significatif | Tech Lead alerte avec impact et plan de rattrapage |
| Risque sécurité/perf | Tech Lead escalade immédiatement avec recommandations |

---

## Folder Structure

```
gordia-japan/
├── src/
│   ├── app/                          # Expo Router (File-based routing)
│   │   ├── _layout.tsx               # Root layout (providers, theme)
│   │   ├── index.tsx                 # Entry redirect
│   │   ├── (auth)/                   # Auth flow screens
│   │   │   ├── _layout.tsx
│   │   │   ├── login.tsx
│   │   │   └── api-keys.tsx
│   │   ├── (tabs)/                   # Main tab navigator
│   │   │   ├── _layout.tsx
│   │   │   ├── index.tsx             # Dashboard
│   │   │   ├── reviews.tsx           # Reviews summary
│   │   │   └── settings.tsx          # Settings
│   │   ├── review/                   # Review session screens
│   │   │   ├── _layout.tsx
│   │   │   ├── [sessionId].tsx       # Active review session
│   │   │   └── summary.tsx           # Session summary
│   │   ├── lesson/                   # Lesson screens
│   │   │   ├── _layout.tsx
│   │   │   ├── [itemId].tsx          # Learn item
│   │   │   └── quiz.tsx              # Post-lesson quiz
│   │   └── settings/                 # Settings sub-screens
│   │       ├── wanikani.tsx
│   │       ├── bunpro.tsx
│   │       └── srs.tsx
│   │
│   ├── features/                     # Feature modules (Domain logic)
│   │   ├── reviews/
│   │   │   ├── components/           # Review-specific components
│   │   │   │   ├── ReviewCard.tsx
│   │   │   │   ├── AnswerInput.tsx
│   │   │   │   ├── SRSIndicator.tsx
│   │   │   │   └── ReviewQueue.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useReviewSession.ts
│   │   │   │   ├── useReviewQueue.ts
│   │   │   │   └── useAnswerSubmit.ts
│   │   │   ├── services/
│   │   │   │   └── reviewService.ts  # Business logic
│   │   │   └── utils/
│   │   │       └── answerValidator.ts
│   │   │
│   │   ├── lessons/
│   │   │   ├── components/
│   │   │   │   ├── LessonCard.tsx
│   │   │   │   ├── MnemonicDisplay.tsx
│   │   │   │   └── ExampleSentence.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useLessonQueue.ts
│   │   │   │   └── useLessonProgress.ts
│   │   │   └── services/
│   │   │       └── lessonService.ts
│   │   │
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   ├── StatsCard.tsx
│   │   │   │   ├── ReviewForecast.tsx
│   │   │   │   ├── LevelProgress.tsx
│   │   │   │   └── StreakIndicator.tsx
│   │   │   └── hooks/
│   │   │       ├── useDashboardStats.ts
│   │   │       └── useReviewForecast.ts
│   │   │
│   │   ├── sync/
│   │   │   ├── services/
│   │   │   │   ├── syncOrchestrator.ts   # Main sync coordinator
│   │   │   │   ├── conflictResolver.ts   # Handle sync conflicts
│   │   │   │   └── queueProcessor.ts     # Process offline queue
│   │   │   └── hooks/
│   │   │       ├── useSyncStatus.ts
│   │   │       └── useBackgroundSync.ts
│   │   │
│   │   ├── settings/
│   │   │   ├── components/
│   │   │   │   ├── APIKeyInput.tsx
│   │   │   │   └── SRSSettings.tsx
│   │   │   └── hooks/
│   │   │       └── useSettings.ts
│   │   │
│   │   └── auth/
│   │       ├── components/
│   │       │   └── AuthGuard.tsx
│   │       ├── hooks/
│   │       │   └── useAuth.ts
│   │       └── services/
│   │           └── authService.ts
│   │
│   ├── shared/                       # Shared/common code
│   │   ├── components/
│   │   │   ├── ui/                   # Base UI components (Tamagui)
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Text.tsx
│   │   │   │   └── index.ts
│   │   │   ├── layout/
│   │   │   │   ├── Screen.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   └── SafeArea.tsx
│   │   │   └── japanese/             # Japanese-specific components
│   │   │       ├── Furigana.tsx
│   │   │       ├── KanjiDisplay.tsx
│   │   │       └── ReadingHighlight.tsx
│   │   ├── hooks/
│   │   │   ├── useDatabase.ts
│   │   │   ├── useNetworkStatus.ts
│   │   │   └── useHaptics.ts
│   │   ├── utils/
│   │   │   ├── japanese.ts           # Hiragana/Katakana utils
│   │   │   ├── date.ts
│   │   │   └── formatting.ts
│   │   ├── constants/
│   │   │   ├── srs.ts                # SRS intervals, stages
│   │   │   └── api.ts                # API endpoints
│   │   └── types/
│   │       ├── api.ts                # API response types
│   │       ├── navigation.ts         # Route params
│   │       └── common.ts
│   │
│   ├── database/                     # WatermelonDB layer
│   │   ├── index.tsx                 # Database initialization + Provider
│   │   ├── schema.ts                 # Schema definition
│   │   ├── models/
│   │   │   └── index.ts              # Model classes
│   │   ├── queries/                  # Reusable queries
│   │   │   ├── reviewQueries.ts
│   │   │   ├── lessonQueries.ts
│   │   │   └── statsQueries.ts
│   │   └── migrations/
│   │       └── index.ts              # Schema migrations
│   │
│   ├── services/                     # External services
│   │   ├── api/
│   │   │   ├── wanikani/
│   │   │   │   ├── client.ts         # API client
│   │   │   │   ├── types.ts          # WaniKani types
│   │   │   │   └── transforms.ts     # API -> DB transforms
│   │   │   └── bunpro/
│   │   │       ├── client.ts
│   │   │       ├── types.ts
│   │   │       └── transforms.ts
│   │   └── srs/
│   │       ├── calculator.ts         # SRS interval calculation
│   │       └── scheduler.ts          # Review scheduling
│   │
│   ├── store/                        # Zustand stores
│   │   ├── index.ts
│   │   ├── uiStore.ts                # UI state (modals, toasts)
│   │   ├── reviewSessionStore.ts     # Current review session
│   │   └── syncStore.ts              # Sync status
│   │
│   └── theme/                        # Tamagui theme
│       ├── index.ts
│       ├── tokens.ts                 # Colors, spacing, fonts
│       ├── themes.ts                 # Light/dark themes
│       └── animations.ts             # Reanimated presets
│
├── assets/
│   ├── fonts/
│   │   └── NotoSansJP-*.ttf
│   ├── images/
│   └── audio/
│
├── app.json                          # Expo config
├── tamagui.config.ts                 # Tamagui config
├── tsconfig.json
├── package.json
└── .cursorrules                      # Rules for Cursor AI
```

## Key Architecture Decisions

### 1. Offline-First with WatermelonDB
- All data is queried from local SQLite via WatermelonDB
- TanStack Query handles background sync with APIs
- SyncQueue table stores pending operations for retry
- Never show loading spinners for data - show cached or optimistic UI

### 2. Unified ReviewItems Table
- Single table stores both WaniKani and Bunpro items
- `source` field differentiates origin
- `subject_type` allows filtering (kanji, vocab, grammar)
- `data_payload` (JSON) stores source-specific details
- Common SRS fields enable unified review sessions

### 3. Feature-Based Organization
- Each feature is self-contained with its components, hooks, services
- Prevents cross-feature dependencies
- Easy to delete/refactor entire features
- Clear ownership boundaries

### 4. Expo Router for Navigation
- File-based routing in `src/app`
- Groups for auth flow `(auth)` and main tabs `(tabs)`
- Dynamic routes for reviews/lessons

### 5. Service Layer Separation
- `services/api/` - External API communication only
- `features/*/services/` - Business logic using database
- `database/queries/` - Reusable WatermelonDB queries

---

## AI Development Framework: gord-ia

Ce projet utilise **gord-ia** (v0.6.2), un framework d'interaction IA qui structure la collaboration avec les assistants de code (Claude Code, Cursor).

### Ce que gord-ia apporte

**1. Cadrage strict des réponses IA**
Chaque réponse de l'IA suit un contrat de sortie obligatoire en 8 sections :
- PLAN → PATCH → COMMANDES → TESTS → CHECKS → DOC-NOTES → RISQUES → NEXT

Cela garantit que chaque intervention inclut une validation (a11y, performance, security) et identifie les risques.

**2. Progressive Disclosure (économie de tokens)**
Le contexte projet est chargé par niveaux :
- **L1** (≤700 tokens) : overview + code standards - pour les tâches rapides
- **L2** (≤1500 tokens) : L1 + playbooks + standards spécifiques - pour le développement standard
- **L3** (≤3000 tokens) : L2 + edge cases + ADRs - pour les tâches complexes

Économie de 60-70% de tokens sur les interactions courantes.

**3. Mode propose-only par défaut**
L'IA propose les changements sans les écrire. Il faut explicitement ajouter `+apply` pour autoriser l'écriture. Sécurité contre les modifications non désirées.

**4. Support mobile intégré**
Le prompt `mobile-dev.md` (650+ lignes) couvre React Native, Expo, iOS, Android avec :
- Patterns UX natifs (navigation, gestures, haptics)
- Contraintes performance mobile (battery, bundle size, offline-first)
- Accessibilité mobile (VoiceOver/TalkBack, Dynamic Type)

**5. Custom prompts projet**
On peut créer des prompts spécifiques au projet dans `.ai/prompts/custom/` :
- Workflows SRS pour validation algorithme
- Traitement input japonais (romaji→hiragana)
- Debug synchronisation offline

### Structure gord-ia dans le projet

```
.ai/                              # Installé par gord-ia (git-ignored en mode solo)
├── ai.manifest.json              # Configuration framework
├── context/                      # Contexte projet (à remplir)
│   ├── overview.md              # Vue d'ensemble Zen Super App
│   ├── tech-stack.md            # Stack technique complète
│   └── standards/               # Conventions (migré depuis .cursorrules)
├── prompts/
│   ├── core/                    # Prompts système (dev, review, mobile-dev...)
│   └── custom/                  # Prompts spécifiques projet
└── adapters/
    └── claude/                  # Config MCP + Skills

CLAUDE.md                         # Contrat d'interface (535 lignes)
```

### Utilisation

```bash
# Tâche rapide (L1)
"Ajoute bouton reset +apply"

# Développement standard avec mobile (L2)
"Implémente écran review avec flip animation +l2 +mobile-dev +apply"

# Tâche complexe avec review (L3)
"Optimise sync offline pour 6000 kanji +l3 +perf +mobile-dev"

# Code review avec accessibilité
"Review src/features/reviews +l2 +a11y +tests"
```

### Relation avec .cursorrules

Le fichier `.cursorrules` contient nos règles techniques strictes (Tamagui, TypeScript, patterns offline-first). Ces règles seront migrées vers `.ai/context/standards/code.md` après installation de gord-ia pour centraliser la configuration.

Le contrat gord-ia (CLAUDE.md) et nos règles techniques sont complémentaires :
- **gord-ia** : Structure des interactions, progressive disclosure, validation obligatoire
- **.cursorrules** : Règles de code spécifiques (pas de StyleSheet.create, tokens Tamagui, etc.)

---

## Sitemap MVP & User Flow

### Architecture de Navigation (Routes Expo)

```
gordia-japan/
├── (auth)/                    # Groupe Public
│   └── onboarding            # Saisie API keys + premier sync
│
├── (tabs)/                    # Groupe Privé (cœur de l'app)
│   ├── home                  # Hub principal - ReviewTriggerCard
│   ├── dashboard             # Stats Bento Grid + Heatmap
│   └── library               # Dictionnaire unifié
│
└── study/                     # Mode Immersif (sans tabs)
    ├── review                # Session d'étude active
    └── learning              # Nouvelles leçons
```

### Happy Path (Parcours Utilisateur Idéal)

#### 1. L'Ouverture (The Wake Up)
- L'utilisateur lance l'app
- Fond noir profond qui s'illumine en bleu nuit (pas de splash blanc)
- Dashboard apparaît en fondu, chiffres s'incrémentent (animation compteur)
- Haptic subtil confirme que l'app est prête

#### 2. La Décision (The Call)
- Bouton "Start Session" pulse doucement (Neon Glow)
- Learning Queue défile horizontalement (cartes verre givré)
- Tap sur le bouton → Dashboard recule et devient flou
- Interface session glisse par le bas

#### 3. Le Flow de Révision (The Zone)
- **Kanji (WaniKani)** :
  - Caractère géant sur fond sombre
  - Clavier s'ouvre automatiquement
  - Correct → Éclat vert néon + son + vibration nette + swipe auto
- **Grammaire (Bunpro)** :
  - Phrase avec trou, contexte gris, focus blanc brillant
  - Bouton "Ghost" pour indice

#### 4. La Clôture (The Reward)
- Écran résultat "Glass" : Accuracy 90%
- Bouton "Generate Story" (Phase 2)
- Retour au Dashboard

### Scope des Sprints

| Sprint | Focus | Statut |
|--------|-------|--------|
| 1 | Foundation (Expo, Tamagui, WatermelonDB) | ✅ |
| 2 | Data & Typography (JSI, Noto Sans JP) | ✅ |
| 3 | Design System "Liquid Sumi" + Navigation | ✅ |
| 3.5 | Home & Dashboard UI (Bento Grid, Heatmap) | ✅ |
| 4 | Onboarding + Premier Sync API | 📋 Next |
| 5 | Session Review (le cœur) | 📋 |
| 6 | Search/Library (FTS5) | 📋 |
| 7 | Settings + Polish | 📋 |

---

## Design System : Liquid Sumi

### Philosophie
Fusion de l'esthétique **Linear Mobile** et de la philosophie japonaise **Ma** (espace) / **Shibui** (élégance sobre).

### Composants Clés
- **LiquidCard** : `src/shared/components/ui/LiquidCard.tsx` — BlurView + bordure hairline + sheen
- **LiquidBackground** : `src/shared/components/ui/LiquidBackground.tsx` — Dégradé #0F1014 → #050507
- **FloatingDock** : `src/shared/components/navigation/FloatingDock.tsx` — Tab bar flottante iOS 26

### Palette
- Background : `#0F1014` → `#050507`
- Surface : `rgba(255, 255, 255, 0.03)`
- Text Primary : `#EDEDEF`
- Accent : `#5E6AD2` (Indigo)

### Règles
- **Dark Mode Only**
- **No StyleSheet.create** — Tamagui ou composants Liquid Sumi uniquement
- **Gap minimum 20px** (Ma)
- Voir `.ai/context/standards/ui-design.md` pour les détails complets
