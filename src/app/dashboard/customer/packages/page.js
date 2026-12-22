"use client";
import PackagesExplorer from "@/components/PackagesExplorer";
import { PageHeader } from "@/components/ui";

export default function CustomerPackages() {
  return (<><PageHeader title="Explore catering packages" subtitle="Open a package to see its full menu and book it." /><PackagesExplorer basePath="/packages" /></>);
}