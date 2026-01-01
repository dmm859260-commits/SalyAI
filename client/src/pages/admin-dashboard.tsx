import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Trash2, Plus, MessageSquare, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { data: stats } = useQuery<any>({ queryKey: ["/api/admin/stats"] });
  const { data: codes } = useQuery<any[]>({ queryKey: ["/api/admin/codes"] });

  const createCode = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/codes", {
        type: "vip",
        maxUses: 1
      });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/codes"] })
  });

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/chat")}>
              <ArrowRight className="w-6 h-6" />
            </Button>
            <h1 className="text-4xl font-bold text-gold">لوحة تحكم الأم (المدير)</h1>
          </div>
          <Button onClick={() => createCode.mutate()} className="bg-royal-blue h-12 px-6 rounded-xl font-bold">
            <Plus className="mr-2 w-5 h-5" /> إنشاء رمز VIP جديد
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard title="إجمالي الرموز" value={stats?.totalCodes ?? 0} />
          <StatCard title="الرموز المستخدمة" value={stats?.usedCodes ?? 0} />
          <StatCard title="المستخدمون النشطون" value={stats?.activeUsers ?? 0} />
          <StatCard title="أعضاء VIP" value={stats?.vipUsers ?? 0} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-zinc-900 border-zinc-800 shadow-2xl">
            <CardHeader className="border-b border-zinc-800 pb-4">
              <CardTitle className="text-gold flex items-center gap-2">
                <Plus className="w-5 h-5" /> إدارة رموز الوصول
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-3">
                  {codes?.map((c: any) => (
                    <div key={c.id} className="flex justify-between items-center p-4 bg-zinc-800/50 border border-zinc-700/50 rounded-xl hover:border-royal-blue/30 transition-all">
                      <div className="space-y-1">
                        <code className="text-royal-blue font-mono text-lg font-bold">{c.code}</code>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{c.type} Access</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-zinc-400 text-sm font-medium">{c.usedCount}/{c.maxUses} استخدام</span>
                        <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-500/10">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800 shadow-2xl">
            <CardHeader className="border-b border-zinc-800 pb-4">
              <CardTitle className="text-gold flex items-center gap-2">
                <MessageSquare className="w-5 h-5" /> تواصل مع المستخدمين
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center h-[360px] text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center">
                  <MessageSquare className="w-8 h-8 text-zinc-600" />
                </div>
                <div className="space-y-1">
                  <p className="text-zinc-400 font-medium">قريباً: عرض جميع محادثات المستخدمين</p>
                  <p className="text-[10px] text-zinc-600">ستتمكنين من الدخول لأي محادثة والرد مباشرة</p>
                </div>
                <Button variant="outline" className="border-zinc-800 text-zinc-500" disabled>
                  بدء تواصل مباشر
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: number }) {
  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-zinc-400 text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-white">{value}</div>
      </CardContent>
    </Card>
  );
}
