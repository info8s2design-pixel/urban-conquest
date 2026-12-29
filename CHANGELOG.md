# Urban Conquest

## 0.9.154 · Account Visual Refinement

IT — Accesso e sala di attesa centrati, icone nei campi e pulsante per mostrare o nascondere la password.

EN — Centered sign-in and lobby panels, input icons and a password visibility toggle.

## 0.9.153 · Pre-launch lobby

IT — Schermata di attesa per i preiscritti, con conto alla rovescia, personaggio di fazione e accesso all’addestramento. Collegamento al sito di preiscrizione su Web e Android.

EN — Pre-registered agents now see a countdown, faction portrait and training shortcut. Web and Android link to the pre-registration site.

## 0.9.117 · Tower Defense Intelligence

- Difese individuali, gestione torri, aiuti clan e avvisi.
- Individual defense units, tower management, clan support and alerts.

## 0.9.116 · Tactical Shop

- IT · Undici armi, potenziamenti individuali, quattro dispositivi, inventario separato per modalità e Poligono AR in orizzontale. Il Tactical Assistant fornisce suggerimenti nel Nucleo.
- EN · Eleven weapons, individual upgrades, four devices, separate inventories by mode and landscape AR Range. Tactical Assistant provides recommendations in Core.
- Database · Apply supabase/09116_arsenal_staging.sql before enabling the client. The authenticated arsenal_116 RPC locks the profile and inventory. Upgrades require the expected level. Old arsenal_971 calls remain available. Existing battles use their original level I stats. Run tests/fixture116.sql only on an empty disposable PostgreSQL instance.
- [Guida e statistiche / Guide and stats](docs/tactical-shop-0.9.116.md)
