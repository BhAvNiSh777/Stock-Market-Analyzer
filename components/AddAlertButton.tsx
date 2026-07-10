"use client";

import React, { useState } from "react";
import AlertModal from "@/components/AlertModal";

const AddAlertButton = ({ userEmail, watchlist }: { userEmail: string; watchlist: StockWithData[] }) => {
  const [open, setOpen] = useState(false);

  return (
    <AlertModal
      open={open}
      setOpen={setOpen}
      userEmail={userEmail}
      watchlist={watchlist}
    />
  );
};

export default AddAlertButton;
