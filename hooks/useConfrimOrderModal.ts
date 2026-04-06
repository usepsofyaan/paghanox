import { useCallback, useState } from "react";
import { REJECTION_REASONS } from "../constants/orderConstants";

type ModalMode = "confirm" | "reject" | null;

interface UseConfirmOrderModalReturn {
  modalMode: ModalMode;
  estimatedShipping: Date;
  rejectionReason: string;
  customReason: string;
  isSubmitting: boolean;
  openConfirmModal: () => void;
  openRejectModal: () => void;
  closeModal: () => void;
  setEstimatedShipping: (date: Date) => void;
  setRejectionReason: (reason: string) => void;
  setCustomReason: (text: string) => void;
  getFinalReason: () => string;
}

export function useConfirmOrderModal(): UseConfirmOrderModalReturn {
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [estimatedShipping, setEstimatedShipping] = useState<Date>(
    () => new Date(Date.now() + 1000 * 60 * 60 * 24), // default: besok
  );
  const [rejectionReason, setRejectionReason] = useState<string>(REJECTION_REASONS[0]);
  const [customReason, setCustomReason] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openConfirmModal = useCallback(() => {
    setEstimatedShipping(new Date(Date.now() + 1000 * 60 * 60 * 24));
    setModalMode("confirm");
  }, []);

  const openRejectModal = useCallback(() => {
    setRejectionReason(REJECTION_REASONS[0]);
    setCustomReason("");
    setModalMode("reject");
  }, []);

  const closeModal = useCallback(() => {
    setModalMode(null);
  }, []);

  const getFinalReason = useCallback(() => {
    if (rejectionReason === "Lainnya") return customReason.trim();
    return rejectionReason;
  }, [rejectionReason, customReason]);

  return {
    modalMode,
    estimatedShipping,
    rejectionReason,
    customReason,
    isSubmitting,
    openConfirmModal,
    openRejectModal,
    closeModal,
    setEstimatedShipping,
    setRejectionReason,
    setCustomReason,
    getFinalReason,
  };
}
