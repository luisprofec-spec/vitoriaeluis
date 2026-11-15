import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MenuContentView } from "@/components/MenuSection";
import { menuPageOrder, type MenuContent } from "@/lib/menu-layout";

export function MenuPreview({ menu, menus, id }: { menu: MenuContent; menus: {id:string;title:string;display_order:number}[]; id: string }) {
  const order=menuPageOrder([...menus.filter(m=>m.id!==id),{id,title:menu.title || "Seu novo menu",display_order:menu.display_order}]);
  return <div className="min-w-0 border-t pt-5 lg:border-l lg:border-t-0 lg:pl-6"><Tabs defaultValue="content"><TabsList className="h-auto w-full flex-wrap"><TabsTrigger value="content">Preview do Conteúdo</TabsTrigger><TabsTrigger value="position">Mapa de Posição</TabsTrigger></TabsList><TabsContent value="content" className="min-w-0 py-4"><MenuContentView menu={menu} /></TabsContent><TabsContent value="position"><h3 className="mb-4 text-lg">Onde esta div vai aparecer</h3><ol className="space-y-2">{order.map((section,i)=><li key={section.id} className={`flex items-center gap-3 border-l-4 px-4 py-3 text-sm ${section.id===id ? "border-primary bg-secondary font-semibold text-primary" : "border-border bg-muted text-muted-foreground"}`}><span>{i+1}</span><span className="break-words">{section.title}</span></li>)}</ol></TabsContent></Tabs></div>;
}