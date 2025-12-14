import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SWEET_CATEGORIES, insertSweetSchema, type Sweet } from "@shared/schema";
import { categoryImages, defaultSweetImage } from "@/components/sweet-images";
import {
  Candy,
  Package,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ShoppingBag,
  Loader2,
  PackagePlus,
} from "lucide-react";

const sweetFormSchema = insertSweetSchema.extend({
  price: z.coerce.number().positive("Price must be positive"),
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative"),
});

type SweetFormValues = z.infer<typeof sweetFormSchema>;

export default function Admin() {
  const { user, logout, isAdmin, token } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);
  const [restockingSweet, setRestockingSweet] = useState<Sweet | null>(null);
  const [restockQuantity, setRestockQuantity] = useState(0);

  const { data: sweets, isLoading } = useQuery<Sweet[]>({
    queryKey: ["/api/sweets"],
  });

  const addMutation = useMutation({
    mutationFn: async (data: SweetFormValues) => {
      return apiRequest("POST", "/api/sweets", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sweets"] });
      setIsAddOpen(false);
      toast({ title: "Sweet added successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add sweet", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<SweetFormValues> }) => {
      return apiRequest("PUT", `/api/sweets/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sweets"] });
      setEditingSweet(null);
      toast({ title: "Sweet updated successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update sweet", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/sweets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sweets"] });
      toast({ title: "Sweet deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete sweet", description: error.message, variant: "destructive" });
    },
  });

  const restockMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      return apiRequest("POST", `/api/sweets/${id}/restock`, { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sweets"] });
      setRestockingSweet(null);
      setRestockQuantity(0);
      toast({ title: "Stock updated successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to restock", description: error.message, variant: "destructive" });
    },
  });

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              You need administrator privileges to access this page.
            </p>
            <Link href="/catalog">
              <Button>Go to Catalog</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-4 border-b border-sidebar-border">
            <Link href="/" className="flex items-center gap-2">
              <Candy className="h-6 w-6 text-primary" />
              <span className="font-bold">Sweet Shop</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive data-testid="link-all-sweets">
                      <Package className="h-4 w-4" />
                      <span>All Sweets</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => setIsAddOpen(true)} data-testid="button-add-sweet-sidebar">
                      <Plus className="h-4 w-4" />
                      <span>Add Sweet</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/catalog" data-testid="link-catalog">
                        <ShoppingBag className="h-4 w-4" />
                        <span>View Catalog</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleLogout} data-testid="button-logout-sidebar">
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b border-border h-16">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-lg font-semibold">Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {user?.username}
              </span>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Sweet Inventory</h2>
                  <p className="text-muted-foreground">
                    Manage your sweet collection
                  </p>
                </div>
                <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-sweet">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Sweet
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Add New Sweet</DialogTitle>
                      <DialogDescription>
                        Fill in the details to add a new sweet to your inventory.
                      </DialogDescription>
                    </DialogHeader>
                    <SweetForm
                      onSubmit={(data) => addMutation.mutate(data)}
                      isLoading={addMutation.isPending}
                    />
                  </DialogContent>
                </Dialog>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : sweets && sweets.length > 0 ? (
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sweets.map((sweet) => (
                        <TableRow key={sweet.id} data-testid={`row-sweet-${sweet.id}`}>
                          <TableCell>
                            <img
                              src={sweet.imageUrl || defaultSweetImage}
                              alt={sweet.name}
                              className="w-12 h-12 object-cover rounded-md"
                            />
                          </TableCell>
                          <TableCell className="font-medium">{sweet.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{sweet.category}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            ${parseFloat(String(sweet.price)).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge
                              variant={Number(sweet.quantity) === 0 ? "destructive" : "secondary"}
                            >
                              {sweet.quantity}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setRestockingSweet(sweet);
                                  setRestockQuantity(0);
                                }}
                                data-testid={`button-restock-${sweet.id}`}
                              >
                                <PackagePlus className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setEditingSweet(sweet)}
                                data-testid={`button-edit-${sweet.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    data-testid={`button-delete-${sweet.id}`}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Sweet</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete &quot;{sweet.name}&quot;? This action
                                      cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteMutation.mutate(sweet.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              ) : (
                <Card className="p-12 text-center">
                  <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No sweets yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start by adding your first sweet to the inventory.
                  </p>
                  <Button onClick={() => setIsAddOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Sweet
                  </Button>
                </Card>
              )}
            </div>
          </main>
        </div>

        <Dialog open={!!editingSweet} onOpenChange={() => setEditingSweet(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Sweet</DialogTitle>
              <DialogDescription>
                Update the details for this sweet.
              </DialogDescription>
            </DialogHeader>
            {editingSweet && (
              <SweetForm
                defaultValues={{
                  name: editingSweet.name,
                  category: editingSweet.category,
                  price: parseFloat(String(editingSweet.price)),
                  quantity: Number(editingSweet.quantity),
                  imageUrl: editingSweet.imageUrl,
                  description: editingSweet.description || "",
                }}
                onSubmit={(data) => updateMutation.mutate({ id: editingSweet.id, data })}
                isLoading={updateMutation.isPending}
              />
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={!!restockingSweet} onOpenChange={() => setRestockingSweet(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Restock Sweet</DialogTitle>
              <DialogDescription>
                Add more stock for &quot;{restockingSweet?.name}&quot;
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Current stock: {restockingSweet?.quantity}
                </p>
                <Input
                  type="number"
                  placeholder="Quantity to add"
                  value={restockQuantity}
                  onChange={(e) => setRestockQuantity(parseInt(e.target.value) || 0)}
                  min={1}
                  data-testid="input-restock-quantity"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setRestockingSweet(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={() =>
                    restockingSweet &&
                    restockMutation.mutate({ id: restockingSweet.id, quantity: restockQuantity })
                  }
                  disabled={restockQuantity <= 0 || restockMutation.isPending}
                  data-testid="button-confirm-restock"
                >
                  {restockMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Restock"
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
}

function SweetForm({
  defaultValues,
  onSubmit,
  isLoading,
}: {
  defaultValues?: Partial<SweetFormValues>;
  onSubmit: (data: SweetFormValues) => void;
  isLoading: boolean;
}) {
  const form = useForm<SweetFormValues>({
    resolver: zodResolver(sweetFormSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      category: defaultValues?.category || "",
      price: defaultValues?.price || 0,
      quantity: defaultValues?.quantity || 0,
      imageUrl: defaultValues?.imageUrl || "",
      description: defaultValues?.description || "",
    },
  });

  const selectedCategory = form.watch("category");
  const imageUrl = form.watch("imageUrl");

  const handleCategoryChange = (category: string) => {
    form.setValue("category", category);
    if (!imageUrl) {
      form.setValue("imageUrl", categoryImages[category] || defaultSweetImage);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Sweet name" data-testid="input-sweet-name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={handleCategoryChange}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SWEET_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price ($)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    data-testid="input-price"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    data-testid="input-quantity"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Image URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." data-testid="input-image-url" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe this sweet..."
                    className="resize-none"
                    data-testid="input-description"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {imageUrl && (
          <div className="border rounded-md p-2">
            <p className="text-sm text-muted-foreground mb-2">Preview</p>
            <img
              src={imageUrl}
              alt="Sweet preview"
              className="w-24 h-24 object-cover rounded-md"
              onError={(e) => {
                (e.target as HTMLImageElement).src = defaultSweetImage;
              }}
            />
          </div>
        )}
        <Button type="submit" className="w-full" disabled={isLoading} data-testid="button-submit-sweet">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Sweet"
          )}
        </Button>
      </form>
    </Form>
  );
}
