#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
npm --prefix frontend ci --no-audit --no-fund
npm --prefix frontend test
npm --prefix frontend run build
mvn -B -f backend/pom.xml clean verify
echo "Run: java -jar backend/target/briefready-0.1.0.jar"
