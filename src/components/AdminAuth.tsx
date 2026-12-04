import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { KeyRound, Mail } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inviteSchema } from "@/lib/wedding-rules";

type Mode="in"|"up"|"otp"|"reset"|"update";
export function AdminAuth(){
 const nav=useNavigate();const [mode,setMode]=useState<Mode>("in");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [busy,setBusy]=useState(false);const checking=false;const [notice,setNotice]=useState("");
 useEffect(()=>{const params=new URLSearchParams(window.location.search);setEmail(params.get("email") ?? "");if(params.get("recovery")==="1" || window.location.hash.includes("type=recovery"))setMode("update");},[]);
 useEffect(()=>{const recovery=new URLSearchParams(window.location.search).get("recovery")==="1" || window.location.hash.includes("type=recovery");if(mode!=="update" && !notice && !recovery){void supabase.auth.getUser().then(({data})=>{if(data.user)void nav({to:"/admin"});});}},[mode,notice,nav]);
 const submit=async(event:React.FormEvent)=>{event.preventDefault();setNotice("");if(mode!=="update" && !inviteSchema.safeParse({email}).success){toast.error("Informe um e-mail válido.");return;}setBusy(true);const address=email.trim().toLowerCase();try{
 if(mode==="update"){const {error}=await supabase.auth.updateUser({password});if(error)throw error;toast.success("Senha atualizada!");await nav({to:"/admin"});}
 else if(mode==="otp"){const {error}=await supabase.auth.signInWithOtp({email:address,options:{shouldCreateUser:true,emailRedirectTo:`${window.location.origin}/auth`}});if(error)throw error;setNotice("Confira o link enviado ao seu e-mail.");}
 else if(mode==="reset"){const {error}=await supabase.auth.resetPasswordForEmail(address,{redirectTo:`${window.location.origin}/auth?recovery=1`});if(error)throw error;setNotice("Se houver uma conta, enviaremos o link para redefinir a senha.");}
 else if(mode==="up"){const {data,error}=await supabase.auth.signUp({email:address,password,options:{emailRedirectTo:`${window.location.origin}/auth`}});if(error)throw error;if(data.session){await supabase.rpc("claim_admin_invite");await nav({to:"/admin"});}else setNotice("Confirme seu e-mail pelo link enviado para ativar o acesso.");}
 else{const {error}=await supabase.auth.signInWithPassword({email:address,password});if(error)throw error;await supabase.rpc("claim_admin_invite");await nav({to:"/admin"});}
 }catch{toast.error(mode==="in" ? "E-mail ou senha incorretos. Você pode redefinir a senha." : "Não foi possível concluir. Confira seu e-mail ou tente recuperar a senha.");}finally{setBusy(false);}};
 const title=mode==="up" ? "Primeiro Acesso — Defina sua senha de administrador" : mode==="otp" ? "Entrar com link por e-mail" : mode==="reset" ? "Redefinir senha" : mode==="update" ? "Defina sua nova senha" : "Entrar";
 return <div className="flex min-h-screen items-center justify-center bg-background px-5 py-10"><Card className="w-full max-w-md p-7"><p className="eyebrow text-center">Painel dos Noivos</p><h1 className="mt-3 break-words text-center text-3xl">{title}</h1><form className="mt-6 space-y-4" onSubmit={submit}>{mode!=="update" && <div className="space-y-2"><Label htmlFor="auth-email">E-mail</Label><Input id="auth-email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></div>}{mode!=="otp" && mode!=="reset" && <div className="space-y-2"><Label htmlFor="auth-password">{mode==="update"||mode==="up" ? "Nova senha" : "Senha"}</Label><Input id="auth-password" type="password" required minLength={8} autoComplete={mode==="in" ? "current-password" : "new-password"} value={password} onChange={e=>setPassword(e.target.value)}/></div>}{notice && <p role="status" className="text-sm text-success">{notice}</p>}<Button type="submit" className="h-auto w-full whitespace-normal py-3" disabled={busy||checking}>{busy ? "Aguarde…" : mode==="up" ? "Definir senha e acessar" : mode==="update" ? "Salvar nova senha" : mode==="otp"||mode==="reset" ? "Enviar link por e-mail" : "Entrar"}</Button></form><div className="mt-4 space-y-1"><Button variant="ghost" className="h-auto w-full whitespace-normal text-sm" onClick={()=>setMode("otp")}><Mail className="h-4 w-4"/>Entrar com link por e-mail</Button><Button variant="ghost" className="h-auto w-full whitespace-normal text-sm" onClick={()=>setMode("reset")}><KeyRound className="h-4 w-4"/>Esqueci / Redefinir senha</Button>{mode!=="up" && <Button variant="ghost" className="h-auto w-full whitespace-normal text-sm" onClick={()=>setMode("up")}>Primeiro acesso (convidado) — definir senha</Button>}{mode!=="in" && <Button variant="ghost" className="w-full text-sm" onClick={()=>setMode("in")}>Voltar para entrar com senha</Button>}</div></Card></div>;
}
