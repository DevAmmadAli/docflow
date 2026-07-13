"use client";

import { useEffect, useState, useCallback } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { DocumentInfo } from "@/types";
import { FileText, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";

export function DocumentList() {
  const { currentUser } = useCurrentUser();
  const [owned, setOwned] = useState<DocumentInfo[]>([]);
  const [shared, setShared] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useParams();
  const activeId = params?.id as string | undefined;

  const fetchDocuments = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/documents?userId=${currentUser.id}`);
      const data = await res.json();
      setOwned(data.owned ?? []);
      setShared(data.shared ?? []);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/documents?userId=${currentUser.id}`);
        const data = await res.json();
        if (!cancelled) {
          setOwned(data.owned ?? []);
          setShared(data.shared ?? []);
        }
      } catch {
        if (!cancelled) toast.error("Failed to load documents");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [currentUser]);

  const createDocument = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerId: currentUser.id }),
      });
      const doc = await res.json();
      await fetchDocuments();
      router.push(`/documents/${doc.id}`);
    } catch {
      toast.error("Failed to create document");
    }
  };

  const deleteDocument = async (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    if (!confirm("Delete this document?")) return;
    try {
      await fetch(`/api/documents/${docId}`, { method: "DELETE" });
      toast.success("Document deleted");
      if (activeId === docId) router.push("/");
      await fetchDocuments();
    } catch {
      toast.error("Failed to delete document");
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <Button
        onClick={createDocument}
        variant="outline"
        size="sm"
        className="w-full justify-start gap-2 mb-2"
      >
        <Plus className="h-4 w-4" />
        New Document
      </Button>

      {loading && (
        <p className="text-xs text-muted-foreground px-2 py-2">Loading...</p>
      )}

      {!loading && owned.length === 0 && shared.length === 0 && (
        <p className="text-sm text-muted-foreground px-2 py-8 text-center">
          No documents yet
        </p>
      )}

      {owned.length > 0 && (
        <>
          <p className="text-xs font-medium text-muted-foreground px-2 pt-2 uppercase tracking-wider">
            My Documents
          </p>
          {owned.map((doc) => (
            <button
              key={doc.id}
              onClick={() => router.push(`/documents/${doc.id}`)}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-left hover:bg-accent group w-full ${
                activeId === doc.id ? "bg-accent" : ""
              }`}
            >
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate flex-1">{doc.title}</span>
              <Trash2
                className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive shrink-0"
                onClick={(e) => deleteDocument(e, doc.id)}
              />
            </button>
          ))}
        </>
      )}

      {shared.length > 0 && (
        <>
          <p className="text-xs font-medium text-muted-foreground px-2 pt-4 uppercase tracking-wider">
            Shared with me
          </p>
          {shared.map((doc) => (
            <button
              key={doc.id}
              onClick={() => router.push(`/documents/${doc.id}`)}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-left hover:bg-accent w-full ${
                activeId === doc.id ? "bg-accent" : ""
              }`}
            >
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate flex-1">{doc.title}</span>
              <span className="text-xs text-muted-foreground shrink-0">
                {doc.owner.name}
              </span>
            </button>
          ))}
        </>
      )}
    </div>
  );
}
