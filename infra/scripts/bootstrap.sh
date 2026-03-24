#!/bin/sh
set -eu

pnpm install
pnpm build
pnpm test

