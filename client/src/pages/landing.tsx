import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { heroImages } from "@/components/sweet-images";
import { ShoppingBag, Sparkles, BarChart3, Candy } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface FloatingSweet {
  id: number;
  src: string;
  alt: string;
  baseX: number;
  baseY: number;
  size: number;
  delay: number;
}

export default function Landing() {
  const { user } = useAuth();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [floatingSweets, setFloatingSweets] = useState<FloatingSweet[]>([]);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const letterPositions = generateLetterPositions("SWEET SHOP");
    const sweets: FloatingSweet[] = letterPositions.map((pos, index) => ({
      id: index,
      src: heroImages[index % heroImages.length].src,
      alt: heroImages[index % heroImages.length].alt,
      baseX: pos.x,
      baseY: pos.y,
      size: 50 + Math.random() * 30,
      delay: Math.random() * 2,
    }));
    setFloatingSweets(sweets);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (heroRef.current) {
      const rect = heroRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  const getProximityTransform = (baseX: number, baseY: number) => {
    const dx = mousePos.x - baseX;
    const dy = mousePos.y - baseY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxDistance = 200;
    const strength = Math.max(0, 1 - distance / maxDistance);
    const moveX = -dx * strength * 0.15;
    const moveY = -dy * strength * 0.15;
    const scale = 1 + strength * 0.2;
    return { moveX, moveY, scale };
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16">
            <Link href="/" className="flex items-center gap-2">
              <Candy className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">Sweet Shop</span>
            </Link>
            <div className="flex items-center gap-2 flex-wrap">
              <ThemeToggle />
              {user ? (
                <Link href="/catalog">
                  <Button data-testid="button-browse-sweets">Browse Sweets</Button>
                </Link>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" data-testid="link-login">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button data-testid="link-register">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <section
        ref={heroRef}
        onMouseMove={handleMouseMove}
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        
        <div className="absolute inset-0 pointer-events-none">
          {floatingSweets.map((sweet) => {
            const { moveX, moveY, scale } = getProximityTransform(
              sweet.baseX,
              sweet.baseY
            );
            return (
              <div
                key={sweet.id}
                className="absolute transition-transform duration-300 ease-out"
                style={{
                  left: sweet.baseX,
                  top: sweet.baseY,
                  width: sweet.size,
                  height: sweet.size,
                  transform: `translate(${moveX}px, ${moveY}px) scale(${scale})`,
                  animationDelay: `${sweet.delay}s`,
                }}
              >
                <img
                  src={sweet.src}
                  alt={sweet.alt}
                  className="w-full h-full object-cover rounded-full shadow-lg animate-float"
                  style={{ animationDelay: `${sweet.delay}s` }}
                />
              </div>
            );
          })}
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            Discover the
            <span className="text-primary block mt-2">Sweetest Treats</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Indulge in our handcrafted collection of premium sweets, chocolates,
            and confections. Every bite is a moment of pure joy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href={user ? "/catalog" : "/register"}>
              <Button size="lg" className="text-lg px-8" data-testid="button-hero-cta">
                <ShoppingBag className="mr-2 h-5 w-5" />
                Start Shopping
              </Button>
            </Link>
            <Link href="/catalog">
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 backdrop-blur-md"
                data-testid="button-view-collection"
              >
                View Collection
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Why Choose Sweet Shop?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We bring you the finest selection of sweets with an experience
              that&apos;s as delightful as our treats.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Sparkles className="h-8 w-8" />}
              title="Fresh Daily"
              description="All our sweets are made fresh daily using the finest ingredients for maximum flavor and quality."
            />
            <FeatureCard
              icon={<ShoppingBag className="h-8 w-8" />}
              title="Easy Ordering"
              description="Browse our collection, add to cart, and checkout in just a few clicks. Sweet shopping made simple."
            />
            <FeatureCard
              icon={<BarChart3 className="h-8 w-8" />}
              title="Track Inventory"
              description="Admins can easily manage stock, add new products, and keep everything running smoothly."
            />
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Popular Treats
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Discover our most loved sweets that keep customers coming back for
              more.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {heroImages.slice(0, 4).map((image, index) => (
              <div
                key={index}
                className="group bg-card rounded-md border border-card-border overflow-hidden hover-elevate"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg">{image.alt}</h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    Premium quality
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/catalog">
              <Button variant="outline" size="lg" data-testid="button-view-all-sweets">
                View All Sweets
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-muted/50 py-12 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Candy className="h-6 w-6 text-primary" />
              <span className="font-bold">Sweet Shop</span>
            </div>
            <p className="text-muted-foreground text-sm">
              Crafted with love for sweet lovers everywhere.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-card rounded-md border border-card-border p-6 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

function generateLetterPositions(text: string) {
  const positions: { x: number; y: number }[] = [];
  const words = text.split(" ");
  let totalIndex = 0;

  words.forEach((word, wordIndex) => {
    const letters = word.split("");
    letters.forEach((_, letterIndex) => {
      const baseX = 100 + (wordIndex * 400) + (letterIndex * 60);
      const baseY = 200 + Math.sin(totalIndex * 0.5) * 50 + Math.random() * 100;
      positions.push({
        x: Math.min(baseX, typeof window !== "undefined" ? window.innerWidth - 100 : 1000),
        y: baseY,
      });
      totalIndex++;
    });
  });

  return positions;
}
