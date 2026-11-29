#!/usr/bin/env bash
# ==============================================================================
# Setup Kubernetes (K3s) on AWS EC2 for TaskFlow Full-Stack App
# Compatible with Ubuntu 22.04 / 24.04 and Amazon Linux 2023
# ==============================================================================

set -euo pipefail

echo "=========================================================="
echo "🚀 Setting up Kubernetes (K3s) on EC2 Instance..."
echo "=========================================================="

# 1. Update system packages
echo "📦 Updating system packages..."
if command -v apt-get &>/dev/null; then
    sudo apt-get update -y && sudo apt-get install -y curl git
elif command -v dnf &>/dev/null; then
    sudo dnf update -y && sudo dnf install -y curl git
fi

# 2. Install K3s (Lightweight, production-grade certified Kubernetes)
echo "☸️ Installing K3s..."
curl -sfL https://get.k3s.io | sh -

# 3. Configure kubectl permissions for current user
echo "🔑 Configuring kubectl permissions for user: $USER..."
mkdir -p "$HOME/.kube"
sudo cp /etc/rancher/k3s/k3s.yaml "$HOME/.kube/config"
sudo chown -R "$USER:$USER" "$HOME/.kube"
chmod 600 "$HOME/.kube/config"

# Add KUBECONFIG export to shell profile if not present
if ! grep -q "KUBECONFIG" "$HOME/.bashrc" 2>/dev/null; then
    echo "export KUBECONFIG=$HOME/.kube/config" >> "$HOME/.bashrc"
fi
export KUBECONFIG="$HOME/.kube/config"

# 4. Wait for node to be Ready
echo "⏳ Waiting for Kubernetes node to be ready..."
until kubectl get nodes | grep -q "Ready"; do
    sleep 3
done
kubectl get nodes

# 5. Create 'taskflow' namespace
echo "📂 Creating 'taskflow' namespace..."
kubectl create namespace taskflow --dry-run=client -o yaml | kubectl apply -f -

# 6. Fetch EC2 Public IP
EC2_PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || curl -s ifconfig.me || echo "YOUR_EC2_PUBLIC_IP")

echo ""
echo "=========================================================="
echo "🎉 K3s Kubernetes is successfully installed and running!"
echo "=========================================================="
echo ""
echo "📋 AWS Security Group Requirements (Inbound Rules):"
echo "  - Port 22    : SSH (Your IP or GitHub Runner)"
echo "  - Port 80    : HTTP / Ingress (0.0.0.0/0)"
echo "  - Port 30080 : Frontend NodePort (0.0.0.0/0)"
echo "  - Port 30800 : Backend NodePort (0.0.0.0/0)"
echo ""
echo "🔐 Configure GitHub Secrets for CI/CD Automated Deployment:"
echo "Go to: https://github.com/<your-username>/<your-repo>/settings/secrets/actions"
echo "Add the following Repository Secrets:"
echo ""
echo "  1. EC2_HOST     : $EC2_PUBLIC_IP"
echo "  2. EC2_USER     : $USER (e.g. ubuntu or ec2-user)"
echo "  3. EC2_SSH_KEY  : (Paste your EC2 private key .pem file content)"
echo ""
echo "Once these secrets are set, any push to 'main' will automatically build,"
echo "publish, and deploy to this EC2 Kubernetes cluster!"
echo "=========================================================="
