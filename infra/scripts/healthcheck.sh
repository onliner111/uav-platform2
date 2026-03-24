#!/bin/sh
set -eu

wget -qO- http://localhost:3000/api/v1/health >/dev/null
