# Urban Conquest 0.9.70 · Energy Network

In Battaglia apri Territory Network. La scheda mostra la rete maggiore della fazione e, sotto i filtri, i bonus di ciascun gruppo. Seleziona Torri strategiche per individuare sulla mappa i punti la cui perdita dividerebbe una rete. I suggerimenti di espansione restano ipotesi e non assegnano premi.

## Regole

Contano le torri costruite dalla stessa fazione in esagoni che condividono un lato. Un settore vuoto o assegnato soltanto a livello grafico non fa da ponte. Ogni torre partecipa a una sola componente. Non si sommano le fasce, il numero di collegamenti, i livelli o le reti vicine.

| Torri | Difesa | Produzione | Ti medi per raccolta |
|---|---:|---:|---:|
| 1 | 0% | 0% | 25 |
| 2 | 5% | 5% | 26,25 |
| 3–4 | 10% | 10% | 27,50 |
| 5–9 | 15% | 15% | 28,75 |
| 10–19 | 20% | 20% | 30 |
| 20+ | 30% | 25% | 31,25 |

Lo scudo moltiplica la precisione necessaria. Il raggio utile del nucleo è il raggio di base diviso per (1 + difesa / 100). A +30% il raggio è il 76,92% di quello iniziale. Il moto del bersaglio, gli impulsi, la mira manuale, il tempo e il numero di centri richiesti restano invariati. Il server ricalcola la difesa a ogni colpo. L'indicatore locale può aggiornarsi alla risposta del server.

Il bonus di produzione vale sulla raccolta giornaliera alleata. I centesimi di Ti restano al giocatore fino alla successiva raccolta alleata. Con +25% e resto iniziale zero quattro raccolte danno 31, 31, 31 e 32 Ti. Non si genera reddito passivo. Casse locali, premi battaglia e missioni rimangono separati. I prelievi locali in altri settori mantengono i 25 Ti base.

## Implementazione e verifiche

- Il server calcola le componenti con una visita ricorsiva senza ripetizioni. Il calcolo dei bonus si può fermare a 20. La vista territoriale include anche le estensioni della rete oltre la zona caricata. Solo la topologia delle estensioni viene inviata. La mappa continua a utilizzare i dati locali dell'area.
- Gli esagoni strategici vengono calcolati con la ricerca iterativa dei punti di articolazione. Alla conquista locale o alla sincronizzazione dei cambiamenti si invalida la cache.
- Le animazioni usano i colori di fazione, con massimo 14, 32 o 56 scie da tre punti a qualità media, alta o ultra. A qualità bassa o con movimento ridotto le linee sono statiche. Attiva la griglia e avvicina la mappa per vedere i flussi.
- La migrazione Supabase 20261225125608_energy_network_970.sql deve precedere il client. Mantiene i vincoli di resource_claims per giocatore, settore e giorno UTC e gli eventi di conquista esistenti. La riga profilo viene bloccata prima del prelievo. Il resto è in energy_carry_970 con RLS, senza scritture client. Le azioni esistenti continuano ad accettare gli stessi parametri.
- Avviare `node tests/energy970.cjs` per verificare soglie, divisioni, frazioni, 1023 topologie e budget dei flussi. Il tempo stampato riguarda la generazione CPU dei punti, non la GPU.
- Il test SQL in tests/energy970.sql richiede un database di prova migrato con un profilo senza resti e senza territori nelle celle di prova. Usa una sottotransazione con annullamento per verificare soglie, raccolte duplicate, rinforzo remoto, mira e conquista.
