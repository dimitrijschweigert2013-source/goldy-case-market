import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bitcoin, Clock, Gift, Sword, Wallet } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Robux } from "./Robux";
import { useWallet } from "@/hooks/use-wallet";
import { usePromo } from "@/hooks/use-promo";
import { logHistory } from "@/hooks/use-history";
import { useLang } from "@/lib/i18n";
import { COINS, MIN_DEPOSIT_EUR, coinsToSend, cryptoDepositRobux, type CoinId } from "@/lib/money";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

const QUICK_EUR = [5, 10, 25, 50, 100];

type Rates = Partial<Record<CoinId, number>>;

/** Live euro price per coin from CoinGecko, refreshed every minute. */
function useLiveRates() {
  const [rates, setRates] = useState<Rates | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const ids = COINS.map((c) => c.gecko).join(",");
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=eur`);
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as Record<string, { eur?: number }>;
        const next: Rates = {};
        for (const c of COINS) {
          const eur = data[c.gecko]?.eur;
          if (eur) next[c.id] = eur;
        }
        if (alive) {
          setRates(next);
          setFailed(false);
        }
      } catch {
        if (alive) setFailed(true);
      }
    };
    load();
    const timer = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  return { rates, failed };
}

export function DepositDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t } = useLang();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-xl">
            <Wallet className="h-5 w-5 text-pointer" /> {t("dep.title")}
          </DialogTitle>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Robux className="h-3.5 w-3.5 text-robux" /> {t("dep.rate")}
          </p>
        </DialogHeader>
        <Tabs defaultValue="crypto">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="crypto" className="gap-1.5">
              <Bitcoin className="h-4 w-4 shrink-0" /> {t("dep.tabCrypto")}
            </TabsTrigger>
            <TabsTrigger value="skins" className="gap-1.5">
              <Sword className="h-4 w-4 shrink-0" /> {t("dep.tabSkins")}
              <span className="rounded-sm bg-gold/15 px-1 py-px text-[9px] font-bold uppercase leading-none text-gold">{t("dep.soon")}</span>
            </TabsTrigger>
            <TabsTrigger value="promo" className="gap-1.5">
              <Gift className="h-4 w-4 shrink-0" /> {t("dep.tabPromo")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="crypto">
            <CryptoTab />
          </TabsContent>
          <TabsContent value="skins">
            <SkinsTab />
          </TabsContent>
          <TabsContent value="promo">
            <PromoTab />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function CryptoTab() {
  return <div className="flex flex-col items-center gap-3 py-12 text-center"><Clock className="h-10 w-10 text-gold" /><h2 className="text-xl">Пополнение TOK скоро появится</h2><p className="max-w-sm text-sm text-muted-foreground">Курс TOK к евро ещё не установлен. Сейчас можно активировать промокод.</p></div>;
}

function SkinsTab() {
  const { t } = useLang();
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <Clock className="h-10 w-10 text-gold" />
      <div className="font-display text-2xl font-bold uppercase tracking-wider">{t("dep.skinsSoonTitle")}</div>
      <p className="text-sm text-muted-foreground">{t("dep.skinsSoon")}</p>
    </div>
  );
}

function PromoTab() {
  const { t, fmt } = useLang();
  const wallet = useWallet();
  const promo = usePromo();
  const [code, setCode] = useState("");

  const redeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const res = promo.redeem(code);
    if (res.ok) {
      wallet.earn(res.amount);
      logHistory({ kind: "promo", code: code.trim().toUpperCase(), amount: res.amount });
      setCode("");
      sfx.coin();
      toast.success(`${t("promo.ok")} +${fmt(res.amount)} TOK`);
    } else {
      toast.error(res.reason === "used" ? t("promo.used") : t("promo.unknown"));
    }
  };

  return (
    <form onSubmit={redeem} className="flex flex-col gap-3 pt-2">
      <p className="text-sm text-muted-foreground">{t("promo.hint")}</p>
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t("promo.placeholder")}
          className="h-11 font-display text-lg uppercase tracking-widest"
          aria-label={t("promo.placeholder")}
        />
        <Button type="submit" variant="gold" className="h-11 px-6" disabled={!code.trim()}>
          {t("promo.redeem")}
        </Button>
      </div>
    </form>
  );
}
