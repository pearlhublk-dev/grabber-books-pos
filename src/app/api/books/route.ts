import { NextRequest, NextResponse } from "next/server";

export interface LedgerBookSummary {
  cashBook: {
    totalIn: number;
    totalOut: number;
    balance: number;
    currency: string;
  };
  creditBook: {
    totalReceivable: number; // money owed by customers
    totalPayable: number;    // money owed to suppliers
    netBalance: number;
    pendingReminders: number;
  };
  stockBook: {
    totalItems: number;
    totalValue: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  invoiceBook: {
    issuedThisMonth: number;
    totalSales: number;
    paidInvoices: number;
    unpaidInvoices: number;
  };
}

export async function GET(req: NextRequest) {
  try {
    // 5-Ledger Summary computation for Grabber Books
    const summary: LedgerBookSummary = {
      cashBook: {
        totalIn: 245000,
        totalOut: 89000,
        balance: 156000,
        currency: "LKR",
      },
      creditBook: {
        totalReceivable: 45000,
        totalPayable: 18000,
        netBalance: 27000,
        pendingReminders: 3,
      },
      stockBook: {
        totalItems: 142,
        totalValue: 685000,
        lowStockCount: 4,
        outOfStockCount: 1,
      },
      invoiceBook: {
        issuedThisMonth: 38,
        totalSales: 245000,
        paidInvoices: 34,
        unpaidInvoices: 4,
      },
    };

    return NextResponse.json({
      success: true,
      product: "Grabber Books POS",
      summary,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}
