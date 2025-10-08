import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { PluggyConnect } from "react-pluggy-connect";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [connectToken, setConnectToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchConnectToken = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/pluggy/connect-token');
        
        if (!response.ok) {
          throw new Error('Falha ao gerar token de conexão');
        }

        const data = await response.json();
        setConnectToken(data.accessToken);
      } catch (err) {
        console.error('Erro ao carregar:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConnectToken();
  }, []);

  const handlePluggySuccess = (itemData: any) => {
    console.log('Conexão estabelecida com sucesso:', itemData);
    
    const itemId = itemData.item?.id;
    if (itemId) {
      const existingItems = JSON.parse(localStorage.getItem('pluggy_items') || '[]');
      if (!existingItems.includes(itemId)) {
        existingItems.push(itemId);
        localStorage.setItem('pluggy_items', JSON.stringify(existingItems));
      }
    }
    
    setLocation("/post-connection");
  };

  const handlePluggyError = (error: any) => {
    console.error('Erro no widget Pluggy:', error);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold" data-testid="text-main-title">
            Pluggy Test MVP
          </h1>
          <p className="text-muted-foreground">
            Teste de integração com Pluggy.ai
          </p>
        </div>

        <div className="w-full">
          {connectToken && (
            <PluggyConnect
              connectToken={connectToken}
              includeSandbox={true}
              theme="dark"
              onSuccess={handlePluggySuccess}
              onError={handlePluggyError}
            />
          )}
        </div>
      </div>
    </div>
  );
}
