# Dashboard integration (for the backend)

The sign-in page (`/login`) and admin dashboard (`/dashboard`) are built and run on mock data.
So far the dashboard has one working area: **Settings › Website** (`/dashboard/settings/website/…`),
where the admin edits the public website's photos and text. Jobs, customers, quotes and the other
admin sections come later.
To connect them, the backend only has to answer the endpoints below. **The only frontend
files you need to touch are the `api/` folders.** Hooks, types and UI already work with them.

## Switching from mock to real

```
NEXT_PUBLIC_BACKEND_URL=https://api.builtan.com.au
```

- Unset: every `api/` function returns mock data (design preview, nothing saved).
- Set: every `api/` function calls `${NEXT_PUBLIC_BACKEND_URL}<path>` with `credentials: "include"`
  (cookie session), JSON in and out. The shared helper is `src/lib/api.ts` → `request()`.
- Errors: any non-2xx response with `{ "message": "..." }` is shown to the user as written, so keep
  messages plain ("That email and password don’t match.").
- CORS: the backend must allow the site's origin with credentials, and the session cookie needs
  `SameSite=None; Secure` if the API is on another domain.

## Where things are

```
src/lib/api.ts                      request(), USE_MOCK, ApiError
src/config/routes.ts                every dashboard URL
src/features/auth/
  api/auth.ts                       ← sign-in, session, sign-out
  hooks/  types/  ui/SignInForm.tsx
src/features/admin/
  api/home.ts  about.ts  services.ts  projects.ts  banners.ts
      enquiryBand.ts  business.ts  photos.ts                    ← content endpoints
  api/mockStore.ts                  mock data only (unused once the URL is set)
  hooks/  types/content.ts  ui/
src/app/(site)/login/page.tsx       sign-in page, inside the public website
src/app/(admin)/dashboard/…         dashboard pages, inside AdminShell (website editing under settings/website/)
```

Every request and response shape is in `src/features/auth/types/auth.ts` and
`src/features/admin/types/content.ts`. If the backend returns something different, change the
type or map it inside the `api/` function, not in the hooks or UI.

## Endpoints

All responses wrap the result as `{ "data": ... }`. Dates are ISO strings.

### Auth (`src/features/auth/api/auth.ts`)

| Function       | Method & path        | Body                                 | Returns                            |
| -------------- | -------------------- | ------------------------------------ | ---------------------------------- |
| `signIn`       | `POST /auth/sign-in` | `{ email, password, rememberMe }`    | `{ data: Session }`, 401 if wrong  |
| `getSession`   | `GET /auth/session`  |                                      | `{ data: Session \| null }` or 401 |
| `signOut`      | `POST /auth/sign-out`|                                      | 204                                |

`Session = { user: { id, name, email, role: "admin" | "staff" }, expiresAt }`.
The dashboard sends anyone without a session back to `/login?callbackURL=…`.

### Home page (`api/home.ts`)

| Function            | Method & path         | Body                     | Returns                 |
| ------------------- | --------------------- | ------------------------ | ----------------------- |
| `getHomeContent`    | `GET /content/home`   |                          | `{ data: HomeContent }` |
| `updateHomeContent` | `PATCH /content/home` | `UpdateHomeContentInput` | `{ data: HomeContent }` |

`HomeContent = { heroPhoto, heroLede, aboutPhoto, aboutText, values: string[3], updatedAt }`.

### About page (`api/about.ts`)

| Function             | Method & path          | Body                      | Returns                  |
| -------------------- | ---------------------- | ------------------------- | ------------------------ |
| `getAboutContent`    | `GET /content/about`   |                           | `{ data: AboutContent }` |
| `updateAboutContent` | `PATCH /content/about` | `UpdateAboutContentInput` | `{ data: AboutContent }` |

`AboutContent = { photo, intro, focus, values: { title, text }[3], updatedAt }`.

### Services (`api/services.ts`)

Always Cheling's six services; they are edited, never added or deleted.

| Function        | Method & path                  | Body                 | Returns                      |
| --------------- | ------------------------------ | -------------------- | ---------------------------- |
| `getServices`   | `GET /content/services`        |                      | `{ data: ServiceContent[] }` |
| `updateService` | `PATCH /content/services/:id`  | `UpdateServiceInput` | `{ data: ServiceContent }`   |

`id` is the slug used in the website URL: `carpentry`, `roofing`, `painting`, `bathroom`, `paving`, `maintenance`.

### Projects gallery (`api/projects.ts`)

| Function        | Method & path                   | Body                 | Returns               |
| --------------- | ------------------------------- | -------------------- | --------------------- |
| `getProjects`   | `GET /content/projects`         |                      | `{ data: Project[] }` (newest first) |
| `createProject` | `POST /content/projects`        | `CreateProjectInput` | `{ data: Project }`   |
| `updateProject` | `PATCH /content/projects/:id`   | `UpdateProjectInput` | `{ data: Project }`   |
| `deleteProject` | `DELETE /content/projects/:id`  |                      | 204                   |

| `getGalleryNote`    | `GET /content/gallery-note`   |              | `{ data: GalleryNote }` |
| `updateGalleryNote` | `PUT /content/gallery-note`   | `{ text }`   | `{ data: GalleryNote }` |

`category` is one of the service names; the public gallery filters by it.
`GalleryNote = { text, updatedAt }` is the note above the gallery; `""` means show no note.

### Page banners (`api/banners.ts`)

| Function           | Method & path                  | Body                    | Returns                  |
| ------------------ | ------------------------------ | ----------------------- | ------------------------ |
| `getPageBanners`   | `GET /content/banners`         |                         | `{ data: PageBanner[] }` |
| `updatePageBanner` | `PATCH /content/banners/:page` | `UpdatePageBannerInput` | `{ data: PageBanner }`   |

`:page` is `about | services | projects | contact | quote`. Only `photo` and `lede` change;
`pageName` is read-only and the page titles are fixed.

### Enquiry band (`api/enquiryBand.ts`)

The "Let’s Start Your Project" band near the bottom of most pages. The button stays "Request a quote".

| Function            | Method & path                 | Body                     | Returns                 |
| ------------------- | ----------------------------- | ------------------------ | ----------------------- |
| `getEnquiryBand`    | `GET /content/enquiry-band`   |                          | `{ data: EnquiryBand }` |
| `updateEnquiryBand` | `PATCH /content/enquiry-band` | `UpdateEnquiryBandInput` | `{ data: EnquiryBand }` |

`EnquiryBand = { heading, text, updatedAt }`.

### Contact details (`api/business.ts`)

| Function                | Method & path             | Body                         | Returns                     |
| ----------------------- | ------------------------- | ---------------------------- | --------------------------- |
| `getBusinessDetails`    | `GET /content/business`   |                              | `{ data: BusinessDetails }` |
| `updateBusinessDetails` | `PATCH /content/business` | `UpdateBusinessDetailsInput` | `{ data: BusinessDetails }` |

### Photo upload (`api/photos.ts`)

A photo uploads as soon as it is picked; the form then saves its URL with the rest.

1. `POST /uploads` with `{ contentType, sizeBytes, purpose }` where `purpose` is
   `hero | about | banner | service | project` → `{ data: { url, fields, publicUrl } }`
   (an S3-style presigned POST).
2. The browser POSTs the file to `url` with `fields`, reporting progress.
3. `publicUrl` is stored as `Photo.url`.

Allowed: JPG, PNG, WebP up to 8 MB (checked in the browser too; please enforce on the server).
Photo URLs are shown with a plain `<img>`, so any host works.

## Still to do after the backend is live

The public website still reads its text and photos from `src/content/site.ts` and the page
files, so saving in the dashboard won't change the live site yet. Once the endpoints exist, the
public pages need to read from the same content (server-side `fetch` with revalidation) so
Cheling's changes show up. That part is frontend work: tell us when the endpoints are ready.
