# Release Checklist

Per-release steps for the frontend. Copy into the release PR or GitHub
Release.

## Pre-release (on `develop`)

- [ ] Backend release shipped first (frontend depends on the API)
- [ ] All frontend tickets for the release are **Done** in Jira
- [ ] Local gates pass:
  - [ ] `npm run lint` — exit 0
  - [ ] `npm run format:check` — exit 0
  - [ ] `npm run build` — exit 0
  - [ ] `npm run test` — all green
- [ ] No secrets in diff (`git diff origin/main...develop`)
- [ ] New `VITE_*` vars (if any) documented in `docs/CONFIG.md` **and**
      set in Vercel
- [ ] Version bump decided (`v1.x.y`)

## Deploy

- [ ] Open PR: `develop` → `main`
- [ ] PR approved and merged
- [ ] Vercel auto-deploy triggered (dashboard → Deployments)
- [ ] Build succeeded, `Ready` state

If the deploy fails:

- [ ] Inspect Vercel build logs
- [ ] If transient, **Redeploy**
- [ ] If persistent, **Promote previous deployment**

## Post-deploy verification

- [ ] Open the production URL — app loads, no blank screen
- [ ] No console errors in DevTools
- [ ] Navigate to at least three module stub pages
- [ ] Confirm API calls hit the deployed backend (Network tab)
- [ ] Test one full round-trip: open `/properties`, verify the API
      responds (200)
- [ ] Verify the language switcher is **not** visible in production
      (dev-only by design)
- [ ] Check Vercel deployment log for warnings

## Release marking

- [ ] Tag:
      `bash
    git checkout main
    git pull
    git tag -a v1.x.y -m "Release v1.x.y"
    git push origin v1.x.y
    `
- [ ] Create a GitHub Release
- [ ] Move the AGI ticket(s) to **Done** in Jira
- [ ] Announce in the team channel

## Rollback (only if needed)

- [ ] Vercel dashboard → Deployments → previous → **Promote**
- [ ] Re-verify manually
- [ ] Open an incident note in the ticket

---

## Template — copy into the release PR

## Release: v1.x.y

**Tickets included:**

- AGI-XX **`Ticket's title`**

_*New VITE_* vars:_* yes / no (list them)

## Pre-release

- [ ] Local gates pass

## Deploy

- [ ] Merged to main
- [ ] Vercel build green

## Post-deploy

- [ ] App loads
- [ ] API round-trip verified
- [ ] No console errors
