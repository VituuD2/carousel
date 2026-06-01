"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/shared/submit-button";

const rememberedEmailKey = "carousel-preview-studio:email";

export function LoginForm({
  next,
  loginAction,
  signupAction
}: {
  next: string;
  loginAction: (formData: FormData) => Promise<void>;
  signupAction: (formData: FormData) => Promise<void>;
}) {
  const [remember, setRemember] = useState(true);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const savedEmail = window.localStorage.getItem(rememberedEmailKey);
    if (savedEmail) setEmail(savedEmail);
  }, []);

  function rememberEmail() {
    if (remember && email) window.localStorage.setItem(rememberedEmailKey, email);
    if (!remember) window.localStorage.removeItem(rememberedEmailKey);
  }

  return (
    <form className="grid gap-4" onSubmit={rememberEmail}>
      <input type="hidden" name="next" value={next} />
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <label className="flex items-center gap-3 text-sm text-zinc-300">
        <Checkbox checked={remember} onCheckedChange={(checked) => setRemember(checked === true)} />
        Remember me on this device
      </label>
      <div className="grid grid-cols-2 gap-3">
        <SubmitButton formAction={loginAction} pendingLabel="Logging in...">
          Login
        </SubmitButton>
        <SubmitButton formAction={signupAction} variant="secondary" pendingLabel="Creating...">
          Sign up
        </SubmitButton>
      </div>
    </form>
  );
}
