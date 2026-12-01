# ITSD 85 Lab <no>: Automated CI/CD Pipeline

Student(s): <full names>   Section: <section>   Instructor: <name>

## What this project does

A small Node.js (Express) web API with automated tests. Every push to `main` is
linted and tested on GitHub Actions; if the tests pass, a self-hosted runner on a
Linux virtual machine rebuilds the Docker container and checks that the new commit
is live. All tools are free.

## Pipeline diagram

![Pipeline diagram](docs/pipeline.png)

## How to run locally

```bash
npm ci          # install exact dependency versions
npm run lint    # ESLint, no output = no problems
npm test        # Node built-in test runner, expect 3 passing tests
npm run dev     # http://localhost:3000 and http://localhost:3000/health
```

## How the deployment works

1. **test** job (GitHub-hosted `ubuntu-latest` runner): `npm ci`, `npm run lint`, `npm test`
   on every push and pull request to `main`.
2. **deploy** job (self-hosted runner on the VM, label `deploy`): runs only after
   `test` succeeds on a push to `main`. It runs `docker compose up -d --build` with
   `APP_VERSION` set to the commit SHA, then polls `/health` until it reports that SHA.
3. Images are tagged with the commit SHA, so an older version can be restarted
   without a rebuild for rollback.

## Results

Push-to-live times from Part 7.5:

| Test | Expected result | Actual result | Push-to-live time | Screenshot |
|------|-----------------|---------------|-------------------|------------|
| A – good change | test ✓, deploy ✓, new name and commit ID live | | | |
| B – broken change | test ✗, merge blocked, server unchanged | | n/a | |
| C – rollback (Method 1) | old content and a new commit ID live | | | |
| C – rollback (Method 2) | previous commit ID live within seconds | | | |

## Screenshots

See [docs/screenshots/](docs/screenshots/).

## Paper

[docs/paper.pdf](docs/paper.pdf)
