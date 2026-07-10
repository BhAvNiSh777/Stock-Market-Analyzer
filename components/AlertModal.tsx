"use client";

import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Bell, Plus } from "lucide-react";
import { ALERT_TYPE_OPTIONS } from "@/lib/constants";
import { createAlert, updateAlert } from "@/lib/actions/alert.actions";

type AlertFormValues = {
  symbol: string;
  alertName: string;
  alertType: "upper" | "lower";
  threshold: string;
};

const AlertModal = ({
  alertId,
  alertData,
  action = "Create",
  open,
  setOpen,
  userEmail,
  watchlist = [],
  defaultSymbol,
  defaultCompany,
  trigger,
  onSaved,
}: AlertModalProps) => {
  const [submitting, setSubmitting] = useState(false);
  const isEditing = action === "Edit" && !!alertId;

  const symbolLocked = Boolean(defaultSymbol) || isEditing;

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<AlertFormValues>({
    defaultValues: {
      symbol: alertData?.symbol || defaultSymbol || watchlist[0]?.symbol || "",
      alertName: alertData?.alertName || "",
      alertType: alertData?.alertType || "upper",
      threshold: alertData?.threshold || "",
    },
  });

  // Reset the form whenever the dialog is (re)opened for a different alert
  useEffect(() => {
    if (open) {
      reset({
        symbol: alertData?.symbol || defaultSymbol || watchlist[0]?.symbol || "",
        alertName: alertData?.alertName || "",
        alertType: alertData?.alertType || "upper",
        threshold: alertData?.threshold || "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, alertId]);

  const selectedSymbol = watch("symbol");
  const selectedCompany =
    defaultCompany ||
    watchlist.find((s) => s.symbol === selectedSymbol)?.company ||
    selectedSymbol;

  const onSubmit = async (values: AlertFormValues) => {
    if (!userEmail) {
      toast.error("Sign in required", { description: "Please sign in to manage alerts." });
      return;
    }
    if (!values.symbol) {
      toast.error("Choose a stock", { description: "Select a stock from your watchlist first." });
      return;
    }

    setSubmitting(true);
    try {
      const payload: AlertData = {
        symbol: values.symbol,
        company: selectedCompany,
        alertName: values.alertName,
        alertType: values.alertType,
        threshold: values.threshold,
      };

      const result =
        isEditing && alertId
          ? await updateAlert(userEmail, alertId, payload)
          : await createAlert(userEmail, payload);

      if (!result.success) {
        toast.error("Couldn't save alert", { description: result.error });
        return;
      }

      toast.success(isEditing ? "Alert updated" : "Alert created", {
        description: `${values.alertName} for ${values.symbol}`,
      });
      setOpen(false);
      onSaved?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger === null ? null : trigger ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <button type="button" className="add-alert">
            <Plus className="h-4 w-4" />
            Add Alert
          </button>
        </DialogTrigger>
      )}
      <DialogContent className="alert-dialog">
        <DialogHeader>
          <DialogTitle className="alert-title flex items-center gap-2">
            <Bell className="h-5 w-5 text-yellow-500" />
            {isEditing ? "Edit Price Alert" : "Create Price Alert"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="symbol" className="form-label">Stock</Label>
            {symbolLocked ? (
              <Input
                value={`${selectedSymbol} · ${selectedCompany}`}
                readOnly
                disabled
                className="form-input"
              />
            ) : (
              <Controller
                name="symbol"
                control={control}
                rules={{ required: "Please select a stock" }}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="select-trigger">
                      <SelectValue placeholder="Select a stock from your watchlist" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600 text-white">
                      {watchlist.map((stock) => (
                        <SelectItem
                          key={stock.symbol}
                          value={stock.symbol}
                          className="focus:bg-gray-600 focus:text-white"
                        >
                          {stock.symbol} · {stock.company}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            )}
            {errors.symbol && <p className="text-sm text-red-500">{errors.symbol.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="alertName" className="form-label">Alert Name</Label>
            <Input
              id="alertName"
              placeholder="e.g. Buy the dip"
              className="form-input"
              {...register("alertName", { required: "Give your alert a name" })}
            />
            {errors.alertName && <p className="text-sm text-red-500">{errors.alertName.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="alertType" className="form-label">Condition</Label>
              <Controller
                name="alertType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="select-trigger">
                      <SelectValue placeholder="Condition" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600 text-white">
                      {ALERT_TYPE_OPTIONS.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="focus:bg-gray-600 focus:text-white"
                        >
                          Price goes {option.value === "upper" ? "above" : "below"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="threshold" className="form-label">Target Price ($)</Label>
              <Input
                id="threshold"
                type="number"
                step="0.01"
                placeholder="e.g. 150.00"
                className="form-input"
                {...register("threshold", {
                  required: "Enter a target price",
                  min: { value: 0.01, message: "Must be greater than 0" },
                })}
              />
              {errors.threshold && <p className="text-sm text-red-500">{errors.threshold.message}</p>}
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting} className="yellow-btn w-full">
              {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Alert"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AlertModal;
