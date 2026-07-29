import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("buscar") || "";

    const where = search
      ? {
          OR: [
            { codigo: { contains: search } },
            { nombre: { contains: search } },
            { descripcion: { contains: search } },
          ],
        }
      : {};

    const productos = await db.producto.findMany({
      where,
      orderBy: { id: "desc" },
    });

    return NextResponse.json(productos);
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { codigo, nombre, descripcion, precio, stock } = body;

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

    const productoExistente = await db.producto.findFirst({
      where: { codigo },
    });

    if (productoExistente) {
      return NextResponse.json(
        { error: "Ya existe un producto con ese código" },
        { status: 409 }
      );
    }

    const producto = await db.producto.create({
      data: {
        codigo,
        nombre,
        descripcion: descripcion || null,
        precio,
        stock,
      },
    });

    return NextResponse.json(producto, { status: 201 });
  } catch (error) {
    console.error("Error al crear producto:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
