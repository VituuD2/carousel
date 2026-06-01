"use client";

import { useTransition } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { createPost, updatePost } from "@/app/(app)/posts/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { postSchema, type PostInput } from "@/lib/validations";
import type { Post, Profile } from "@/lib/types";

export function PostForm({ post, profiles }: { post?: Post; profiles: Profile[] }) {
  const [pending, startTransition] = useTransition();
  const form = useForm<PostInput>({
    resolver: zodResolver(postSchema) as Resolver<PostInput>,
    defaultValues: {
      profile_id: post?.profile_id ?? profiles[0]?.id ?? "",
      title: post?.title ?? "",
      caption: post?.caption ?? "",
      likes_count: post?.likes_count ?? 0,
      simulated_date: post?.simulated_date ?? "",
      aspect_ratio: post?.aspect_ratio ?? "1:1",
      fit_mode: post?.fit_mode ?? "cover",
      status: post?.status ?? "draft"
    }
  });

  function onSubmit(values: PostInput) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.set(key, String(value ?? "")));
    startTransition(async () => {
      if (post) await updatePost(post.id, formData);
      else await createPost(formData);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{post ? "Post details" : "New post"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5">
          <div className="grid gap-2">
            <Label>Profile</Label>
            <Select value={form.watch("profile_id")} onValueChange={(value) => form.setValue("profile_id", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select profile" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map((profile) => (
                  <SelectItem key={profile.id} value={profile.id}>
                    @{profile.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.profile_id ? <p className="text-sm text-red-300">{form.formState.errors.profile_id.message}</p> : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="title">Internal title</Label>
            <Input id="title" {...form.register("title")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="caption">Caption</Label>
            <Textarea id="caption" {...form.register("caption")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="likes_count">Likes</Label>
              <Input id="likes_count" type="number" min={0} {...form.register("likes_count")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="simulated_date">Simulated date</Label>
              <Input id="simulated_date" placeholder="May 28, 2026" {...form.register("simulated_date")} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Aspect ratio</Label>
              <Select value={form.watch("aspect_ratio")} onValueChange={(value) => form.setValue("aspect_ratio", value as PostInput["aspect_ratio"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["1:1", "4:5", "1.91:1", "9:16"].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Fit mode</Label>
              <Select value={form.watch("fit_mode")} onValueChange={(value) => form.setValue("fit_mode", value as PostInput["fit_mode"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["cover", "contain", "original"].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" disabled={pending || profiles.length === 0}>
            <Save className="h-4 w-4" />
            {pending ? "Saving..." : post ? "Save post" : "Create post"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
