# Tower Defense Intelligence · 0.9.117

## IT

Shop → Difese. Ogni acquisto aggiunge una copia. Seleziona una torre o usa Difese sulla mappa. Uno slot per livello fino a cinque. Un solo dispositivo per tipo sulla stessa torre. Rimuovi per potenziare. Ogni livello aggiunge il 10% della potenza iniziale. Il cambio è atomico. Il proprietario può consentire contributi agli alleati dello stesso clan. Le copie restano di chi le ha acquistate e si liberano alla conquista.

La barriera, il drone e Aegis assorbono rispettivamente 0,5, 0,7 e 0,9 impulsi al livello I. Il nucleo ripristina fino a 0,15 impulsi fra i colpi. Totale massimo con ripristino 2. EMP riduce la tolleranza del 6%, la torretta del 10% ogni terzo colpo. Limite combinato 20%. La rete mantiene il proprio bonus. Le notifiche sono interne al gioco.

## EN

Shop → Defenses. Each purchase adds a separate unit. Select a tower or open Defenses on the map. One slot per level up to five. One unit of each type per tower. Remove before upgrading. Each upgrade adds 10% of base effectiveness. Swaps are atomic. Tower owners may allow contributions by same-faction clan members. Units stay with the purchaser and return on capture.

Barrier, drone and Aegis absorb 0.5, 0.7 and 0.9 standard shots at level I. Regeneration restores up to 0.15 shots between attacks. Total absorption including recovery is capped at two shots. EMP reduces tolerance by 6%, turret by 10% every third shot. Combined penalty is capped at 20%. Network protection remains separate. Alerts are in-game only.

## Deployment

Stage supabase/09117_defenses.sql before deploying the client. This retires 913 and 961 combat endpoints. Version 116 uses 963. The SQL fixtures require an empty disposable database. Do not execute test fixtures in production.
