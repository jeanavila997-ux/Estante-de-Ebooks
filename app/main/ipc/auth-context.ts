import { verifyToken, sessionValid, getUserById, publicUser } from "../auth";
import type { User } from "../../shared/types";

export interface AuthContext {
  user: User;
  userId: number;
}

export const MSG_TROCAR_SENHA =
  "Troque a senha inicial em Configurações antes de continuar.";

export function authenticate(
  token: string,
  opts: { allowPendingPasswordChange?: boolean } = {}
): AuthContext {
  if (!token) throw new Error("Token ausente.");
  const payload = verifyToken(token);
  if (!payload || !sessionValid(token)) {
    throw new Error("Sessão expirada. Faça login novamente.");
  }
  const u = getUserById(payload.sub);
  if (!u) throw new Error("Usuário não encontrado.");
  // Enquanto a senha inicial não for trocada, só a troca de senha é liberada.
  if (u.must_change_password && !opts.allowPendingPasswordChange) {
    throw new Error(MSG_TROCAR_SENHA);
  }
  return { user: publicUser(u), userId: u.id };
}

export function requireAdmin(ctx: AuthContext) {
  if (ctx.user.role !== "admin") {
    throw new Error("Acesso restrito ao administrador.");
  }
}