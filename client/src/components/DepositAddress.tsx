
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Wallet, AlertCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

interface DepositInstructions {
  network: string;
  token: string;
  address: string;
  note: string;
}

export default function DepositAddress() {
  const [instructions, setInstructions] = useState<DepositInstructions | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchInstructions();
  }, []);

  const fetchInstructions = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/deposit/instructions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.ok) {
        const data = await response.json();
        setInstructions(data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch deposit instructions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = async () => {
    if (instructions?.address) {
      try {
        await navigator.clipboard.writeText(instructions.address);
        toast({
          title: "Copied!",
          description: "Wallet address copied to clipboard",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to copy address",
          variant: "destructive",
        });
      }
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <div className="text-center">Loading deposit instructions...</div>
        </CardContent>
      </Card>
    );
  }

  if (!instructions) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <div className="text-center text-red-600">Failed to load deposit instructions</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Wallet className="h-5 w-5 mr-2" />
          Company Deposit Wallet
        </CardTitle>
        <CardDescription>
          Send {instructions.token} to this address on {instructions.network}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Network Badge */}
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            {instructions.network}
          </Badge>
          <Badge variant="outline">{instructions.token}</Badge>
        </div>

        {/* QR Code */}
        <div className="flex justify-center">
          <div className="bg-white p-4 rounded-lg border">
            <QRCodeSVG
              value={instructions.address}
              size={200}
              level="M"
              includeMargin={true}
            />
          </div>
        </div>

        {/* Wallet Address */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Wallet Address
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 p-3 bg-gray-50 rounded-lg border font-mono text-sm break-all">
              {instructions.address}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={copyAddress}
              className="flex-shrink-0"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Important Note */}
        <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-orange-800">
            <p className="font-medium mb-1">Important:</p>
            <p>{instructions.note}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
