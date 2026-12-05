"use client";

import ErrorBox from "@/components/ErrorBox";
import { useEffect, useState } from "react";
import MoleculeViewerClient from "@/components/MoleculeViewerClient";
import type { Molecule } from "@/lib/content";
import { fetchPubChemProperties } from "@/lib/pubchem";

type LoadState = "loading" | "loaded" | "not-found" | "service-error";

export default function PubChemMoleculeClient({
  cid,
  allMolecules,
}: {
  cid: number;
  allMolecules: Molecule[];
}) {
  const [state, setState] = useState<LoadState>("loading");
  const [molecule, setMolecule] = useState<Molecule | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const abortController = new AbortController();
    setState("loading");
    setMolecule(null);

    fetchPubChemProperties(cid, abortController.signal).then((result) => {
      if (cancelled) return;

      if (result.status === "not_found") {
        setState("not-found");
        return;
      }
      if (result.status === "unavailable") {
        setState("service-error");
        return;
      }

      const props = result.data;
      // PubChem's property API gives us name/formula/molar mass reliably,
      // but not the curated fields (type, hybridization, bond angle) the
      // 8 pre-loaded molecules have — shown honestly as "—" rather than
      // guessed, since we have no real source for them here.
      setMolecule({
        id: String(cid),
        name: props.name,
        formula: props.formula,
        molar_mass: props.molarMass,
        type: "Compound (PubChem)",
        hybridization: "—",
        bond_angle: "—",
        about: props.iupacName
          ? `IUPAC name: ${props.iupacName}. Loaded from PubChem (CID ${cid}).`
          : `Loaded from PubChem (CID ${cid}).`,
        pubchem_cid: cid,
      });
      setState("loaded");
    });

    return () => {
      cancelled = true;
      abortController.abort();
    };
  }, [cid, retryCount]);

  if (state === "loading") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-20 text-center md:max-w-2xl">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-grid border-t-pen" />
        <p className="text-sm text-muted">Loading molecule from PubChem…</p>
      </div>
    );
  }

  if (state === "service-error") {
    return (
      <ErrorBox onRetry={() => setRetryCount((c) => c + 1)}>
        The molecule database is busy right now. Please try again in a moment.
      </ErrorBox>
    );
  }

  if (state === "not-found" || !molecule) {
    return (
      <ErrorBox>Couldn&apos;t load this molecule from PubChem.</ErrorBox>
    );
  }

  return <MoleculeViewerClient molecule={molecule} allMolecules={allMolecules} />;
}
