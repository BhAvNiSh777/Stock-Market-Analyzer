"use client";

import React, { useState, useTransition } from "react";
import { Bell, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getAlertText, formatPrice, getChangeColorClass, formatChangePercent } from "@/lib/utils";
import { deleteAlert } from "@/lib/actions/alert.actions";
import AlertModal from "@/components/AlertModal";

const AlertList = ({ alertData, userEmail }: AlertsListProps) => {
  const [editingAlert, setEditingAlert] = useState<Alert | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleDelete = (alert: Alert) => {
    startTransition(async () => {
      const result = await deleteAlert(userEmail, alert.id);
      if (!result.success) {
        toast.error("Couldn't delete alert", { description: result.error });
        return;
      }
      toast.success(`Deleted "${alert.alertName}"`);
    });
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="watchlist-title flex items-center gap-2">
          <Bell className="h-5 w-5 text-yellow-500" />
          Price Alerts
        </h3>
      </div>

      <div className="alert-list">
        {!alertData || alertData.length === 0 ? (
          <div className="alert-empty">
            No alerts yet. Add one from a stock in your watchlist to get notified on big moves.
          </div>
        ) : (
          alertData.map((alert) => (
            <div key={alert.id} className="alert-item">
              <div className="alert-name">{alert.alertName}</div>
              <div className="alert-details">
                <span className="alert-company">
                  {alert.symbol} · {alert.company}
                </span>
                <span className="alert-price">{formatPrice(alert.currentPrice)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="text-sm text-gray-500">{getAlertText(alert)}</span>
                {alert.changePercent !== undefined && (
                  <span className={`text-sm font-medium ${getChangeColorClass(alert.changePercent)}`}>
                    {formatChangePercent(alert.changePercent)}
                  </span>
                )}
              </div>
              <div className="alert-actions">
                <button
                  type="button"
                  className="alert-update-btn p-2"
                  title="Edit alert"
                  onClick={() => {
                    setEditingAlert(alert);
                    setEditOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="alert-delete-btn p-2"
                  title="Delete alert"
                  disabled={isPending}
                  onClick={() => handleDelete(alert)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {editingAlert && (
        <AlertModal
          open={editOpen}
          setOpen={setEditOpen}
          userEmail={userEmail}
          action="Edit"
          alertId={editingAlert.id}
          alertData={{
            symbol: editingAlert.symbol,
            company: editingAlert.company,
            alertName: editingAlert.alertName,
            alertType: editingAlert.alertType,
            threshold: String(editingAlert.threshold),
          }}
          trigger={null}
        />
      )}
    </div>
  );
};

export default AlertList;
