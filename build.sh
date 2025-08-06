#!/bin/bash
set -e
npm ci
npm --prefix client ci
npm --prefix client run build
