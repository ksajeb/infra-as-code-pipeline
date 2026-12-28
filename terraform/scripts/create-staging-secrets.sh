#!/bin/bash
set -euo pipefail

REGION="ap-south-1"

read -rsp "MongoDB Atlas URI: " MONGO_URI
echo

aws secretsmanager create-secret \
  --name "foodie/staging/MONGO_URI" \
  --secret-string "$MONGO_URI" \
  --region "$REGION"

unset MONGO_URI

JWT_SECRET=$(openssl rand -hex 32)

aws secretsmanager create-secret \
  --name "foodie/staging/JWT_SECRET" \
  --secret-string "$JWT_SECRET" \
  --region "$REGION"

unset JWT_SECRET

echo "Foodie staging secrets created."

