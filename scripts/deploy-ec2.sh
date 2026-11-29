#!/usr/bin/env bash
# ==============================================================================
# Deploy TaskFlow Application Manifests on EC2 Kubernetes (K3s)
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "🚀 Deploying TaskFlow to Kubernetes on EC2..."

# Ensure namespace exists
kubectl create namespace taskflow --dry-run=client -o yaml | kubectl apply -f -

# Apply all manifests using Kustomize
if [ -d "$PROJECT_ROOT/k8s" ]; then
    kubectl apply -k "$PROJECT_ROOT/k8s"
else
    echo "❌ Directory k8s/ not found in $PROJECT_ROOT"
    exit 1
fi

echo "⏳ Waiting for deployments to become ready..."
kubectl rollout status deployment/taskflow-backend -n taskflow --timeout=120s
kubectl rollout status deployment/taskflow-frontend -n taskflow --timeout=120s

echo ""
echo "✅ Deployment completed successfully!"
kubectl get all -n taskflow
