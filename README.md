# Mi Plan Jax · por En Jacksonville

Herramienta para emprendedores hispanos de Jacksonville: convierte una idea en un plan de negocio con IA, en español.

**Herramientas:** Modelo de negocio (Lean Canvas) · Análisis FODA · Cliente ideal · Plan de 90 días · Pitch · Recursos locales.

**Stack:** Next.js 16 + Tailwind · MySQL de Hostinger (Drizzle) · Better Auth (login, verificación de correo, recuperar contraseña) · API de Claude (IA) · Hostinger Cloud (Node.js).

---

## 1. Base de datos (una sola vez)

1. En hPanel → **Bases de datos → phpMyAdmin**, entra a tu base de datos.
2. Pestaña **SQL** → pega todo el contenido de `sql/schema.sql` → **Continuar**.
   Se crean 8 tablas: `user`, `session`, `account`, `verification`, `rateLimit` (login) y `projects`, `modules`, `ai_usage` (la app).

## 2. Correo

Crea en Hostinger un buzón, por ejemplo `hola@enjacksonville.com`. La app lo usa para enviar el enlace de confirmación de cuenta y el de recuperar contraseña.

## 3. Hostinger (Cloud Startup)

1. **Websites → Create Website → Web App → Import Git Repository** y elige `oswarnieves/EnJax`.
2. Framework: Next.js (se detecta solo).
3. Agrega las variables de entorno de `.env.example` con tus valores reales (contraseñas solo ahí, nunca en el código).
4. Conecta el dominio `emprende.enjacksonville.com`.
5. Cada `git push` a `main` vuelve a desplegar la app.

## 4. Cambiar el plan de un miembro (mientras no hay Stripe)

En phpMyAdmin → SQL:

```sql
UPDATE `user` SET planId = 'emprendedor' WHERE email = 'correo@ejemplo.com';
```

Los límites de cada plan están en `src/lib/plans.ts`:

| Plan | Proyectos | Acciones de IA al día |
|---|---|---|
| gratis | 1 | 3 |
| emprendedor | 5 | 25 |
| pro | 25 | 100 |

## Desarrollo local

```bash
cp .env.example .env.local   # y llena los valores (en local, sin SMTP los enlaces salen en la consola)
npm install
npm run dev                  # http://localhost:3000
```

Nota: el build usa webpack (`next build --webpack`) porque el servidor de Hostinger no puede cargar el compilador nativo de Turbopack.

Si cambias `src/db/schema.ts`: `npx drizzle-kit push` (tablas de la app). Si actualizas Better Auth: `node scripts/auth-migrate.mjs` (tablas de login).

## Seguridad

- Cada consulta filtra por el usuario de la sesión: nadie ve ni modifica proyectos ajenos.
- El usuario no puede cambiar su propio plan (`planId` no se acepta desde formularios).
- El límite de proyectos se verifica dentro de una transacción; el de IA solo cuenta respuestas exitosas.
- Contraseñas con hash, login bloqueado hasta confirmar el correo, límite de intentos.
- La clave de la IA y la de la base de datos viven solo en el servidor.

## Próximos pasos

- Pagos con Stripe (checkout + webhook que actualiza `user.planId`).
- Marcar como "Miembro" la ficha del negocio en Voxel cuando alguien pague.
- Herramienta gratis: "Ruta para abrir tu negocio en Jacksonville".
