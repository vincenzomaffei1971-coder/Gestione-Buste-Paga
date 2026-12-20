import React from 'react';
import {
  BookOpen,
  ShieldCheck,
  LayoutList,
  UserPlus,
  CalendarPlus,
  Calculator,
  FileText,
  TrendingUp,
  Printer,
  Trash2,
  Smartphone,
  Info,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

const SECTIONS = [
  { id: 'autorizzazione', label: 'Accesso e autorizzazione' },
  { id: 'menu', label: 'Cosa fa ogni sezione' },
  { id: 'lavoratori', label: 'Lavoratori e rapporti' },
  { id: 'mensilita', label: 'Inserire le mensilità' },
  { id: 'calcoli', label: 'Formule di calcolo' },
  { id: 'cu-tredicesima-tfr', label: 'CU, Tredicesima e TFR' },
  { id: 'stampa', label: 'Stampa e PDF' },
  { id: 'sicurezza', label: 'Eliminazioni e consigli' }
];

export const Instructions = () => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(`istruzioni-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <header>
        <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          Guida Completa all&apos;Uso
        </div>
        <h1 className="text-4xl font-light tracking-tight mb-3">Istruzioni</h1>
        <p className="text-zinc-500 leading-relaxed max-w-2xl">
          Manuale pratico per utilizzare <strong>Busta Paga Colf</strong>: autorizzazione degli accessi,
          gestione delle schede rapporto di lavoro, inserimento delle mensilità, calcolo di CU, TFR e
          tredicesima, stampa e scaricamento dei PDF.
        </p>
      </header>

      {/* Quick Index */}
      <nav className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6">
        <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-4">
          Indice rapido
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {SECTIONS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              className="flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-zinc-50 hover:bg-zinc-100 text-left text-xs font-medium text-zinc-700 hover:text-black transition-colors"
            >
              <span className="truncate">
                <span className="text-zinc-400 mr-1.5">{idx + 1}.</span>
                {s.label}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
            </button>
          ))}
        </div>
      </nav>

      {/* 1. Accesso e Autorizzazione */}
      <section
        id="istruzioni-autorizzazione"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-6 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">1. Accesso, registrazione e autorizzazione</h2>
            <p className="text-xs text-zinc-400">Come entrare nell&apos;app e abilitare nuovi utenti</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-medium text-black">Per chi accede come utente</h3>
            <ol className="list-decimal list-inside space-y-2 text-xs text-zinc-600 leading-relaxed">
              <li>
                Apri l&apos;app ed esegui l&apos;accesso con il tuo <strong>account Google</strong>.
              </li>
              <li>
                Se la tua email è stata <strong>pre-autorizzata</strong> da un amministratore, il tuo
                profilo viene attivato automaticamente (al primo accesso completi eventualmente Nome,
                Cognome e Codice Fiscale).
              </li>
              <li>
                Se la tua email <strong>non</strong> è ancora in elenco, il sistema crea il profilo in
                stato <strong>&quot;In attesa di approvazione&quot;</strong>: vedrai una schermata di
                attesa finché un amministratore non abilita l&apos;accesso.
              </li>
              <li>
                Una volta approvato, ricarica la pagina (o rientra) e potrai gestire in autonomia i
                tuoi lavoratori e le tue buste paga.
              </li>
            </ol>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2.5">
            <h3 className="text-sm font-medium text-black">Per l&apos;Amministratore</h3>
            <ol className="list-decimal list-inside space-y-2 text-xs text-zinc-600 leading-relaxed">
              <li>
                <strong>Aggiungi Utente → Aggiunta Rapida</strong>: inserisci solo l&apos;email
                Google (es. <em>esempio@gmail.com</em>) e premi <em>Autorizza Email</em>. La persona
                completerà i dati anagrafici al primo accesso.
              </li>
              <li>
                <strong>Aggiungi Utente → Profilo Completo</strong>: crea un profilo già pre-compilato
                inserendo Nome, Cognome, Email e Codice Fiscale.
              </li>
              <li>
                <strong>Pre-autorizzati</strong>: mostra le email autorizzate in attesa del primo
                accesso; quando l&apos;utente entra per la prima volta, la voce viene rimossa
                automaticamente dall&apos;elenco.
              </li>
              <li>
                <strong>Utenti Profilati</strong>: gestisce gli utenti già entrati nell&apos;app
                (<em>Approva</em> chi è in attesa, <em>Sospendi</em> un accesso, cambia ruolo tra
                <em>Utente</em> e <em>Admin</em> oppure elimina l&apos;account).
              </li>
            </ol>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-amber-50 text-amber-800 rounded-2xl p-4 text-xs leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            <strong>Modalità Test (solo Admin):</strong> in basso nel menu laterale gli amministratori
            trovano il pulsante <em>Modalità Test</em>. Attivandolo, l&apos;app si comporta come la vista
            di un utente normale (nascondendo le voci amministrative) per verificare facilmente
            l&apos;esperienza d&apos;uso.
          </p>
        </div>
      </section>

      {/* 2. Cosa fa ogni sezione del menu */}
      <section
        id="istruzioni-menu"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-6 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <LayoutList className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">2. Menu principale: cosa fa ogni sezione</h2>
            <p className="text-xs text-zinc-400">
              Su desktop puoi comprimere o espandere la barra laterale con la freccetta; su telefono si
              apre dal pulsante menu in alto.
            </p>
          </div>
        </div>

        <div className="divide-y divide-zinc-100 border border-zinc-100 rounded-2xl overflow-hidden">
          {[
            {
              name: 'Installa App',
              role: 'Tutti',
              desc: 'Compare quando l’app non è ancora installata sul dispositivo. Permette di aggiungerla alla schermata Home di smartphone o computer.'
            },
            {
              name: 'Lavoratori',
              role: 'Tutti',
              desc: 'Schermata principale con l’elenco delle schede rapporto di lavoro. Cliccando una scheda entri nel dettaglio del rapporto.'
            },
            {
              name: 'Nuovo Lavoratore',
              role: 'Utente / Admin',
              desc: 'Apre il modulo per creare una nuova scheda rapporto di lavoro con dati del lavoratore, del datore, livello, ore settimanali e numero rapporto.'
            },
            {
              name: 'Utenti Profilati',
              role: 'Solo Admin',
              desc: 'Mostra gli utenti in attesa di approvazione e quelli già approvati. Consente di approvare, sospendere, promuovere/declassare Admin o eliminare utenti.'
            },
            {
              name: 'Aggiungi Utente',
              role: 'Solo Admin',
              desc: 'Consente di pre-autorizzare una nuova email (Aggiunta Rapida) oppure di inserire un Profilo Completo con codice fiscale.'
            },
            {
              name: 'Pre-autorizzati',
              role: 'Solo Admin',
              desc: 'Elenco delle email già autorizzate che non hanno ancora eseguito il primo accesso. Puoi rimuovere una pre-autorizzazione con conferma.'
            },
            {
              name: 'Istruzioni',
              role: 'Tutti',
              desc: 'Questa guida completa consultabile in ogni momento senza uscire dall’app.'
            },
            {
              name: 'Modalità Test / Esci',
              role: 'In basso',
              desc: 'Modalità Test (solo Admin) simula la vista utente. Esci scollega l’account Google in sicurezza.'
            }
          ].map((item) => (
            <div
              key={item.name}
              className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 bg-white"
            >
              <div className="sm:w-44 shrink-0">
                <p className="text-sm font-medium text-black">{item.name}</p>
                <span className="text-[10px] uppercase tracking-widest text-zinc-400">
                  {item.role}
                </span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Lavoratori e Schede Rapporto */}
      <section
        id="istruzioni-lavoratori"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-6 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">
              3. Come inserire i lavoratori e creare le schede rapporto
            </h2>
            <p className="text-xs text-zinc-400">
              Ogni scheda corrisponde a un singolo rapporto di lavoro (identificato dal Nr Rapporto)
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-600 leading-relaxed">
          Per iniziare clicca su <strong>Nuovo Lavoratore</strong> nel menu laterale. Se una stessa
          persona ha più contratti distinti (o apre un nuovo rapporto dopo la chiusura di uno
          precedente), crea una <strong>scheda separata</strong> per ciascun{' '}
          <strong>Nr Rapporto</strong>, così buste paga, ferie, tredicesima, CU e TFR restano
          perfettamente separati.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">
              Dati del rapporto e del lavoratore
            </h3>
            <ul className="space-y-1.5 text-xs text-zinc-600 leading-relaxed list-disc list-inside">
              <li>
                <strong>Titolo Rapporto:</strong> descrizione breve (es. <em>Colf</em>,{' '}
                <em>Badante</em>, <em>Collaboratrice Familiare</em>).
              </li>
              <li>
                <strong>Nome, Cognome e Codice Fiscale Lavoratore</strong> (16 caratteri, salvato in
                maiuscolo).
              </li>
              <li>
                <strong>Livello Inquadramento:</strong> scelta tra <strong>A, B, C, D</strong>.
              </li>
              <li>
                <strong>Opzione Super:</strong> interruttore per indicare se il livello è Super (es.
                CS, BS, DS).
              </li>
              <li>
                <strong>Ore Settimanali (Contratto):</strong> ore previste ogni settimana (es. 40).
                È il valore usato automaticamente per calcolare le ore mensili e le ferie maturate.
              </li>
              <li>
                <strong>Nr Rapporto:</strong> codice/numero INPS del rapporto (es.{' '}
                <em>12345/2024</em>).
              </li>
            </ul>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">
              Dati Datore di Lavoro e modifiche
            </h3>
            <ul className="space-y-1.5 text-xs text-zinc-600 leading-relaxed list-disc list-inside">
              <li>
                <strong>Nome, Cognome e Codice Fiscale Datore:</strong> vengono precompilati con i
                dati del tuo profilo, ma puoi modificarli liberamente se gestisci contratti per altri
                datori (es. familiari).
              </li>
              <li>
                Premi <strong>Salva Lavoratore</strong> per creare la scheda e renderla visibile in{' '}
                <em>Lavoratori</em>.
              </li>
              <li>
                <strong>Modifiche successive:</strong> aprendo la scheda del lavoratore puoi cambiare
                in ogni momento <em>Livello</em>, opzione <em>Super</em> e{' '}
                <em>Ore settimanali da contratto</em> (nel riquadro <em>Dati Contrattuali</em>).
              </li>
              <li>
                <strong>Eliminare una scheda:</strong> premi l&apos;icona cestino in alto a destra
                dentro la scheda del lavoratore e conferma cliccando <em>Sì, elimina</em>.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Inserire le mensilità */}
      <section
        id="istruzioni-mensilita"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-6 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <CalendarPlus className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">4. Come inserire le varie mensilità</h2>
            <p className="text-xs text-zinc-400">
              Utilizzo del modulo Nuovo Inserimento e del Registro Buste Paga
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-600 leading-relaxed">
          All&apos;interno della scheda di un lavoratore, sulla sinistra trovi il riquadro{' '}
          <strong>Nuovo Inserimento</strong>. Per velocizzare il lavoro quotidiano, l&apos;app
          precompila automaticamente <strong>Anno</strong> con l&apos;anno corrente (aggiornato da
          solo anche nel 2027 e successivi), <strong>Mese</strong> con il mese corrente e{' '}
          <strong>Settimane Lav.</strong> a <strong>0</strong>.
        </p>

        <ol className="space-y-3 text-xs text-zinc-600 leading-relaxed">
          <li className="flex gap-3 bg-zinc-50 p-4 rounded-2xl">
            <span className="w-6 h-6 bg-black text-white rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0">
              1
            </span>
            <div>
              <strong>Anno e Mese:</strong> controlla o modifica il periodo di riferimento della
              busta paga.
            </div>
          </li>
          <li className="flex gap-3 bg-zinc-50 p-4 rounded-2xl">
            <span className="w-6 h-6 bg-black text-white rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0">
              2
            </span>
            <div>
              <strong>Paga Oraria (€):</strong> inserisci la tariffa oraria lorda (supporta i
              centesimi, es. <em>10.50</em>).
            </div>
          </li>
          <li className="flex gap-3 bg-zinc-50 p-4 rounded-2xl">
            <span className="w-6 h-6 bg-black text-white rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0">
              3
            </span>
            <div>
              <strong>Settimane Lav. e Ore Lavorate:</strong> scegli quante settimane sono state
              lavorate nel mese (da <strong>0</strong> a <strong>5</strong>). Il campo{' '}
              <em>Ore Lavorate</em> è automatico e di sola lettura: viene calcolato come{' '}
              <code className="bg-white px-1.5 py-0.5 rounded font-mono text-[11px]">
                Settimane × Ore settimanali da contratto
              </code>
              .
            </div>
          </li>
          <li className="flex gap-3 bg-zinc-50 p-4 rounded-2xl">
            <span className="w-6 h-6 bg-black text-white rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0">
              4
            </span>
            <div>
              <strong>Ferie Godute:</strong> indica eventuali ferie usufruite nel mese.{' '}
              <span className="text-amber-700">
                Nota: il numero inserito viene sottratto direttamente dal saldo ferie espresso in ore
                nel riepilogo.
              </span>
            </div>
          </li>
          <li className="flex gap-3 bg-zinc-50 p-4 rounded-2xl">
            <span className="w-6 h-6 bg-black text-white rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0">
              5
            </span>
            <div>
              <strong>Spunte opzionali:</strong>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>
                  <em>Pagamento Tredicesima</em>: contrassegna la mensilità se in quel mese viene
                  corrisposta la tredicesima.
                </li>
                <li>
                  <em>Quota contributi spettante al lavoratore</em> (attiva di default): se spuntata,
                  la quota INPS a carico del lavoratore viene detratta dall&apos;importo da pagare
                  in busta paga.
                </li>
              </ul>
            </div>
          </li>
          <li className="flex gap-3 bg-zinc-50 p-4 rounded-2xl">
            <span className="w-6 h-6 bg-black text-white rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0">
              6
            </span>
            <div>
              <strong>Salva nel Registro:</strong> il cedolino compare subito nella tabella{' '}
              <em>Registro Buste Paga</em> ordinato dal periodo più recente. Dopo il salvataggio{' '}
              <em>Settimane Lav.</em>, <em>Ore Lavorate</em> e <em>Ferie Godute</em> tornano a{' '}
              <strong>0</strong>.
            </div>
          </li>
        </ol>

        <div className="flex items-start gap-3 bg-zinc-50 border border-zinc-200 rounded-2xl p-4 text-xs text-zinc-600 leading-relaxed">
          <AlertCircle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
          <p>
            <strong>Mese già presente:</strong> se salvi una busta paga per un mese e un anno già
            esistenti nel registro dello stesso lavoratore, l&apos;app ti avvisa e ti permette di
            scegliere <strong>Sostituisci</strong> (rimuove la vecchia riga e inserisce la nuova)
            oppure <strong>Annulla</strong>.
          </p>
        </div>
      </section>

      {/* 5. Formule di calcolo */}
      <section
        id="istruzioni-calcoli"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-6 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">5. Come vengono calcolate le voci mensili</h2>
            <p className="text-xs text-zinc-400">
              Formule effettivamente applicate dall&apos;app su ogni busta paga salvata
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <h3 className="text-sm font-medium">Retribuzione Lorda</h3>
            <p className="font-mono text-xs bg-white px-3 py-2 rounded-xl border border-zinc-100">
              Lordo = Ore Lavorate × Paga Oraria
            </p>
            <p className="text-xs text-zinc-500">
              L&apos;importo visualizzato come <em>Lordo in busta paga</em> sottrae la quota INPS del
              lavoratore se l&apos;opzione corrispondente è spuntata.
            </p>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <h3 className="text-sm font-medium">Quota Tredicesima mensile</h3>
            <p className="font-mono text-xs bg-white px-3 py-2 rounded-xl border border-zinc-100">
              Tredicesima = Lordo ÷ 12
            </p>
            <p className="text-xs text-zinc-500">
              Ogni mese accantona un dodicesimo della retribuzione lorda del mese.
            </p>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <h3 className="text-sm font-medium">Quota TFR mensile</h3>
            <p className="font-mono text-xs bg-white px-3 py-2 rounded-xl border border-zinc-100">
              TFR = (Lordo + Tredicesima) ÷ 13,5
            </p>
            <p className="text-xs text-zinc-500">
              Calcolato sulla retribuzione comprensiva del rateo di tredicesima maturato nel mese.
            </p>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <h3 className="text-sm font-medium">Ferie maturate mensili</h3>
            <p className="font-mono text-xs bg-white px-3 py-2 rounded-xl border border-zinc-100">
              Maturate = (Ore sett. contratto × 4,333) ÷ 12
            </p>
            <p className="text-xs text-zinc-500">
              Il saldo residuo annuale nel <em>Riepilogo Ferie</em> è pari a{' '}
              <strong>Maturate − Godute</strong>.
            </p>
          </div>
        </div>

        {/* Contributi INPS table */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium">Stima Contributi INPS (orari)</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            L&apos;app calcola le ore medie settimanali (
            <code className="bg-zinc-100 px-1.5 py-0.5 rounded font-mono text-[11px]">
              Ore Lavorate ÷ Settimane
            </code>
            ) e applica le seguenti fasce orarie indicative (2024/2025):
          </p>
          <div className="overflow-x-auto border border-zinc-100 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-100">
                <tr>
                  <th className="px-4 py-3 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">
                    Condizione
                  </th>
                  <th className="px-4 py-3 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">
                    Totale / ora
                  </th>
                  <th className="px-4 py-3 text-[10px] uppercase tracking-widest text-zinc-400 font-medium">
                    Quota lavoratore / ora
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                <tr>
                  <td className="px-4 py-3">Oltre 24 ore/settimana (tariffa fissa)</td>
                  <td className="px-4 py-3 font-mono font-medium">1,16 €</td>
                  <td className="px-4 py-3 font-mono">0,29 €</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Fino a 24 h/sett — paga oraria ≤ 9,61 €</td>
                  <td className="px-4 py-3 font-mono font-medium">1,70 €</td>
                  <td className="px-4 py-3 font-mono">0,43 €</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Fino a 24 h/sett — paga oraria ≤ 11,70 €</td>
                  <td className="px-4 py-3 font-mono font-medium">1,92 €</td>
                  <td className="px-4 py-3 font-mono">0,48 €</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Fino a 24 h/sett — paga oraria &gt; 11,70 €</td>
                  <td className="px-4 py-3 font-mono font-medium">2,34 €</td>
                  <td className="px-4 py-3 font-mono">0,59 €</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-zinc-400">
            Quota Datore = Contributi Totali − Quota Lavoratore. Verifica sempre eventuali
            aggiornamenti annuali delle tabelle INPS ufficiali.
          </p>
        </div>
      </section>

      {/* 6. CU, Tredicesima e TFR */}
      <section
        id="istruzioni-cu-tredicesima-tfr"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-6 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">6. Come funzionano CU, Tredicesima e TFR</h2>
            <p className="text-xs text-zinc-400">
              Riepiloghi annuali, anticipi e registrazione dei pagamenti
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* CU */}
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-zinc-500" />
              <h3 className="text-sm font-medium">Certificazione Unica (CU)</h3>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Nella scheda del lavoratore, nella card <strong>Certificazione Unica</strong>, scegli
              l&apos;anno desiderato e premi <strong>Visualizza CU</strong>. Il documento
              (dichiarazione sostitutiva CCNL Lavoro Domestico) somma automaticamente tutte le
              mensilità di quell&apos;anno:
            </p>
            <ul className="list-disc list-inside text-xs text-zinc-600 space-y-1">
              <li>
                <strong>Retribuzione Lorda Totale:</strong> somma di <em>Lordo + Tredicesima</em>{' '}
                dell&apos;anno (con indicazione separata di <em>di cui Tredicesima</em>).
              </li>
              <li>
                <strong>Contributi INPS Totali Versati</strong> e{' '}
                <strong>di cui a carico Lavoratore</strong>.
              </li>
              <li>
                <strong>Netto Annuale Corrisposto:</strong>{' '}
                <code className="bg-white px-1.5 py-0.5 rounded font-mono text-[11px]">
                  (Lordo + Tredicesima) − Contributi a carico Lavoratore
                </code>
                .
              </li>
              <li>
                <strong>Quota TFR maturata nell&apos;anno:</strong> somma del TFR di tutti i cedolini
                dell&apos;anno scelto.
              </li>
            </ul>
          </div>

          {/* Tredicesima */}
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-zinc-500" />
              <h3 className="text-sm font-medium">Tredicesima (annuale e anticipo)</h3>
            </div>
            <ul className="list-disc list-inside text-xs text-zinc-600 space-y-1.5 leading-relaxed">
              <li>
                Nel riquadro <strong>Tredicesima</strong> della scheda lavoratore selezioni
                l&apos;anno: vedi la quota <strong>Maturata</strong> (somma dei ratei mensili{' '}
                <em>Lordo ÷ 12</em> dell&apos;anno).
              </li>
              <li>
                Con il pulsante <strong>Da Saldare / Saldata</strong> tieni traccia se la tredicesima
                dell&apos;anno è stata saldata.
              </li>
              <li>
                Premendo l&apos;icona stampante si apre il <strong>Prospetto Tredicesima</strong>:
                mostra esclusivamente il <strong>dovuto di quell&apos;anno</strong>.
              </li>
              <li>
                <strong>Opzione Anticipo:</strong> in alto nella schermata di stampa puoi spuntare{' '}
                <strong>&quot;Si tratta di un anticipo&quot;</strong> e digitare l&apos;
                <strong>Importo (€)</strong>. Sia l&apos;anteprima sia il PDF calcolano e mostrano
                automaticamente: <em>Tredicesima dovuta</em>, <em>Anticipo corrisposto</em> e{' '}
                <em>Residuo Tredicesima Dovuto</em>.
              </li>
            </ul>
          </div>

          {/* TFR */}
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-zinc-500" />
              <h3 className="text-sm font-medium">
                TFR: riepilogo, rivalutazione, calcolo pagamento e registro
              </h3>
            </div>
            <ul className="list-disc list-inside text-xs text-zinc-600 space-y-1.5 leading-relaxed">
              <li>
                <strong>Prospetto TFR Totale:</strong> somma del TFR maturato su tutti i cedolini
                salvati per il lavoratore.
              </li>
              <li>
                <strong>Rivalutazione TFR Annuale:</strong> per ciascun anno presente nel registro
                puoi impostare il <em>Tasso Riv.</em> (valore iniziale 1,5) e contrassegnare
                l&apos;anno come <strong>Da Liquidare</strong> o <strong>Liquidato</strong>.
              </li>
              <li>
                <strong>Stampa TFR Non Pagati:</strong> mostra i tre totali (<em>TFR Non Pagato</em>,{' '}
                <em>TFR Pagato nel Registro</em> e <em>TFR Totale Maturato</em>) e genera il modulo
                stampabile con tutte le mensilità ancora da liquidare (escludendo sia gli anni già
                segnati come <em>Liquidato</em> sia i periodi già registrati nel registro pagamenti).
              </li>
              <li>
                <strong>Calcolo Pagamento TFR e Ricevuta:</strong> seleziona <em>Mese/Anno Inizio</em>,{' '}
                <em>Mese/Anno Fine</em> e <em>Data Pagamento</em>. L&apos;importo dovuto viene
                sommato automaticamente includendo <strong>solo le mensilità non ancora pagate</strong>{' '}
                nell&apos;intervallo (eventuali mesi già liquidati vengono esclusi in automatico).
                Premi <strong>Registra pagamento e stampa ricevuta</strong> per salvare il pagamento
                nel registro e aprire subito la ricevuta da firmare.
              </li>
              <li>
                <strong>Registro Pagamenti TFR:</strong> conserva lo storico di tutti i pagamenti
                effettuati con periodo, cifra TFR e data pagamento. Da qui puoi ristampare in ogni
                momento la ricevuta oppure eliminare la voce (con richiesta di conferma).
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Stampa e PDF */}
      <section
        id="istruzioni-stampa"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-6 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <Printer className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">7. Come stampare e scaricare in PDF</h2>
            <p className="text-xs text-zinc-400">
              Tutti i 5 moduli sono impaginati su una singola pagina A4
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <h3 className="text-sm font-medium">I 5 documenti disponibili</h3>
            <ul className="space-y-1.5 text-xs text-zinc-600 list-disc list-inside">
              <li>
                <strong>Busta Paga:</strong> dal <em>Registro Buste Paga</em> clicca l&apos;icona
                stampante. Prima si apre <em>Opzioni di Stampa</em> per scegliere se includere{' '}
                <em>Contributi INPS</em>, <em>Accantonamento TFR</em> e <em>Riepilogo Ferie</em>.
              </li>
              <li>
                <strong>Certificazione Unica (CU):</strong> dalla card <em>Certificazione Unica</em>{' '}
                seleziona l&apos;anno e premi <em>Visualizza CU</em>.
              </li>
              <li>
                <strong>Prospetto Tredicesima:</strong> dalla card <em>Tredicesima</em> premi
                l&apos;icona stampante (eventualmente attiva <em>Si tratta di un anticipo</em>).
              </li>
              <li>
                <strong>TFR Non Pagati:</strong> premi <em>Stampa TFR non pagati</em>.
              </li>
              <li>
                <strong>Ricevuta Pagamento TFR:</strong> si apre dopo aver registrato un pagamento o
                premendo la stampante nel <em>Registro Pagamenti TFR</em>.
              </li>
            </ul>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-medium">Due modalità in ogni modulo</h3>
            <div className="space-y-2 text-xs text-zinc-600 leading-relaxed">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Scarica PDF (consigliato):</strong> genera e scarica subito un file PDF
                  pulito in formato A4 su una pagina singola. Funziona sempre su telefono, tablet e
                  computer, ed è perfetto da inviare o stampare.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                <p>
                  <strong>Stampa:</strong> apre direttamente la finestra di stampa del browser. Se
                  stai usando l&apos;app dentro un&apos;anteprima incorporata e la finestra di stampa
                  non si apre, usa <strong>Scarica PDF</strong> e poi stampa il file scaricato.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Eliminazioni, Mobile e Consigli */}
      <section
        id="istruzioni-sicurezza"
        className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 sm:p-8 space-y-5 scroll-mt-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-50 rounded-2xl flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5 text-zinc-600" />
          </div>
          <div>
            <h2 className="text-xl font-medium">8. Conferme di eliminazione e consigli utili</h2>
            <p className="text-xs text-zinc-400">Sicurezza dei dati e uso su più dispositivi</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-500" />
              <h3 className="text-sm font-medium">Eliminazioni sempre confermate</h3>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Per evitare cancellazioni accidentali, prima di eliminare qualsiasi riga o scheda —{' '}
              <strong>buste paga</strong>, <strong>pagamenti TFR</strong>,{' '}
              <strong>email pre-autorizzate</strong>, <strong>utenti</strong> o{' '}
              <strong>schede lavoratore</strong> — l&apos;app chiede sempre una conferma esplicita.
              Le eliminazioni confermate sono definitive.
            </p>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-zinc-600" />
              <h3 className="text-sm font-medium">Smartphone, cloud e aggiornamenti</h3>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Tutti i dati sono salvati in tempo reale nel cloud associati al tuo account Google:
              puoi accedere indistintamente da computer e cellulare e ritrovare sempre tutto
              aggiornato. Puoi anche installare l&apos;app sul telefono dal pulsante{' '}
              <strong>Installa App</strong> (o tramite <em>Aggiungi a schermata Home</em> dal
              browser).
            </p>
          </div>
        </div>

        <div className="text-[11px] text-zinc-400 leading-relaxed border-t border-zinc-100 pt-4">
          Nota: i calcoli contributivi e retributivi offerti dall&apos;app costituiscono un supporto
          gestionale basato sulle regole standard del CCNL Lavoro Domestico; per adempimenti fiscali
          o previdenziali ufficiali verifica sempre gli importi rispetto ai bollettini e alle tabelle
          INPS aggiornate per l&apos;anno in corso.
        </div>
      </section>
    </div>
  );
};
