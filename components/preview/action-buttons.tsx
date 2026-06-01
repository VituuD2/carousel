"use client";

import { useState } from "react";
import { Bookmark, Heart, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ActionButtons() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={() => setLiked((value) => !value)} aria-label="Like">
          <Heart className={`h-6 w-6 ${liked ? "fill-red-500 text-red-500" : ""}`} />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Comment">
          <MessageCircle className="h-6 w-6" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Share">
          <Send className="h-6 w-6" />
        </Button>
      </div>
      <Button variant="ghost" size="icon" onClick={() => setSaved((value) => !value)} aria-label="Save">
        <Bookmark className={`h-6 w-6 ${saved ? "fill-white" : ""}`} />
      </Button>
    </div>
  );
}
