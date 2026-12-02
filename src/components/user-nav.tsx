import Link from "next/link";
import { getOptionalUser } from "@/lib/data";
import { signOut } from "@/app/actions";

export async function UserNav() {
  const user = await getOptionalUser();

  if (!user) {
    return (
      <nav className="flex items-center gap-2">
        <Link href="/entrar" className="btn-ghost">
          Entrar
        </Link>
        <Link href="/registro" className="btn-primary hidden sm:inline-flex">
          Empieza gratis
        </Link>
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-2">
      <Link href="/proyectos" className="btn-ghost">
        Mis proyectos
      </Link>
      <form action={signOut}>
        <button className="btn text-muted hover:text-navy" title={user.email}>
          Salir
        </button>
      </form>
    </nav>
  );
}
