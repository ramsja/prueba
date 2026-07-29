"use client";

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
} from "@/components/ui/alert-dialog";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  fechaCreacion: string;
}

interface ProductoFormData {
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: string;
  stock: string;
}

const EMPTY_FORM: ProductoFormData = {
  codigo: "",
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
  }).format(value);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("es-GT", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);
  const [productoToDelete, setProductoToDelete] = useState<Producto | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<ProductoFormData>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ProductoFormData, string>>>({});
  const { toast } = useToast();

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    try {
      const params = search ? `?buscar=${encodeURIComponent(search)}` : "";
      const res = await fetch(`/api/productos${params}`);
      if (!res.ok) throw new Error("Error al cargar productos");
      const data = await res.json();
      setProductos(data);
    } catch {
      toast({
        title: "Error",
        description: "No se pudieron cargar los productos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    const timeout = setTimeout(fetchProductos, 300);
    return () => clearTimeout(timeout);
  }, [fetchProductos]);

  function validateForm(): boolean {
    const errors: Partial<Record<keyof ProductoFormData, string>> = {};

    if (!form.codigo.trim()) {
      errors.codigo = "El código es obligatorio";
    }
    if (!form.nombre.trim()) {
      errors.nombre = "El nombre es obligatorio";
    }
    const precio = parseFloat(form.precio);
    if (!form.precio || isNaN(precio) || precio < 0) {
      errors.precio = "Ingrese un precio válido (mayor o igual a 0)";
    }
    const stock = parseInt(form.stock, 10);
    if (form.stock === "" || isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
      errors.stock = "Ingrese un stock válido (entero no negativo)";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleOpenCreate() {
    setEditingProducto(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setDialogOpen(true);
  }

  function handleOpenEdit(producto: Producto) {
    setEditingProducto(producto);
    setForm({
      codigo: producto.codigo,
      nombre: producto.nombre,
      descripcion: producto.descripcion || "",
      precio: producto.precio.toString(),
      stock: producto.stock.toString(),
    });
    setFormErrors({});
    setDialogOpen(true);
  }

  function handleOpenDelete(producto: Producto) {
    setProductoToDelete(producto);
    setDeleteDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        codigo: form.codigo.trim(),
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        precio: parseFloat(form.precio),
        stock: parseInt(form.stock, 10),
      };

      let res: Response;
      if (editingProducto) {
        res = await fetch(`/api/productos/${editingProducto.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/productos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();

      if (!res.ok) {
        toast({
          title: "Error",
          description: data.error || "Ocurrió un error inesperado",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: editingProducto ? "Producto actualizado" : "Producto creado",
        description: `"${payload.nombre}" se ha ${editingProducto ? "actualizado" : "creado"} correctamente`,
      });

      setDialogOpen(false);
      fetchProductos();
    } catch {
      toast({
        title: "Error",
        description: "No se pudo guardar el producto",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!productoToDelete) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/productos/${productoToDelete.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        toast({
          title: "Error",
          description: data.error || "No se pudo eliminar el producto",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Producto eliminado",
        description: `"${productoToDelete.nombre}" se ha eliminado correctamente`,
      });

      setDeleteDialogOpen(false);
      setProductoToDelete(null);
      fetchProductos();
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar el producto",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-lg bg-primary text-primary-foreground">
              <Package className="size-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Gestión de Productos
              </h1>
              <p className="text-sm text-muted-foreground">
                CRUD completo para la tabla de productos
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 sm:px-6">
        <Card>
          <CardContent className="p-4 sm:p-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por código, nombre..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button onClick={handleOpenCreate} className="w-full sm:w-auto">
                <Plus className="size-4 mr-2" />
                Nuevo Producto
              </Button>
            </div>

            {/* Table */}
            <div className="rounded-md border overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[80px]">ID</TableHead>
                      <TableHead>Código</TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead className="hidden md:table-cell">Descripción</TableHead>
                      <TableHead className="text-right">Precio</TableHead>
                      <TableHead className="text-right">Stock</TableHead>
                      <TableHead className="hidden lg:table-cell">Fecha Creación</TableHead>
                      <TableHead className="text-right w-[120px]">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="h-48 text-center">
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Loader2 className="size-6 animate-spin" />
                            <span>Cargando productos...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : productos.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="h-48 text-center">
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Package className="size-10 opacity-30" />
                            <p className="font-medium">No hay productos registrados</p>
                            <p className="text-sm">
                              {search
                                ? "No se encontraron resultados para tu búsqueda"
                                : 'Haz clic en "Nuevo Producto" para comenzar'}
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      productos.map((p) => (
                        <TableRow key={p.id} className="group hover:bg-muted/30">
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {p.id}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-mono">
                              {p.codigo}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{p.nombre}</TableCell>
                          <TableCell className="hidden md:table-cell max-w-[200px] truncate text-muted-foreground">
                            {p.descripcion || "—"}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(p.precio)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge
                              variant={p.stock > 10 ? "default" : p.stock > 0 ? "secondary" : "destructive"}
                            >
                              {p.stock}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-muted-foreground text-sm">
                            {formatDate(p.fechaCreacion)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                onClick={() => handleOpenEdit(p)}
                                aria-label={`Editar ${p.nombre}`}
                              >
                                <Pencil className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 text-destructive hover:text-destructive"
                                onClick={() => handleOpenDelete(p)}
                                aria-label={`Eliminar ${p.nombre}`}
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Summary */}
            {!loading && productos.length > 0 && (
              <div className="mt-4 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between text-sm text-muted-foreground">
                <span>Total: {productos.length} producto{productos.length !== 1 ? "s" : ""}</span>
                <span>
                  Valor total en inventario: {" "}
                  {formatCurrency(
                    productos.reduce((sum, p) => sum + p.precio * p.stock, 0)
                  )}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <footer className="border-t py-4 mt-auto bg-card">
        <div className="container mx-auto px-4 sm:px-6 text-center text-sm text-muted-foreground">
          Gestión de Productos — CRUD con Next.js, TypeScript y Prisma
        </div>
      </footer>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingProducto ? "Editar Producto" : "Nuevo Producto"}
            </DialogTitle>
            <DialogDescription>
              {editingProducto
                ? "Modifica los campos que desees actualizar."
                : "Completa los datos para registrar un nuevo producto."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="codigo">
                Código <span className="text-destructive">*</span>
              </Label>
              <Input
                id="codigo"
                placeholder="Ej: PROD-001"
                value={form.codigo}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, codigo: e.target.value }))
                }
                aria-invalid={!!formErrors.codigo}
              />
              {formErrors.codigo && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="size-3" /> {formErrors.codigo}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="nombre">
                Nombre <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nombre"
                placeholder="Nombre del producto"
                value={form.nombre}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, nombre: e.target.value }))
                }
                aria-invalid={!!formErrors.nombre}
              />
              {formErrors.nombre && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="size-3" /> {formErrors.nombre}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea
                id="descripcion"
                placeholder="Descripción opcional del producto"
                value={form.descripcion}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, descripcion: e.target.value }))
                }
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="precio">
                  Precio <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="precio"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={form.precio}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, precio: e.target.value }))
                  }
                  aria-invalid={!!formErrors.precio}
                />
                {formErrors.precio && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="size-3" /> {formErrors.precio}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="stock">
                  Stock <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="stock"
                  type="number"
                  step="1"
                  min="0"
                  placeholder="0"
                  value={form.stock}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, stock: e.target.value }))
                  }
                  aria-invalid={!!formErrors.stock}
                />
                {formErrors.stock && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="size-3" /> {formErrors.stock}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={submitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
                {editingProducto ? "Guardar Cambios" : "Crear Producto"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el
              producto{" "}
              <span className="font-semibold text-foreground">
                &quot;{productoToDelete?.nombre}&quot;
              </span>{" "}
              (Código: {productoToDelete?.codigo}).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={submitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
