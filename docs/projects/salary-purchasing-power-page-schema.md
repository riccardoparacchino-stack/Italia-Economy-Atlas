# Schema pagina: potere d’acquisto dello stipendio

Questa specifica descrive il progetto `salary-purchasing-power` (`#/projects/salary-purchasing-power`).

## Fonti dati statiche

- **Inflazione generale HICP (`CP00`)**: [hicp-all-items-eurostat-eu.json](../../public/data/hicp-all-items-eurostat-eu.json) — Eurostat `prc_hicp_aind` (`freq=A`, `unit=INX_A_AVG`, `coicop=CP00`), 27 paesi UE, 1996–2025 (base `2015=100`).
- **Andamento medio nazionale retribuzioni**: [compensation-per-employee-eurostat-eu-countries.json](../../public/data/compensation-per-employee-eurostat-eu-countries.json) — Eurostat `nama_10r_2lp10` (`freq=A`, `nace_r2=TOTAL`, `na_item=D1_SAL_PER`, `unit=EUR`), 27 paesi UE, 2000–2024 (27/27 fino al 2023, 13/27 nel 2024).

## Logica di calcolo (Reset ad ogni aumento)

1. **Input**: serie di almeno 1 stipendio con anno di riferimento distinto, paese UE-27 e ipotesi di inflazione attesa per l'anno successivo.
2. **Baseline a gradini (`Target`)**: ad ogni variazione dello stipendio nominale nell'anno `A` (`S_base = Stipendio[A]`), il target si riallinea al nuovo stipendio; per tutti gli anni successivi `t > A` a stipendio fermo, il target cresce in modo composto secondo l'inflazione HICP (`S_base * HICP[t] / HICP[A]`).
3. **Verifica recupero agli aumenti**: nell'anno `A` di aumento, il tooltip confronta il nuovo stipendio `Stipendio[A]` con il target cumulato del ciclo precedente (`Delta recuperato` o `Ancora sotto`).
4. **Prospettiva anno successivo**: applica al `Target` dell'ultimo anno osservato (`2025`) l'inflazione attesa inserita nel form (`Target[2025] * (1 + inflazione_attesa / 100)`), distinguendo chiaramente la stima dalle osservazioni Eurostat.
5. **Inflazione cumulata da anno iniziale**: disponibile come serie opzionale attivabile tramite switch dedicato.
