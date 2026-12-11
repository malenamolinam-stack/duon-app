# Copia nocturna a Supabase

Cada noche a las 3:17 (hora de Mérida), GitHub copia los perfiles y perros de Firestore (Google) a Supabase,
en las tablas `backup_people` y `backup_dogs`. Si alguien borra sus datos en la app, también se borran del respaldo.

- Programa: `scripts/backup-firestore-to-supabase.js`
- Horario: `.github/workflows/backup.yml`
- Hasta que exista la llave `SUPABASE_SECRET_KEY` en GitHub, la copia no hace nada (pasa en verde sin copiar).

## Para encenderla (una sola vez, 10 minutos)

**1. Un robot que solo puede LEER Firestore.** En Cloud Shell (console.cloud.google.com, ícono `>_`), de uno en uno:

```bash
gcloud config set project alpine-sentry-517314-d0
```

```bash
gcloud iam service-accounts create firestore-backup --display-name="Copia nocturna a Supabase (solo lectura)"
```

```bash
gcloud projects add-iam-policy-binding alpine-sentry-517314-d0 --member="serviceAccount:firestore-backup@alpine-sentry-517314-d0.iam.gserviceaccount.com" --role="roles/datastore.viewer" --condition=None
```

```bash
gcloud iam service-accounts add-iam-policy-binding firestore-backup@alpine-sentry-517314-d0.iam.gserviceaccount.com --role="roles/iam.workloadIdentityUser" --member="principalSet://iam.googleapis.com/projects/1035932660006/locations/global/workloadIdentityPools/github/attribute.repository/malenamolinam-stack/duon-app"
```

**2. La llave de Supabase, guardada en GitHub (nunca en el chat).**
1. Supabase → proyecto `duon` → **Project Settings → API Keys** → en **Secret keys**, crea una llamada `respaldo-github` y cópiala (empieza con `sb_secret_`).
2. GitHub → repositorio `duon-app` → **Settings → Secrets and variables → Actions → New repository secret**.
3. Name: `SUPABASE_SECRET_KEY`. Secret: pega la llave. **Add secret**.

**3. Probarla sin esperar a la noche.** GitHub → **Actions → Nightly backup to Supabase → Run workflow**.
Debe terminar en verde y decir «Copied N people and N dogs to Supabase».
