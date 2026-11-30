import { useMemo, useState } from 'react';
import { ShieldCheck, UserCheck, UserX, Search } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';

export function AdminUsersPage({ defaultRole = 'ALL' }: { defaultRole?: 'ALL' | 'farmer' | 'buyer' }) {
  const { profiles, toggleUserVerified, toggleUserActive } = useApp();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>(defaultRole);

  const filtered = useMemo(() => {
    return profiles.filter((p) => {
      const matchRole = roleFilter === 'ALL' || p.role === roleFilter;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        p.fullName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        (p.businessName || '').toLowerCase().includes(q);
      return matchRole && matchQ;
    });
  }, [profiles, roleFilter, query]);

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">
            {defaultRole === 'farmer'
              ? 'Farmer Registry & Verification'
              : defaultRole === 'buyer'
                ? 'Buyer Registry & Verification'
                : 'Platform User Management'}
          </h1>
          <p className="text-sm text-[#55695C]">
            Approve platform verification status (distinct from government KYC) and manage account activity.
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-wrap gap-3 p-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[#6B7F72]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, email, business, district..."
                className="pl-9"
              />
            </div>
            <SelectInput
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-44"
            >
              <option value="ALL">All Roles</option>
              <option value="farmer">Farmers</option>
              <option value="buyer">Buyers</option>
              <option value="admin">Admins</option>
            </SelectInput>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Accounts ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {filtered.map((user) => (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[#17231B]">
                      {user.fullName} {user.businessName ? `(${user.businessName})` : ''}
                    </p>
                    <Badge variant="outline">{user.role.toUpperCase()}</Badge>
                    <Badge variant={user.platformVerified ? 'default' : 'amber'}>
                      {user.platformVerified ? 'Platform Verified' : 'Unverified'}
                    </Badge>
                    <Badge variant={user.isActive ? 'default' : 'destructive'}>
                      {user.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#55695C]">
                    {user.email} • {user.phone} • {user.district}, {user.state} • Completeness{' '}
                    {user.profileCompleteness}%
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toggleUserVerified(user.id);
                      toast({
                        title: user.platformVerified ? 'Verification Revoked' : 'Platform Verified',
                        description: user.fullName,
                        variant: 'info',
                      });
                    }}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                    {user.platformVerified ? 'Revoke Verify' : 'Verify Account'}
                  </Button>
                  {user.role !== 'admin' && (
                    <Button
                      size="sm"
                      variant={user.isActive ? 'destructive' : 'default'}
                      onClick={() => {
                        toggleUserActive(user.id);
                        toast({
                          title: user.isActive ? 'Account Suspended' : 'Account Reactivated',
                          description: user.fullName,
                          variant: 'warning',
                        });
                      }}
                    >
                      {user.isActive ? (
                        <>
                          <UserX className="h-3.5 w-3.5" />
                          Suspend
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5" />
                          Activate
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
