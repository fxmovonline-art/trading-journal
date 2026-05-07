import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { pair, type, entryPrice, exitPrice, quantity, profit, status, notes, userId } = body;

    if (!pair || !type || !entryPrice || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: pair, type, entryPrice, userId' },
        { status: 400 }
      );
    }

    // compute profit server-side if exitPrice is provided and profit not passed
    const parsedEntry = parseFloat(entryPrice as any);
    const parsedExit = exitPrice ? parseFloat(exitPrice as any) : null;
    const parsedQty = quantity ? parseFloat(quantity as any) : 1;
    // instrument-specific multiplier (XAU: 1 lot = 100 units)
    const multiplier = (pair || '').toUpperCase().includes('XAU') ? 100 : 1;
    let finalProfit: number | null = profit != null ? parseFloat(profit as any) : null;
    if (finalProfit === null && parsedExit !== null && !Number.isNaN(parsedEntry) && !Number.isNaN(parsedQty)) {
      finalProfit = type === 'Buy'
        ? (parsedExit - parsedEntry) * parsedQty * multiplier
        : (parsedEntry - parsedExit) * parsedQty * multiplier;
    }

    const trade = await prisma.trade.create({
      data: {
        pair,
        type,
        entryPrice: parsedEntry,
        exitPrice: parsedExit,
        quantity: parsedQty,
        profit: finalProfit,
        status: status || 'Open',
        notes: notes || null,
        userId: parseInt(userId as any),
      },
    });

    return NextResponse.json(trade, { status: 201 });
  } catch (error: any) {
    console.error('Trade creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create trade' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, pair, type, entryPrice, exitPrice, quantity, profit, status, notes, userId } = body;

    if (!id || !pair || !type || !entryPrice || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: id, pair, type, entryPrice, userId' },
        { status: 400 }
      );
    }

    const parsedEntry = parseFloat(entryPrice as any);
    const parsedExit = exitPrice !== null && exitPrice !== undefined && exitPrice !== '' ? parseFloat(exitPrice as any) : null;
    const parsedQty = quantity !== null && quantity !== undefined && quantity !== '' ? parseFloat(quantity as any) : 1;
    const multiplier = (pair || '').toUpperCase().includes('XAU') ? 100 : 1;
    let finalProfit: number | null = profit !== null && profit !== undefined && profit !== '' ? parseFloat(profit as any) : null;
    if (finalProfit === null && parsedExit !== null && !Number.isNaN(parsedEntry) && !Number.isNaN(parsedQty)) {
      finalProfit = type === 'Buy'
        ? (parsedExit - parsedEntry) * parsedQty * multiplier
        : (parsedEntry - parsedExit) * parsedQty * multiplier;
    }

    const trade = await prisma.trade.updateMany({
      where: {
        id: parseInt(id as any),
        userId: parseInt(userId as any),
      },
      data: {
        pair,
        type,
        entryPrice: parsedEntry,
        exitPrice: parsedExit,
        quantity: parsedQty,
        profit: finalProfit,
        status: status || 'Open',
        notes: notes || null,
      },
    });

    return NextResponse.json(trade, { status: 200 });
  } catch (error: any) {
    console.error('Trade update error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update trade' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, userId } = body;

    if (!id || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: id, userId' },
        { status: 400 }
      );
    }

    await prisma.trade.deleteMany({
      where: {
        id: parseInt(id as any),
        userId: parseInt(userId as any),
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Trade delete error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete trade' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId query parameter is required' },
        { status: 400 }
      );
    }

    const trades = await prisma.trade.findMany({
      where: {
        userId: parseInt(userId),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(trades, { status: 200 });
  } catch (error: any) {
    console.error('Trades fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch trades' },
      { status: 500 }
    );
  }
}
