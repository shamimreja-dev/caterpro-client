"use client";
import { useParams } from "next/navigation";
import { useFetch } from "@/hooks/useFetch";
import PackageForm from "@/components/PackageForm";
import { ErrorBox, FullSpinner } from "@/components/ui";

export default function EditPackage() {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(`/manager/packages/${id}`);
  if (loading) return <FullSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return <PackageForm initial={data} id={id} />;
}