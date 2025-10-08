import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Plus, LayoutDashboard } from "lucide-react";

export default function PostConnection() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="p-8 max-w-md w-full">
        <div className="text-center space-y-6">
          <div className="h-16 w-16 rounded-full bg-chart-2/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-chart-2" />
          </div>
          
          <div>
            <h2 className="text-2xl font-semibold mb-2 text-chart-2">
              Conexão Estabelecida!
            </h2>
            <p className="text-muted-foreground">
              Sua conta foi conectada com sucesso. O que deseja fazer agora?
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => setLocation("/dashboard")}
              className="w-full h-12"
              size="lg"
            >
              <LayoutDashboard className="h-5 w-5 mr-2" />
              Ver Dashboard
            </Button>

            <Button
              onClick={() => setLocation("/")}
              variant="outline"
              className="w-full h-12"
              size="lg"
            >
              <Plus className="h-5 w-5 mr-2" />
              Conectar Mais Bancos
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
