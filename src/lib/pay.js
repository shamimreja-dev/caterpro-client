import toast from "react-hot-toast";
import { api } from "./api";

export async function payNow(bookingId, setBusy) {
  setBusy?.(bookingId);
  try {
    const { url } = await api("/payments/checkout", { method: "POST", body: { bookingId } });
    window.location.href = url;
  } catch (e) {
    toast.error(e.message);
    setBusy?.("");
  }
}