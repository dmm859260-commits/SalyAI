import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useAdminStats, useAccessCodes } from "@/hooks/use-admin";
import { useLocation } from "wouter";
import { Loader2, Users, Code, Crown, Activity, Plus, Trash2, LogOut } from "lucide-react";
import { LuxButton } from "@/components/LuxButton";
import { StatsCard } from "@/components/StatsCard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LuxInput } from "@/components/LuxInput";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { codes, createCode, deleteCode } = useAccessCodes();
  
  const [newCodeType, setNewCodeType] = useState("standard");
  const [newCodeVal, setNewCodeVal] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Auth Protection
  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = "/api/login";
    }
  }, [user, authLoading]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  const handleCreateCode = () => {
    const code = newCodeVal || Math.random().toString(36).substring(2, 10).toUpperCase();
    createCode.mutate({
      code,
      type: newCodeType,
      createdBy: user.id,
      isUsed: false,
    }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setNewCodeVal("");
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-foreground p-6 md:p-8">
      <header className="max-w-7xl mx-auto flex items-center justify-between mb-12">
        <div>
          <h1 className="text-3xl font-serif font-bold text-white">Mother Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.firstName || 'Admin'}.</p>
        </div>
        <LuxButton variant="outline" onClick={() => logout()}>
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </LuxButton>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            title="Total Users" 
            value={stats?.activeUsers || 0} 
            icon={Users} 
            trend="+12% this week"
          />
          <StatsCard 
            title="Active Codes" 
            value={stats?.totalCodes || 0} 
            icon={Code} 
            className="border-primary/20 bg-primary/5"
          />
          <StatsCard 
            title="VIP Sessions" 
            value={stats?.vipUsers || 0} 
            icon={Crown} 
            className="border-yellow-500/20"
          />
          <StatsCard 
            title="Used Codes" 
            value={stats?.usedCodes || 0} 
            icon={Activity} 
          />
        </div>

        {/* Access Codes Management */}
        <div className="glass-panel rounded-3xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold font-serif">Access Codes</h2>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <LuxButton variant="gold">
                  <Plus className="w-4 h-4 mr-2" /> Generate New
                </LuxButton>
              </DialogTrigger>
              <DialogContent className="bg-card border-white/10 text-foreground">
                <DialogHeader>
                  <DialogTitle>Generate Access Code</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Code (Optional - Auto-generated if empty)</label>
                    <LuxInput 
                      value={newCodeVal} 
                      onChange={(e) => setNewCodeVal(e.target.value)}
                      placeholder="VIP-2024-X" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Type</label>
                    <Select value={newCodeType} onValueChange={setNewCodeType}>
                      <SelectTrigger className="bg-muted border-white/10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-white/10">
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="vip">VIP (Gold)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <LuxButton 
                    className="w-full" 
                    onClick={handleCreateCode}
                    isLoading={createCode.isPending}
                  >
                    Create Code
                  </LuxButton>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="rounded-xl overflow-hidden border border-white/5 bg-black/20">
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-gray-400">Code</TableHead>
                  <TableHead className="text-gray-400">Type</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Created</TableHead>
                  <TableHead className="text-right text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {codes.data?.map((code) => (
                  <TableRow key={code.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="font-mono font-medium">{code.code}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        code.type === 'vip' 
                          ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/20' 
                          : 'bg-blue-500/20 text-blue-500 border border-blue-500/20'
                      }`}>
                        {code.type.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`flex items-center gap-2 ${code.isUsed ? 'text-red-400' : 'text-green-400'}`}>
                        <span className={`w-2 h-2 rounded-full ${code.isUsed ? 'bg-red-400' : 'bg-green-400'}`} />
                        {code.isUsed ? 'Used' : 'Available'}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(code.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <LuxButton 
                        variant="ghost" 
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        onClick={() => deleteCode.mutate(code.id)}
                        disabled={deleteCode.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </LuxButton>
                    </TableCell>
                  </TableRow>
                ))}
                {codes.data?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No codes found. Generate one to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </div>
  );
}
