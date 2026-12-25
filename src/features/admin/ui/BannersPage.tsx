"use client";

import { useEffect, useState, type FormEvent } from "react";
import { PageHero } from "@/components/PageHero";
import { Button, TextField } from "@/features/shared/components/Fields";
import { usePageBanners, useUpdatePageBanner } from "../hooks/usePageBanners";
import type { BannerPage, PageBanner, Photo } from "../types/content";
import { EditorColumns, ListRow, PreviewPanel, RowEditorActions, RowList, SaveButton, SaveError, Stack, formatSaved, useLeaveWarning, useScrollToError } from "./kit";
import { LoadState, Notice, PageHeader, PhotoField, useNotice } from "./parts";

export function BannersPage() {
  const { banners, isPending, error, refetch } = usePageBanners();
  const [open, setOpen] = useState<BannerPage | null>(null);
  /** The open row has changes that aren't saved. */
  const [openDirty, setOpenDirty] = useState(false);
  const { notice, show, clear } = useNotice();

  /** One row open at a time: ask before dropping unsaved changes in the row that's open. */
  function openRow(next: BannerPage | null) {
    if (openDirty && next !== open && !window.confirm("Discard the changes you haven’t saved?")) return;
    setOpenDirty(false);
    setOpen(next);
  }

  return (
    <>
      <PageHeader inWebsiteSettings title="Page banners" lede="The photo and line at the top of each page. Page titles stay the same." />
      <Notice notice={notice} onDismiss={clear} />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        <RowList>
          {banners.map((banner) => {
            const isOpen = open === banner.page;
            const id = `banner-${banner.page}`;
            return (
              <ListRow
                key={banner.page}
                thumb={banner.photo.url}
                title={banner.pageName}
                text={banner.lede}
                open={isOpen}
                editorId={id}
                actions={
                  <Button
                    variant="quiet"
                    size="sm"
                    aria-expanded={isOpen}
                    aria-controls={id}
                    aria-label={`${isOpen ? "Close" : "Edit"} ${banner.pageName} banner`}
                    onClick={() => openRow(isOpen ? null : banner.page)}
                  >
                    {isOpen ? "Close" : "Edit"}
                  </Button>
                }
              >
                <BannerForm
                  banner={banner}
                  onDirtyChange={setOpenDirty}
                  onCancel={() => openRow(null)}
                  onDone={() => {
                    show(`Saved. The ${banner.pageName} banner is updated on the website.`);
                    setOpenDirty(false);
                    setOpen(null);
                  }}
                />
              </ListRow>
            );
          })}
        </RowList>
      </LoadState>
    </>
  );
}

function BannerForm({
  banner,
  onDirtyChange,
  onDone,
  onCancel,
}: {
  banner: PageBanner;
  onDirtyChange: (dirty: boolean) => void;
  onDone: () => void;
  onCancel: () => void;
}) {
  const update = useUpdatePageBanner();
  const [photo, setPhoto] = useState<Photo>(banner.photo);
  const [lede, setLede] = useState(banner.lede);
  const [error, setError] = useState("");
  const { formRef, scrollToError } = useScrollToError();
  const dirty = lede !== banner.lede || JSON.stringify(photo) !== JSON.stringify(banner.photo);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  const leaveDialog = useLeaveWarning(dirty && !update.isPending);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!lede.trim()) {
      setError("Add a short line under the page title.");
      return scrollToError();
    }
    update.mutate({ page: banner.page, input: { photo, lede: lede.trim() } }, { onSuccess: onDone });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      {leaveDialog}
      <Stack>
        <EditorColumns
          aside={
            <PreviewPanel siteWidth={760}>
              <PageHero title={banner.pageName} lede={lede} image={photo} />
            </PreviewPanel>
          }
        >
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
        </EditorColumns>
        {update.error && <SaveError message={update.error.message} />}
        <RowEditorActions note={`Saved ${formatSaved(banner.updatedAt)}`}>
          <SaveButton dirty={dirty} pending={update.isPending} label="Save banner" />
          <Button variant="quiet" onClick={onCancel}>
            Cancel
          </Button>
        </RowEditorActions>
      </Stack>
    </form>
  );
}
