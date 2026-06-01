"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { Check, Copy, ExternalLink, Link2, Loader2, RotateCcw } from "lucide-react";
import { ensurePostShareLink, revokePostShareLink } from "@/app/(app)/posts/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ShareLinkPanel({ postId, initialToken, initialEnabled }: { postId: string; initialToken?: string | null; initialEnabled?: boolean | null }) {
  const [token, setToken] = useState(initialToken ?? null);
  const [enabled, setEnabled] = useState(Boolean(initialEnabled && initialToken));
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const shareUrl = useMemo(() => {
    if (!token || typeof window === "undefined") return "";
    return `${window.location.origin}/share/${token}`;
  }, [token]);

  function createLink() {
    startTransition(async () => {
      const result = await ensurePostShareLink(postId);
      setToken(result.token);
      setEnabled(true);
    });
  }

  function revokeLink() {
    startTransition(async () => {
      await revokePostShareLink(postId);
      setToken(null);
      setEnabled(false);
      setCopied(false);
    });
  }

  async function copyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      inputRef.current?.select();
      setCopied(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Link2 className="h-4 w-4" />
          Public preview link
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {enabled && token ? (
          <>
            <Input ref={inputRef} value={shareUrl} readOnly onFocus={(event) => event.currentTarget.select()} />
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={copyLink}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button asChild size="sm" variant="secondary">
                <a href={shareUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  Open
                </a>
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={revokeLink} disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
                Revoke
              </Button>
            </div>
          </>
        ) : (
          <Button type="button" onClick={createLink} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            Create public link
          </Button>
        )}
        <p className="text-xs leading-5 text-zinc-500">Anyone with this link can view this preview only. They cannot edit posts, see the dashboard, or access private routes.</p>
      </CardContent>
    </Card>
  );
}
