# Dashboard integration (for the backend)

> **Status: the backend exists.** The Spring Boot service in `../bultan` implements every endpoint below
> plus roles, user management, audit and uploads. Run it, then set `NEXT_PUBLIC_BACKEND_URL=http://localhost:8080`
> (see `.env.example`). Extra endpoints added beyond this document:
>
> | Method & path | Who | Purpose |
> | --- | --- | --- |
> | `POST /auth/register` | anyone | Client self-registration (always role `client`) |
> | `POST /auth/change-password` | signed in | `{ currentPassword, newPassword }` → 204. New staff must call this first |
> | `GET /admin/users?role=staff\|client&q=` | admin | List staff or clients |
> | `POST /admin/users/staff` | admin | Add staff; a temporary password is emailed to them |
> | `PATCH /admin/users/:id`, `PATCH …/status`, `POST …/reset-password` | admin | Edit staff only. Clients are read-only (403) |
> | `GET /staff/clients[/:id]` | staff, admin | Clients; details a client hid are blank for staff |
> | `GET /me`, `PATCH /me` | signed in | Own profile: name, phone, address, photo, hide email/phone/address |
> | `GET /admin/audit-logs?page=&action=&userId=` | admin | Audit trail: who, what, IP, location |
> | `POST /uploads` purpose `profile` | any signed-in user | Profile photo (other purposes: admin only) |
>
> Roles are `admin`, `staff`, `client`. `Session` also carries `mustChangePassword`.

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

## Showing, hiding and deleting content

Values, services, projects and the enquiry band can be switched off without losing them (`active: false`);
values, services and projects can also be deleted for good.

- Home `values` is `{ text, active }[]`; About `values` is `{ title, text, active }[]`. Any length (the
  backend allows up to 50). `PATCH /content/home` and `/content/about` take the **full** `values` list.
- `ServiceContent`, `Project` and `EnquiryBand` have `active: boolean`.
- **Public** `GET /content/home|about|services|projects` omit inactive items. The dashboard calls the same
  URLs with `?includeInactive=true` (admin only) to see everything. The website calls them without it.
- Services are no longer a fixed six: `POST /content/services { name, short, text, photo, active? }` → 201
  (the server makes the `id` slug), `PATCH /content/services/:id` (incl. `active`), `DELETE /content/services/:id` → 204.
- Projects: `POST` and `PATCH` accept `active`; `DELETE` is permanent.
- Enquiry band: `PATCH { active: false }` hides the band on every page.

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

`HomeContent = { heroPhoto, heroLede, aboutPhoto, aboutText, values: { text, active }[], updatedAt }`.

### About page (`api/about.ts`)

| Function             | Method & path          | Body                      | Returns                  |
| -------------------- | ---------------------- | ------------------------- | ------------------------ |
| `getAboutContent`    | `GET /content/about`   |                           | `{ data: AboutContent }` |
| `updateAboutContent` | `PATCH /content/about` | `UpdateAboutContentInput` | `{ data: AboutContent }` |

`AboutContent = { photo, intro, focus, values: { title, text, active }[], updatedAt }`.

### Services (`api/services.ts`)

Always Cheling's six services; they are edited, never added or deleted.

| Function        | Method & path                  | Body                 | Returns                      |
| --------------- | ------------------------------ | -------------------- | ---------------------------- |
| `getServices`   | `GET /content/services?includeInactive=true` |            | `{ data: ServiceContent[] }` |
| `createService` | `POST /content/services`       | `CreateServiceInput` | `{ data: ServiceContent }` (201) |
| `updateService` | `PATCH /content/services/:id`  | `UpdateServiceInput` | `{ data: ServiceContent }`   |
| `deleteService` | `DELETE /content/services/:id` |                      | 204                          |

`id` is the slug used in the website URL (e.g. `carpentry`); the server creates it from the name.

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

`EnquiryBand = { heading, text, active, updatedAt }`.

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

## Public website

The public pages read the same `GET /content/...` endpoints on the server (`src/lib/content.ts`,
revalidated every 60 seconds), so a dashboard save shows on the website within about a minute. If the
backend is unset or unreachable they fall back to the built-in defaults, so the site never breaks.
