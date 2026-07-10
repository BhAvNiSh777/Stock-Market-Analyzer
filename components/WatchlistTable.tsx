"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { WATCHLIST_TABLE_HEADER } from "@/lib/constants";
import { getChangeColorClass } from "@/lib/utils";
import { removeFromWatchlist } from "@/lib/actions/watchlist.actions";
import AlertModal from "@/components/AlertModal";

const WatchlistTable = ({ watchlist, userEmail }: WatchlistTableProps) => {
  const [rows, setRows] = useState<StockWithData[]>(watchlist);
  const [isPending, startTransition] = useTransition();
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertTarget, setAlertTarget] = useState<StockWithData | null>(null);

  const handleRemove = (symbol: string) => {
    const previous = rows;
    setRows((r) => r.filter((row) => row.symbol !== symbol));

    startTransition(async () => {
      const result = await removeFromWatchlist(userEmail, symbol);
      if (!result.success) {
        setRows(previous);
        toast.error("Couldn't remove stock", { description: result.error });
        return;
      }
      toast.success(`${symbol} removed from your watchlist`);
    });
  };

  if (rows.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <div className="watchlist-table overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="table-header-row">
              {WATCHLIST_TABLE_HEADER.map((header) => (
                <th key={header} className="table-header px-4 py-3 text-sm">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((stock) => (
              <tr key={stock.symbol} className="table-row">
                <td className="table-cell px-4 py-4">
                  <Link href={`/stocks/${stock.symbol}`}>{stock.company}</Link>
                </td>
                <td className="table-cell px-4 py-4">
                  <Link href={`/stocks/${stock.symbol}`} className="text-gray-500">
                    {stock.symbol}
                  </Link>
                </td>
                <td className="table-cell px-4 py-4">{stock.priceFormatted}</td>
                <td className={`table-cell px-4 py-4 ${getChangeColorClass(stock.changePercent)}`}>
                  {stock.changeFormatted}
                </td>
                <td className="table-cell px-4 py-4">{stock.marketCap}</td>
                <td className="table-cell px-4 py-4">{stock.peRatio}</td>
                <td className="table-cell px-4 py-4">
                  <button
                    type="button"
                    className="add-alert"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAlertTarget(stock);
                      setAlertOpen(true);
                    }}
                  >
                    Add Alert
                  </button>
                </td>
                <td className="table-cell px-4 py-4">
                  <button
                    type="button"
                    title={`Remove ${stock.symbol}`}
                    aria-label={`Remove ${stock.symbol} from watchlist`}
                    disabled={isPending}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(stock.symbol);
                    }}
                  >
                    <Trash2 className="trash-icon" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {alertTarget && (
        <AlertModal
          open={alertOpen}
          setOpen={setAlertOpen}
          userEmail={userEmail}
          defaultSymbol={alertTarget.symbol}
          defaultCompany={alertTarget.company}
          trigger={null}
        />
      )}
    </div>
  );
};

export default WatchlistTable;
