# 🚀 TaskFlow — Python (FastAPI) & React Demo Project

A modern full-stack web application with a **Python FastAPI backend** and a **React 18 (Vite) frontend**, containerized with **Docker**, deployable on **Kubernetes (including AWS EC2)**, and automated with separate **GitHub Actions CI/CD pipelines**.

---

## 📁 Project Structure

```text
demo projects/
├── .github/
│   └── workflows/
│       ├── backend-ci-cd.yaml   # Independent Backend CI/CD Pipeline
│       └── frontend-ci-cd.yaml  # Independent Frontend CI/CD Pipeline
├── scripts/
│   ├── setup-ec2-k8s.sh         # One-click K8s setup script for AWS EC2 (K3s)
│   └── deploy-ec2.sh            # Bootstrap/Apply all manifests on EC2
├── backend/
│   ├── main.py              # FastAPI application & REST endpoints
│   ├── database.py          # SQLite database connection & initial seeding
│   ├── models.py            # Pydantic data models & request validation
│   ├── test_main.py         # Pytest test suite for CI validation
│   ├── requirements.txt     # Python dependencies
│   ├── Dockerfile           # Python 3.12 slim container image
│   └── .dockerignore        # Ignores __pycache__, venv, etc.
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main React component (CRUD & UI state)
│   │   ├── index.css        # Modern glassmorphism dark theme styling
│   │   └── main.jsx         # React application entry point
│   ├── index.html           # HTML5 template with Google Fonts
│   ├── package.json         # Frontend dependencies (React, Vite, Lucide)
│   ├── vite.config.js       # Vite configuration
│   ├── nginx.conf           # Production Nginx reverse-proxy / routing
│   ├── Dockerfile           # Multi-stage build (Node -> Nginx)
│   └── .dockerignore        # Ignores node_modules, dist, etc.
├── k8s/                     # Kubernetes Manifests
│   ├── complete-deployment.yaml # All-in-one Kubernetes manifest
│   ├── kustomization.yaml   # Kustomize entrypoint (kubectl apply -k k8s/)
│   ├── namespace.yaml       # 'taskflow' namespace
│   ├── backend-pvc.yaml     # Persistent storage for SQLite database
│   ├── backend-deployment.yaml # Backend Deployment with health probes & limits
│   ├── backend-service.yaml # NodePort / ClusterIP service (Port 8000 / 30800)
│   ├── frontend-deployment.yaml # Frontend Deployment (2 replicas)
│   ├── frontend-service.yaml # NodePort service (Port 80 / 30080)
│   └── ingress.yaml         # Ingress rules (routes /api to backend, / to frontend)
├── docker-compose.yml       # Orchestrates both Frontend and Backend locally
├── run_backend.bat          # Quick local launcher for Python backend
├── run_frontend.bat         # Quick local launcher for React frontend
└── README.md                # Documentation & setup instructions
```

---

## ☁️ Running Kubernetes on AWS EC2

### 1. Launch EC2 Instance & Configure Security Group
- **Instance Type**: `t3.medium` or `t3.small` (Ubuntu 22.04 / 24.04 or Amazon Linux 2023).
- **Inbound Security Group Rules**:
  | Type | Port Range | Source | Purpose |
  |---|---|---|---|
  | SSH | `22` | My IP / 0.0.0.0/0 | SSH Access & CI/CD deployment |
  | HTTP | `80` | 0.0.0.0/0 | Frontend / Ingress |
  | Custom TCP | `30080` | 0.0.0.0/0 | Frontend NodePort UI |
  | Custom TCP | `30800` | 0.0.0.0/0 | Backend NodePort API & Swagger |

---

### 2. Install Kubernetes (K3s) on the EC2 Instance

Connect to your EC2 instance via SSH:
```bash
ssh -i "your-key.pem" ubuntu@<YOUR_EC2_PUBLIC_IP>
```

Run the automated setup script:
```bash
# Clone the repository or copy scripts/setup-ec2-k8s.sh
curl -sfL https://get.k3s.io | sh -

# Allow non-root user to run kubectl
mkdir -p ~/.kube
sudo cp /etc/rancher/k3s/k3s.yaml ~/.kube/config
sudo chown -R $USER:$USER ~/.kube
chmod 600 ~/.kube/config
echo "export KUBECONFIG=$HOME/.kube/config" >> ~/.bashrc
source ~/.bashrc

# Create namespace
kubectl create namespace taskflow
```
*(Or simply execute `./scripts/setup-ec2-k8s.sh` directly)*.

---

### 3. Connect GitHub Actions to Your EC2 Instance

Go to your repository on GitHub: **Settings > Secrets and variables > Actions > New repository secret**:

| Secret Name | Value |
|---|---|
| `EC2_HOST` | Public IP or DNS of your EC2 instance (e.g. `54.123.45.67`) |
| `EC2_USER` | `ubuntu` (or `ec2-user` for Amazon Linux) |
| `EC2_SSH_KEY` | Entire content of your `.pem` private key file (including `-----BEGIN RSA PRIVATE KEY-----`) |

Once configured, pushing code to `main`:
1. Runs CI tests (`pytest` for backend, `vite build` for frontend).
2. Builds and pushes the Docker container images to **GitHub Container Registry (`ghcr.io`)**.
3. SSHes securely into your EC2 cluster and executes a zero-downtime rolling update via `kubectl set image`.

---

### 4. Accessing the Application on EC2

Once deployed, open your browser:
- **Frontend App**: `http://<YOUR_EC2_PUBLIC_IP>:30080`
- **Backend API**: `http://<YOUR_EC2_PUBLIC_IP>:30800`
- **Swagger Docs**: `http://<YOUR_EC2_PUBLIC_IP>:30800/docs`

---

## 🐳 Running Locally with Docker Compose

```bash
docker compose up --build
```
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:8000](http://localhost:8000)

---

## 💻 Running Locally (Without Docker)

```bash
# Terminal 1 - Backend
cd backend && python -m uvicorn main:app --reload --port 8000

# Terminal 2 - Frontend
cd frontend && npm run dev
```
