"use client";

import { useState, type FormEvent } from "react";
import { Button, TextField } from "@/features/shared/components/Fields";
import { usePageBanners, useUpdatePageBanner } from "../hooks/usePageBanners";
import type { BannerPage, PageBanner, Photo } from "../types/content";
import { Dialog, LoadState, Notice, PageHeader, PhotoField, formatWhen, useNotice } from "./parts";
import s from "./admin.module.css";

export function BannersPage() {
  const { banners, isPending, error, refetch } = usePageBanners();
  const [editingPage, setEditingPage] = useState<BannerPage | null>(null);
  const editing = banners.find((b) => b.page === editingPage) ?? null;
  const { notice, show, clear } = useNotice();

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Page banners"
        lede="The photo and line at the top of each page. Page titles stay the same."
      />
      <Notice notice={notice} onDismiss={clear} />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        <ul className={s.rows}>
          {banners.map((banner) => (
            <li key={banner.page} className={s.row}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={banner.photo.url} alt="" className={`${s.thumb} ${s.thumbWide}`} />
              <div className={s.rowText}>
                <h2 className={s.rowTitle}>{banner.pageName}</h2>
                <p className={s.rowBody}>{banner.lede}</p>
                <p className={s.meta}>Last saved {formatWhen(banner.updatedAt)}</p>
              </div>
              <Button variant="quiet" size="sm" onClick={() => setEditingPage(banner.page)} aria-label={`Edit ${banner.pageName} banner`}>
                Edit
              </Button>
            </li>
          ))}
        </ul>
      </LoadState>

      <Dialog
        open={!!editing}
        onClose={() => setEditingPage(null)}
        title={editing ? `${editing.pageName} banner` : "Page banner"}
      >
        {editing && (
          <BannerForm
            banner={editing}
            onDone={() => {
              show(`Saved. The ${editing.pageName} banner is updated on the website.`);
              setEditingPage(null);
            }}
          />
        )}
      </Dialog>
    </>
  );
}

function BannerForm({ banner, onDone }: { banner: PageBanner; onDone: () => void }) {
  const update = useUpdatePageBanner();
  const [photo, setPhoto] = useState<Photo>(banner.photo);
  const [lede, setLede] = useState(banner.lede);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!lede.trim()) {
      setError("Add a short line under the page title.");
      return;
    }
    update.mutate({ page: banner.page, input: { photo, lede: lede.trim() } }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.dialogBody}>
      <PhotoField
        label="Banner photo"
        purpose="banner"
        shape="wide"
        describe={false}
        hint="A wide landscape photo works best. The title sits over its left side."
        photo={photo}
        onChange={setPhoto}
      />
      <TextField
        label="Line under the title"
        value={lede}
        maxLength={120}
        error={error}
        onChange={(e) => {
          setLede(e.target.value);
          setError("");
        }}
      />
      {update.error && (
        <p className={s.saveError} role="alert">
          Not saved. {update.error.message}
        </p>
      )}
      <div className={s.dialogActions}>
        <Button variant="quiet" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Saving…" : "Save banner"}
        </Button>
      </div>
    </form>
  );
}
