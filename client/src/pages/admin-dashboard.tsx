import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Trash2, Plus } from "lucide-react";

export default function AdminDashboard() {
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
          <h1 className="text-4xl font-bold text-gold">Admin Dashboard (Mother)</h1>
          <Button onClick={() => createCode.mutate()} className="bg-royal-blue">
            <Plus className="mr-2" /> Generate VIP Code
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Total Codes" value={stats?.totalCodes ?? 0} />
          <StatCard title="Used Codes" value={stats?.usedCodes ?? 0} />
          <StatCard title="Active Users" value={stats?.activeUsers ?? 0} />
          <StatCard title="VIP Users" value={stats?.vipUsers ?? 0} />
        </div>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-gold">Access Codes Management</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="space-y-2">
                {codes?.map((c: any) => (
                  <div key={c.id} className="flex justify-between items-center p-3 bg-zinc-800 rounded-md">
                    <code className="text-royal-blue font-mono">{c.code}</code>
                    <div className="flex items-center gap-4">
                      <span className="text-zinc-400 text-sm">{c.type} - {c.usedCount}/{c.maxUses}</span>
                      <Button variant="ghost" size="icon" className="text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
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
