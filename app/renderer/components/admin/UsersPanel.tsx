import { useCallback, useEffect, useState } from "react";
import { Loader2, UserPlus, Trash2 } from "lucide-react";
import type { Role, User } from "../../../shared/types";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { Button } from "../ui/Button";
import { Card, CardContent } from "../ui/Card";
import { Input } from "../ui/Input";

/**
 * Gerência de logins: listar, criar e remover usuários (só admin).
 * O backend (users.ipc) já exige role admin; aqui apenas espelhamos.
 */
export default function UsersPanel() {
  const me = useAuthStore((s) => s.user);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("user");
  const [confirmRemove, setConfirmRemove] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setUsers(await api.users.list());
    } catch (e: any) {
      setError(e?.message ?? "Erro ao carregar usuários.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createUser(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    setSuccess(null);
    if (!username.trim() || password.length < 6) {
      setError("Informe usuário e senha com pelo menos 6 caracteres.");
      return;
    }
    setBusy(true);
    try {
      const created = await api.users.create(
        username.trim(),
        password,
        email.trim() || null,
        role
      );
      setSuccess(`Login "${created.username}" criado.`);
      setUsername("");
      setEmail("");
      setPassword("");
      setRole("user");
      await load();
    } catch (e: any) {
      setError(e?.message ?? "Falha ao criar usuário.");
    } finally {
      setBusy(false);
    }
  }

  async function removeUser(id: number) {
    setError(null);
    setSuccess(null);
    try {
      await api.users.remove(id);
      setSuccess("Usuário removido.");
      await load();
    } catch (e: any) {
      setError(e?.message ?? "Falha ao remover usuário.");
    } finally {
      setConfirmRemove(null);
    }
  }

  if (loading)
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Carregando usuários...
      </div>
    );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-5">
          <h2 className="font-semibold mb-1 flex items-center gap-2">
            <UserPlus className="h-4 w-4" /> Criar login
          </h2>
          <p className="text-xs text-muted-foreground mb-4">
            Crie acessos para outras pessoas. Perfis <b>usuário</b> só veem os
            ebooks <b>publicados</b>; perfis <b>admin</b> gerenciam tudo.
          </p>
          <form onSubmit={createUser} className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                Nome de usuário
              </label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ex.: maria"
                autoComplete="off"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                Email (opcional)
              </label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ex.: maria@exemplo.com"
                type="email"
                autoComplete="off"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                Senha (mín. 6 caracteres)
              </label>
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                type="password"
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Perfil</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="user">usuário (só leitura)</option>
                <option value="admin">admin (gerencia tudo)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={busy}>
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                Criar login
              </Button>
            </div>
          </form>
          {success && (
            <div className="mt-3 text-sm text-emerald-600 bg-emerald-500/10 px-3 py-2 rounded-md">
              {success}
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">
          Logins existentes ({users.length})
        </h3>
        {users.map((u) => (
          <Card key={u.id}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-medium flex items-center gap-2">
                  {u.username}
                  {u.role === "admin" && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-gold">
                      admin
                    </span>
                  )}
                  {me?.id === u.id && (
                    <span className="text-[10px] text-muted-foreground">
                      (você)
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {u.email || "sem email"}
                  {u.last_login
                    ? ` · último acesso: ${new Date(u.last_login).toLocaleDateString("pt-BR")}`
                    : " · nunca acessou"}
                </div>
              </div>
              {me?.id === u.id ? (
                <span className="text-xs text-muted-foreground italic px-2">
                  não removível
                </span>
              ) : confirmRemove === u.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-destructive">Remover?</span>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeUser(u.id)}
                  >
                    Confirmar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmRemove(null)}
                  >
                    Cancelar
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setConfirmRemove(u.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
        {users.length === 0 && (
          <div className="text-center text-muted-foreground italic py-6">
            Nenhum usuário encontrado.
          </div>
        )}
      </div>
    </div>
  );
}
