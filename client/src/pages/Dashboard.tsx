import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Building2, Clock, AlertCircle, DollarSign, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Item {
  id: string;
  connector: {
    id: number;
    name: string;
    primaryColor?: string;
  };
  status: string;
  executionStatus: string;
  lastUpdatedAt?: string;
  createdAt: string;
}

interface Account {
  id: string;
  type: string;
  name: string;
  balance: number;
  currencyCode: string;
  itemId: string;
}

interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  currencyCode: string;
  status?: string;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [items, setItems] = useState<Item[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    if (items.length > 0 && !selectedItemId) {
      const firstItem = items[0];
      setSelectedItemId(firstItem.id);
      loadAccounts(firstItem.id);
    }
  }, [items, selectedItemId]);

  useEffect(() => {
    if (accounts.length > 0 && !selectedAccountId) {
      const firstAccount = accounts[0];
      setSelectedAccountId(firstAccount.id);
      loadTransactions(firstAccount.id);
    }
  }, [accounts, selectedAccountId]);

  const loadItems = async () => {
    try {
      const itemIds = JSON.parse(localStorage.getItem('pluggy_items') || '[]');
      
      if (itemIds.length === 0) {
        setItems([]);
        setIsLoading(false);
        return;
      }

      const itemPromises = itemIds.map((itemId: string) =>
        fetch(`/api/pluggy/item/${itemId}`)
          .then(res => res.json())
          .catch(err => {
            console.error(`Erro ao buscar item ${itemId}:`, err);
            return null;
          })
      );

      const itemsData = await Promise.all(itemPromises);
      const validItems = itemsData.filter(item => item && !item.error);
      
      setItems(validItems);
      setIsLoading(false);
    } catch (error) {
      console.error("Erro ao carregar items:", error);
      setItems([]);
      setIsLoading(false);
    }
  };

  const loadAccounts = async (itemId: string) => {
    try {
      setIsLoadingAccounts(true);
      const response = await fetch(`/api/pluggy/items/${itemId}/accounts`);
      if (response.ok) {
        const data = await response.json();
        setAccounts(data.results || []);
      }
    } catch (error) {
      console.error("Erro ao carregar accounts:", error);
      setAccounts([]);
    } finally {
      setIsLoading(false);
      setIsLoadingAccounts(false);
    }
  };

  const loadTransactions = async (accountId: string) => {
    try {
      setIsLoadingTransactions(true);
      setSelectedAccountId(accountId);
      const response = await fetch(`/api/pluggy/transactions?accountId=${accountId}`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.results || []);
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error("Erro ao carregar transações:", error);
      setTransactions([]);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const selectItem = async (itemId: string) => {
    setSelectedItemId(itemId);
    setSelectedAccountId(null);
    setAccounts([]);
    setTransactions([]);
    await loadAccounts(itemId);
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "UPDATED":
      case "SUCCESS":
        return "text-chart-2";
      case "OUTDATED":
        return "text-orange-500";
      case "LOGIN_ERROR":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toUpperCase()) {
      case "UPDATED":
      case "SUCCESS":
        return "Atualizada";
      case "OUTDATED":
        return "Desatualizada";
      case "LOGIN_ERROR":
        return "Erro";
      default:
        return status;
    }
  };

  const formatCurrency = (amount: number, currencyCode: string = "BRL") => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: currencyCode,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy", { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const getItemsCount = () => {
    return `${items.length} de ${items.length}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-96 lg:col-span-1" />
            <Skeleton className="h-96 lg:col-span-2" />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0 && !isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center">
          <div className="space-y-6">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold mb-2">
                Nenhum banco conectado
              </h2>
              <p className="text-muted-foreground">
                Conecte sua primeira conta bancária para visualizar suas transações e gerenciar suas finanças.
              </p>
            </div>
            <Button onClick={() => setLocation("/")} size="lg" className="w-full">
              <Plus className="h-5 w-5 mr-2" />
              Conectar primeiro banco
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Button onClick={() => setLocation("/")} size="lg">
            <Plus className="h-5 w-5 mr-2" />
            Conectar conta
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Items</h2>
                <span className="text-sm text-muted-foreground">{getItemsCount()}</span>
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const isOutdated = item.executionStatus === "OUTDATED";
                  const isSelected = selectedItemId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => selectItem(item.id)}
                      className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-primary/10 border-primary' 
                          : 'bg-card hover:bg-accent/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                            isSelected ? 'bg-primary/20' : 'bg-primary/10'
                          }`}>
                            <Building2 className={`h-5 w-5 ${isSelected ? 'text-primary' : 'text-primary'}`} />
                          </div>
                          <div>
                            <p className="font-medium">{item.connector.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-xs ${getStatusColor(item.executionStatus)}`}>
                                {getStatusLabel(item.executionStatus)}
                              </span>
                            </div>
                          </div>
                        </div>
                        {isOutdated && (
                          <AlertCircle className="h-5 w-5 text-orange-500" />
                        )}
                      </div>
                      {item.lastUpdatedAt && (
                        <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>Última atualização: {formatDate(item.lastUpdatedAt)}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card className="p-6 lg:col-span-2">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">Detalhes das contas</h2>
                
                {isLoadingAccounts ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : accounts.length > 0 ? (
                  <div className="space-y-4">
                    {accounts.map((account) => {
                      const isSelected = selectedAccountId === account.id;
                      return (
                        <div
                          key={account.id}
                          className={`p-4 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                            isSelected 
                              ? 'bg-primary/10 border-primary' 
                              : 'bg-muted/50 hover:bg-muted'
                          }`}
                          onClick={() => loadTransactions(account.id)}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                              isSelected ? 'bg-primary/20' : 'bg-primary/10'
                            }`}>
                              <DollarSign className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{account.name}</p>
                              <p className="text-sm text-muted-foreground">{account.type}</p>
                            </div>
                          </div>
                          <p className="text-lg font-semibold">
                            {formatCurrency(account.balance, account.currencyCode)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Nenhuma conta encontrada</p>
                )}
              </div>

              {isLoadingTransactions ? (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Transações</h3>
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                </div>
              ) : transactions.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Transações</h3>
                  <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-muted">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium">Data</th>
                            <th className="px-4 py-3 text-left text-sm font-medium">Descrição</th>
                            <th className="px-4 py-3 text-left text-sm font-medium">Categoria</th>
                            <th className="px-4 py-3 text-right text-sm font-medium">Valor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {transactions.slice(0, 10).map((transaction) => (
                            <tr key={transaction.id} className="hover:bg-muted/50 transition-colors">
                              <td className="px-4 py-3 text-sm">{formatDate(transaction.date)}</td>
                              <td className="px-4 py-3 text-sm">{transaction.description}</td>
                              <td className="px-4 py-3 text-sm text-muted-foreground">
                                {transaction.category || "Transfers"}
                              </td>
                              <td className="px-4 py-3 text-sm text-right font-medium">
                                {formatCurrency(transaction.amount, transaction.currencyCode)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
