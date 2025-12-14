import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart, type CartItem } from "@/lib/cart";
import ComprehensiveCheckout from "@/components/comprehensive-checkout";
import { useToast } from "@/hooks/use-toast";

type CartDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const [, setLocation] = useLocation();
  const { items, totalItems, subtotal, updateQuantity, removeItem, clear, addSweet } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Update local state when items change
  useEffect(() => {
    setCartItems(items);
  }, [items]);

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    updateQuantity(id, newQuantity);
  };

  const deliveryFee = subtotal >= 500 ? 0 : subtotal > 0 ? 40 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      onOpenChange(false);
      setLocation("/login");
      return;
    }
    setShowCheckout(true);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-lg bg-card text-card-foreground p-6">
          <SheetHeader>
            <SheetTitle className="font-sans text-2xl font-bold">Cart{totalItems ? <span className="text-muted-foreground"> ({totalItems})</span> : ""}</SheetTitle>
          </SheetHeader>

          {cartItems.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">Your cart is empty.</div>
          ) : (
            <div className="mt-6 flex h-[calc(100vh-10rem)] flex-col">
              <div className="flex-1 space-y-3 overflow-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 rounded-lg border border-border bg-background p-4">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-16 rounded object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold leading-tight text-foreground">{item.name}</div>
                          <div className="text-xs text-muted-foreground">{item.category}</div>
                        </div>
                        <div className="text-base font-bold text-foreground">${(item.price * item.quantity).toFixed(2)}</div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <div className="min-w-6 text-center">{item.quantity}</div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>

                        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-auto p-1" onClick={() => removeItem(item.id)}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-border pt-4">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-foreground">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>

                <div className="mt-3 flex gap-2">
                  <Button size="lg" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleCheckout}>
                    Checkout
                  </Button>
                  <Button variant="outline" size="lg" onClick={clear}>
                    Clear
                  </Button>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {showCheckout && items.length > 0 && (
        <ComprehensiveCheckout
          items={items}
          onClose={() => {
            setShowCheckout(false);
            onOpenChange(false);
            clear();
          }}
        />
      )}
    </>
  );
}
