# Mi Plan Jax · por En Jacksonville

Herramienta para emprendedores hispanos de Jacksonville: convierte una idea en un plan de negocio con IA, en español.

**Herramientas:** Modelo de negocio (Lean Canvas) · Análisis FODA · Cliente ideal · Plan de 90 días · Pitch · Recursos locales.

**Stack:** Next.js 16 + Tailwind · Supabase (login y base de datos) · API de Claude (IA) · Hostinger (hosting Node.js).

---

## 1. Supabase

1. Crea un proyecto nuevo en Supabase (región `us-east-1`).
2. Ve a **SQL Editor**, pega todo el archivo `supabase/migrations/20261202000000_mi_plan_jax.sql` y dale **Run**.
3. En **Authentication → URL Configuration**:
   - **Site URL:** `https://emprende.enjacksonville.com`
   - **Redirect URLs:** agrega `https://emprende.enjacksonville.com/auth/confirm`
4. (Opcional) En **Authentication → Emails**, traduce al español el correo de confirmación.
5. Copia la **Project URL** y la **Publishable key** de **Project Settings → API**.

## 2. Hostinger (Cloud Startup)

1. **Websites → Create Website → Web App → Import Git Repository** y elige este repositorio.
2. Framework: Next.js (se detecta solo). Comandos: `npm run build`.
3. Agrega las variables de entorno de `.env.example` con tus valores reales.
4. Conecta el dominio `emprende.enjacksonville.com`. Como el dominio principal ya está en uso, Hostinger te dirá qué registro DNS (A o CNAME) crear para el subdominio.
5. Cada `git push` a `main` vuelve a desplegar la app.

## 3. Cambiar el plan de un miembro (mientras no hay Stripe)

En Supabase → SQL Editor:

```sql
update public.profiles set plan_id = 'emprendedor'
where id = (select id from auth.users where email = 'correo@ejemplo.com');
```

Planes y límites se editan en la tabla `public.plans` (`max_projects`, `daily_ai_actions`).

## Desarrollo local

```bash
cp .env.example .env.local   # y llena los valores
npm install
npm run dev                  # http://localhost:3000
```

## Seguridad

- Cada usuario solo ve sus propios proyectos (Row Level Security en todas las tablas).
- El usuario no puede cambiarse de plan ni borrar su historial de uso para saltarse el límite diario.
- El límite de proyectos se aplica en la base de datos, no solo en la app.
- La clave de la IA vive solo en el servidor.

## Próximos pasos

- Pagos con Stripe (checkout + webhook que actualiza `profiles.plan_id`).
- Marcar como "Miembro" la ficha del negocio en Voxel cuando alguien pague.
- Herramienta gratis: "Ruta para abrir tu negocio en Jacksonville".
