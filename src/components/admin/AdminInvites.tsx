import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Mail, ShieldCheck, UserMinus, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { inviteSchema, canRevokeAdmin } from "@/lib/wedding-rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export function AdminInvites() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const query = useQuery({
    queryKey: ["panel-admins"],
    queryFn: async () => {
      const [{ data, error }, session] = await Promise.all([
        supabase.from("panel_admins").select("*").order("created_at"),
        supabase.auth.getUser(),
      ]);
      if (error) throw error;
      return { admins: data ?? [], userId: session.data.user?.id ?? "", ownEmail: session.data.user?.email ?? "" };
    },
  });
  const inviteLink = (address: string, token: string) => `${window.location.origin}/login?email=${encodeURIComponent(address)}&invite=${encodeURIComponent(token)}`;
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); toast.success("Link copiado!"); }
    catch { setLink(value); toast.error("Selecione e copie o link."); }
  };
  const invite = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = inviteSchema.safeParse({ email });
    if (!parsed.success || !query.data?.userId) { toast.error("Informe um e-mail válido."); return; }
    const existing = query.data.admins.find(a => a.email.toLowerCase() === parsed.data.email);
    if (existing) { setLink(inviteLink(existing.email, existing.invite_token)); return; }
    setBusy(true);
    const { data, error } = await supabase.from("panel_admins").insert({
      email: parsed.data.email,
      display_name: displayName.trim(),
      role: "admin",
      invited_by: query.data.userId,
      invited_by_email: query.data.ownEmail,
      status: "invited",
    }).select("email,invite_token").single();
    setBusy(false);
    if (error || !data) { toast.error("Não foi possível tornar administrador."); return; }
    setLink(inviteLink(data.email, data.invite_token));
    setEmail("");
    setDisplayName("");
    toast.success("Administrador convidado!");
    qc.invalidateQueries({ queryKey: ["panel-admins"] });
  };
  const revoke = async (id: string, userId: string | null, role: string) => {
    if (role === "principal" || !canRevokeAdmin(query.data?.userId ?? "", userId)) return;
    if (!window.confirm("Revogar acesso deste administrador?")) return;
    const { error } = await supabase.rpc("revoke_panel_admin", { _id: id });
    if (error) { toast.error("Não foi possível revogar o acesso."); return; }
    setLink("");
    toast.success("Acesso revogado.");
    qc.invalidateQueries({ queryKey: ["panel-admins"] });
  };

  return (
    <section className="space-y-5 border-t pt-8">
      <h3 className="flex items-center gap-2 text-xl"><ShieldCheck className="h-5 w-5 text-gold" />Administradores do Painel</h3>
      <form onSubmit={invite} className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <div className="space-y-2"><Label htmlFor="admin-name">Nome no painel</Label><Input id="admin-name" maxLength={80} placeholder="Nome do noivo(a) ou administrador" value={displayName} onChange={e => setDisplayName(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="admin-email">E-mail do administrador</Label><Input id="admin-email" type="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></div>
        <Button disabled={busy || query.isPending} type="submit"><Mail className="h-4 w-4" />Tornar Administrador</Button>
      </form>
      {link && <div className="space-y-2"><Input aria-label="Link Direto de Acesso" value={link} readOnly /><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => copy(link)}><Copy className="h-4 w-4" />Copiar Link</Button><Button variant="outline" asChild><a href={`https://wa.me/?text=${encodeURIComponent(`Acesso ao Painel dos Noivos: ${link}`)}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />Enviar por WhatsApp</a></Button></div></div>}
      {query.isError && <p role="alert" className="text-destructive">Não foi possível carregar administradores.</p>}
      <div className="divide-y">
        {query.data?.admins.map(a => <AdminRow key={a.id} admin={a} ownUserId={query.data?.userId ?? ""} inviteLink={inviteLink} copy={copy} setLink={setLink} revoke={revoke} />)}
      </div>
    </section>
  );
}

type Admin = {
  id: string;
  email: string;
  display_name: string;
  role: string;
  status: string;
  user_id: string | null;
  invite_token: string;
};

function AdminRow({ admin: a, ownUserId, inviteLink, copy, setLink, revoke }: {
  admin: Admin;
  ownUserId: string;
  inviteLink: (email: string, token: string) => string;
  copy: (value: string) => Promise<void>;
  setLink: (value: string) => void;
  revoke: (id: string, userId: string | null, role: string) => Promise<void>;
}) {
  const qc = useQueryClient();
  const [name, setName] = useState(a.display_name);
  const [saving, setSaving] = useState(false);
  const saveName = async () => {
    const display_name = name.trim();
    if (display_name === a.display_name) return;
    setSaving(true);
    const { error } = await supabase.from("panel_admins").update({ display_name }).eq("id", a.id);
    setSaving(false);
    if (error) { toast.error("Não foi possível salvar o nome."); return; }
    toast.success("Nome no painel salvo.");
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["panel-admins"] }),
      qc.invalidateQueries({ queryKey: ["connected-account"] }),
    ]);
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex max-w-md gap-2">
          <Input aria-label={`Nome no painel de ${a.email}`} maxLength={80} placeholder="Nome no painel" value={name} onChange={e => setName(e.target.value)} />
          <Button variant="outline" size="sm" disabled={saving || name.trim() === a.display_name} onClick={saveName}>Salvar nome</Button>
        </div>
        <p className="break-all text-sm">{a.email}</p>
        <div className="mt-1 flex gap-2"><Badge variant={a.role === "principal" ? "default" : "secondary"}>{a.role === "principal" ? "Administrador Principal" : "Administrador"}</Badge><span className="text-xs text-muted-foreground">{a.status === "active" ? "Ativo" : "Convidado"}{a.user_id === ownUserId ? " · Você" : ""}</span></div>
      </div>
      <div className="flex gap-2">
        <Button size="icon" variant="outline" title="Copiar link de acesso" aria-label={`Copiar acesso de ${a.email}`} onClick={() => { const url = inviteLink(a.email, a.invite_token); setLink(url); copy(url); }}><Copy className="h-4 w-4" /></Button>
        {a.role !== "principal" && canRevokeAdmin(ownUserId, a.user_id) && <Button size="sm" variant="ghost" onClick={() => revoke(a.id, a.user_id, a.role)}><UserMinus className="h-4 w-4" />Revogar</Button>}
      </div>
    </div>
  );
}
