import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Loader2 } from "lucide-react";
import type { Sweet } from "@shared/schema";
import { defaultSweetImage } from "./sweet-images";

interface SweetCardProps {
  sweet: Sweet;
  onPurchase?: (sweet: Sweet) => Promise<void>;
  isPurchasing?: boolean;
}

export function SweetCard({ sweet, onPurchase, isPurchasing }: SweetCardProps) {
  const [imageError, setImageError] = useState(false);
  const isOutOfStock = Number(sweet.quantity) === 0;
  const price = typeof sweet.price === "string" ? parseFloat(sweet.price) : Number(sweet.price);

  const handlePurchase = async () => {
    if (onPurchase && !isOutOfStock) {
      await onPurchase(sweet);
    }
  };

  return (
    <Card
      className="group overflow-visible hover-elevate"
      data-testid={`card-sweet-${sweet.id}`}
    >
      <div className="aspect-square overflow-hidden rounded-t-md">
        <img
          src={imageError ? defaultSweetImage : sweet.imageUrl}
          alt={sweet.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={() => setImageError(true)}
        />
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-lg line-clamp-1">{sweet.name}</h3>
          <Badge variant="secondary" className="shrink-0">
            {sweet.category}
          </Badge>
        </div>
        {sweet.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {sweet.description}
          </p>
        )}
        <div className="flex items-center justify-between gap-2 mt-auto">
          <div>
            <p className="text-xl font-bold">${price.toFixed(2)}</p>
            <p
              className={`text-sm ${isOutOfStock ? "text-destructive" : "text-muted-foreground"}`}
            >
              {isOutOfStock ? "Out of Stock" : `In Stock: ${sweet.quantity}`}
            </p>
          </div>
          {onPurchase && (
            <Button
              size="default"
              disabled={isOutOfStock || isPurchasing}
              onClick={handlePurchase}
              data-testid={`button-purchase-${sweet.id}`}
            >
              {isPurchasing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Buy
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
