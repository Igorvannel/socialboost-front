"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/price-tag";
import { EmptyState } from "@/components/empty-state";
import { RowSkeleton } from "@/components/loading-skeleton";
import { api, ApiError } from "@/lib/api";
import type { UserProfile } from "@/lib/types";
import { Users } from "lucide-react";

export default function AdminUsersPage() {
  const { data: users, isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => api.get<UserProfile[]>("/api/users"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-navy">Utilisateurs</h1>
        <p className="text-sm text-brand-gray">Consultez les comptes et ajustez leur solde si nécessaire.</p>
      </div>

      <Card className="p-0">
        <CardContent className="p-0">
          {isLoading ? (
            <div>{Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)}</div>
          ) : users && users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-gray-light/60 text-left text-xs text-brand-gray">
                    <th className="px-5 py-3 font-medium">Utilisateur</th>
                    <th className="px-5 py-3 font-medium">Rôle</th>
                    <th className="px-5 py-3 font-medium">Solde</th>
                    <th className="px-5 py-3 font-medium text-right">Ajuster</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-light/60">
                  {users.map((u) => <UserRow key={u.id} user={u} />)}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState className="m-5 border-0" icon={Users} title="Aucun utilisateur" description="La liste des comptes apparaîtra ici." />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function UserRow({ user }: { user: UserProfile }) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState<number | null>(null);

  const adjust = useMutation({
    mutationFn: (value: number) => api.post(`/api/admin/users/${user.username}/balance`, { amount: value }),
    onSuccess: () => {
      toast.success("Solde ajusté.");
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Échec de l'ajustement."),
  });

  return (
    <tr>
      <td className="px-5 py-4">
        <p className="font-medium text-brand-navy">{user.username}</p>
        <p className="text-xs text-brand-gray">{user.email}</p>
      </td>
      <td className="px-5 py-4">
        <div className="flex flex-wrap gap-1">
          {user.roles.map((r) => (
            <Badge key={r} variant="blue">{r.replace("ROLE_", "")}</Badge>
          ))}
        </div>
      </td>
      <td className="px-5 py-4"><PriceTag amount={user.balance} /></td>
      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-2">
          <Input
            type="number"
            placeholder="+/- FCFA"
            className="h-9 w-28"
            onChange={(e) => setAmount(Number(e.target.value))}
          />
          <Button
            size="sm"
            variant="outline"
            disabled={amount === null || adjust.isPending}
            onClick={() => amount !== null && adjust.mutate(amount)}
          >
            Appliquer
          </Button>
        </div>
      </td>
    </tr>
  );
}
