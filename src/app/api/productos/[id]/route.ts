import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const producto = await db.producto.findUnique({
      where: { id: parseInt(id) },
    });

    if (!producto) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(producto);
  } catch (error) {
    console.error("Error al obtener producto:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { codigo, nombre, descripcion, precio, stock } = body;

    const productoExistente = await db.producto.findUnique({
      where: { id: parseInt(id) },
    });

    if (!productoExistente) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 }
      );
    }

    if (!codigo || !nombre || precio === undefined || stock === undefined) {
      return NextResponse.json(
        { error: "Los campos código, nombre, precio y stock son obligatorios" },
        { status: 400 }
      );
    }

    if (typeof precio !== "number" || precio < 0) {
      return NextResponse.json(
        { error: "El precio debe ser un número positivo" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "El stock debe ser un número entero no negativo" },
        { status: 400 }
      );
    }

    if (codigo !== productoExistente.codigo) {
      const codigoDuplicado = await db.producto.findFirst({
        where: { codigo },
      });
      if (codigoDuplicado) {
        return NextResponse.json(
          { error: "Ya existe otro producto con ese código" },
          { status: 409 }
        );
      }
    }

    const producto = await db.producto.update({
      where: { id: parseInt(id) },
      data: {
        codigo,
        nombre,
        descripcion: descripcion || null,
        precio,
        stock,
      },
    });

    return NextResponse.json(producto);
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productoExistente = await db.producto.findUnique({
      where: { id: parseInt(id) },
    });

    if (!productoExistente) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 }
      );
    }

    await db.producto.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: "Producto eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
