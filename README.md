# WooCommerce Multi-Store Provisioning Platform

A Kubernetes-based platform for automatically provisioning and managing multiple isolated WooCommerce stores using Helm charts and namespace-level isolation.

---

## 1. Project Overview

This platform automates the creation, management, and deletion of independent WooCommerce stores on Kubernetes. Each store runs in its own isolated namespace with dedicated WordPress, MariaDB, persistent storage, and Ingress routing. A React dashboard provides a simple interface for non-technical users to provision stores without touching Kubernetes directly.

**Tech Stack:** Node.js + Express (backend) | React + Vite (frontend) | Kubernetes (Minikube) | Helm (bitnami/wordpress) | Nginx Ingress | MariaDB

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│              React Dashboard (localhost:5173)           │
│  -  Create new stores via form                          │
│  -  View all stores and real-time status                │
│  -  Delete stores with one click                        │
└─────────────────────────────────────────────────────────┘
                          │
                          │ REST API (HTTP)
                          ▼
┌─────────────────────────────────────────────────────────┐
│           Backend API (Node.js, localhost:3000)         │
│  -  POST /stores - Create store                         │
│  -  GET /stores - List all stores                       │
│  -  DELETE /stores/:id - Delete store                   │
│  -  Background status monitoring                        │
│  -  State persistence (stores.json)                     │
└─────────────────────────────────────────────────────────┘
                          │
         ┌────────────────┼────────────────┐
         ▼                ▼                ▼
    ┌────────┐      ┌──────────┐     ┌─────────┐
    │  Helm  │      │Kubernetes│     │  State  │
    │Commands│      │ Commands │     │ Storage │
    └────────┘      └──────────┘     └─────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│           Kubernetes Cluster (Minikube)                 │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │     Ingress Controller (nginx)                    │  │
│  │  Routes: store-{id}.127.0.0.1.nip.io → Service    │  │
│  └───────────────────────────────────────────────────┘  │
│                          │                              │
│        ┌─────────────────┴─────────────────┐            │
│        ▼                                   ▼            │
│  ┌──────────────┐                    ┌──────────────┐   │
│  │ Namespace:   │                    │ Namespace:   │   │
│  │ store-abc    │                    │ store-xyz    │   │
│  │              │                    │              │   │
│  │ -  Ingress   │                    │ -  Ingress   │   │
│  │ -  WordPress │                    │ -  WordPress │   │
│  │ -  MariaDB   │                    │ -  MariaDB   │   │
│  │ -  Services  │                    │ -  Services  │   │
│  │ -  PVCs      │                    │ -  PVCs      │   │
│  └──────────────┘                    └──────────────┘   │
└─────────────────────────────────────────────────────────┘
```

**Component Responsibilities:**

- **React Dashboard:** User interface for store CRUD operations, auto-refreshes status every 5 seconds
- **Backend API:** Generates Helm values, executes kubectl/Helm commands, monitors pod readiness, persists state
- **Kubernetes:** Orchestrates containers, provides namespace isolation, manages persistent storage
- **Helm:** Deploys WordPress + MariaDB as a single unit using bitnami/wordpress chart
- **Ingress Controller:** Routes HTTP traffic to correct store based on hostname



## 3. Local Setup Instructions

### Prerequisites

- Minikube (v1.30+)
- kubectl (v1.27+)
- Helm (v3.12+)
- Node.js (v18+)
- Git

### Setup Steps

**1. Start Minikube**
```bash
minikube start 
kubectl cluster-info  # Verify
```

**2. Enable Ingress**
```bash
minikube addons enable ingress
kubectl get pods -n ingress-nginx  # Wait for Running status
```

**3. Add Helm Repository**
```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
```

**4. Get Minikube IP**
```bash
minikube ip  # Note this IP (e.g., 192.168.49.2)
```

**5. Setup Backend**
```bash
cd store-provisioning-backend
npm install

# IMPORTANT: Update Minikube IP in code
# Edit src/services/helmService.js line 5
# Edit src/controllers/storeController.js (monitorStoreStatus function)
# Set: const minikubeIp = '<YOUR_MINIKUBE_IP>';

node server.js  # Keep running
```

**6. Setup Frontend** (new terminal)
```bash
cd store-dashboard
npm install
npm run dev  # Keep running
```

**7. Start Minikube Tunnel** (new terminal, Windows/Mac only)
```bash
minikube tunnel  # Keep running, enter password if prompted
```

**8. Verify Setup**
- Dashboard: http://localhost:5173/
- Backend: http://localhost:3000/health

---

## 4. How to Create a Store & Place an Order

### Create Store

1. Open dashboard: http://localhost:5173/
2. Fill form:
   - Store Name: `Test Store`
   - Admin Password: `Pass123!` (remember this)
3. Click **"Create Store"**
4. Store appears with status **"Provisioning"** (orange badge)
5. Wait 2-4 minutes for status to change to **"Ready"** (green badge)

### Access WordPress

1. Click store URL from dashboard (e.g., `http://store-abc.127.0.0.1.nip.io`)
2. Navigate to: `http://store-abc.127.0.0.1.nip.io/wp-admin`
3. Login:
   - Username: `admin`
   - Password: `Pass123!` (from step 2)

### Install WooCommerce & Place Order

1. In WordPress admin: **Plugins → Add New**
2. Search `WooCommerce`, click **Install Now → Activate**
3. Complete setup wizard (skip optional steps)
4. Enable payment: **WooCommerce → Settings → Payments → Enable "Cash on delivery" → Save**
5. Add product: **Products → Add New**
   - Name: `Test Product`
   - Price: `1000`
   - Check "In stock"
   - Click **Publish**
6. Place order: **Visit Site → Add to cart → Checkout**
   - Fill billing details
   - Select "Cash on delivery"
   - Click **Place order**
7. Verify: **WooCommerce → Orders** (order appears)

**Definition of Done satisfied:**  Store created, WooCommerce functional, order placed successfully.

### Delete Store

1. Return to dashboard
2. Click **"Delete Store"** on store card
3. Confirm deletion
4. Store removed (namespace, pods, PVCs all deleted)

---

## 5. Codebase Overview

### Backend Structure
```
store-provisioning-backend/
├── server.js                      # Express server
├── data/stores.json              # Persistent state
└── src/
    ├── routes/storeRoutes.js     # API endpoints
    ├── controllers/
    │   └── storeController.js    # Create/delete/monitor logic
    ├── services/
    │   ├── helmService.js        # Helm install/uninstall
    │   └── k8sService.js         # kubectl commands
    └── utils/
        ├── fileStore.js          # Read/write stores.json
        └── idGenerator.js        # Generate unique IDs
```

**Key Logic:**
- `storeController.js`: Orchestrates provisioning flow, runs background monitoring loop
- `helmService.js`: Generates per-store Helm values file, executes `helm install/uninstall`
- `k8sService.js`: Checks pod status via `kubectl get pods -o json`

### Frontend Structure
```
store-dashboard/
└── src/
    ├── App.jsx                   # Main component
    ├── components/
    │   ├── CreateStoreForm.jsx   # Store creation form
    │   ├── StoreCard.jsx         # Individual store display
    │   └── StoreList.jsx         # List container
    └── services/
        └── api.js                # Backend API client (axios)
```

**Key Features:**
- Auto-refresh every 5 seconds (fetches `/stores` endpoint)
- Real-time status badge updates
- Form validation and error handling

### Provisioning Flow

1. User submits form → Frontend calls `POST /stores`
2. Backend generates unique ID (timestamp + random string)
3. Creates namespace: `kubectl create namespace store-{id}`
4. Generates `values-store-{id}.yaml` with:
   - Admin password, store name
   - Ingress hostname: `store-{id}.127.0.0.1.nip.io`
   - Fixed CPU and memory limits defined in Helm values
   - Storage size
5. Runs: `helm install store-{id} bitnami/wordpress -f values-store-{id}.yaml -n store-{id}`
6. Returns API response immediately (async provisioning)
7. Background thread polls: `kubectl get pods -n store-{id}` every 10 seconds
8. Updates status in `stores.json`: Provisioning → Ready (when all pods Running)

---

## 6. Helm & Kubernetes Design

### Why Helm?

Deploying WordPress manually requires creating ~10 Kubernetes resources (Deployment, Service, PVC, Secret, ConfigMap, Ingress). Helm provides:
- **Templating:** Parameterize values per store (name, password, hostname)
- **Atomic Operations:** Install/uninstall all resources together
- **Consistency:** Same configuration for every store
- **Community Charts:** Leverage battle-tested bitnami/wordpress chart

### Why Namespace-per-Store?


**Namespace-per-store provides:**
- **Resource Isolation:** CPU/memory quotas per namespace
- **Network Isolation:** Pods can't communicate across namespaces by default
- **Clean Deletion:** `kubectl delete namespace` removes all resources atomically
- **Logical Grouping:** All store resources in one place

### How Persistence Works

Each store gets 2 PersistentVolumeClaims:
- **WordPress PVC (2Gi):** Stores themes, plugins, uploads, wp-config
- **MariaDB PVC (2Gi):** Stores all database tables (products, orders, users)

**Local (Minikube):**
- StorageClass: `standard` (hostPath, data on Minikube VM)
- Reclaim policy: Delete (PV removed with PVC)

**Production (VPS):**
- Would use: Block storage (Longhorn, OpenEBS) or cloud volumes
- Reclaim policy: Retain or backup before delete

### How Ingress Routing Works

**Problem:** Multiple stores on same cluster (same IP) need unique URLs.

**Solution:** Hostname-based routing via Nginx Ingress Controller.

**Flow:**
1. Browser requests: `http://store-abc.127.0.0.1.nip.io/`
2. nip.io resolves to `127.0.0.1`
3. Request reaches Ingress Controller (via minikube tunnel)
4. Ingress Controller reads `Host` header: `store-abc.127.0.0.1.nip.io`
5. Matches Ingress rule in namespace `store-abc`
6. Proxies to Service `store-abc-wordpress:80`
7. WordPress pod receives request

**nip.io advantage:** No DNS configuration needed (`.127.0.0.1.nip.io` auto-resolves).

---

## 7. Local-to-Production (VPS / k3s)

**Note:** Production deployment is NOT implemented but architecture supports it.

### Key Differences

| Aspect | Local (Minikube) | Production (VPS + k3s) |
|--------|------------------|------------------------|
| **Kubernetes** | Minikube | k3s (lightweight K8s) |
| **Ingress** | Minikube addon | Install via Helm |
| **DNS** | nip.io (automatic) | Real domain + wildcard A record |
| **Storage** | hostPath | Block storage (Longhorn) |
| **HTTPS** | None (HTTP only) | cert-manager + Let's Encrypt |
| **Tunnel** | Required (Windows/Mac) | Not needed |

### Production Changes

**1. DNS Configuration**
```
# Register domain: mystores.com
# Add wildcard DNS record:
*.mystores.com → <VPS_PUBLIC_IP>

# Stores become:
store-abc.mystores.com
store-xyz.mystores.com
```

**2. Ingress Controller**
```bash
# Install nginx-ingress via Helm
helm install ingress-nginx ingress-nginx/ingress-nginx \
  --set controller.service.externalIPs={<VPS_PUBLIC_IP>}
```

**3. HTTPS/TLS**
```bash
# Install cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Ingress values change:
ingress:
  tls: true
  certManager: true
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
```

**4. Storage**
```bash
# Install Longhorn for persistent storage
helm install longhorn longhorn/longhorn --namespace longhorn-system

# Helm values change:
persistence:
  storageClass: longhorn
  size: 10Gi
```

### values-local.yaml vs values-prod.yaml

**Backend would maintain two Helm value templates:**

**Local:**
```yaml
ingress:
  hostname: ${storeId}.127.0.0.1.nip.io
  tls: false
persistence:
  size: 2Gi
resources:
  requests: {memory: 256Mi, cpu: 250m}
```

**Production:**
```yaml
ingress:
  hostname: ${storeId}.mystores.com
  tls: true
  certManager: true
persistence:
  storageClass: longhorn
  size: 10Gi
resources:
  requests: {memory: 512Mi, cpu: 500m}
```

---

## 8. System Design & Tradeoffs

### Architecture Choices

**Why WooCommerce over Medusa?**
- Mature Helm chart available (bitnami/wordpress) - production-ready, well-maintained
- Assignment focus is Kubernetes provisioning, not e-commerce platform
- WooCommerce works out-of-the-box (no custom Docker image needed)
- Medusa would require building custom Helm chart (out of scope)

**Why File-Based State (stores.json)?**
- Simple, no external database dependency
- Sufficient for demo scale (5-10 stores)
- Easy to debug (human-readable JSON)
- Acceptable tradeoff: Not scalable to 100+ stores, no concurrent write protection

**Idempotency:**
- Store IDs are timestamp-based (collision unlikely)
- Backend checks namespace existence before creation
- Helm install is idempotent (fails if release exists)

**Failure Handling:**
- Background monitoring detects pod failures
- Status updates: Provisioning → Failed (after 30 attempts)
- Failed stores visible in dashboard (red badge)
- Manual intervention required (no auto-retry)

**Cleanup:**
- Helm uninstall removes all chart-managed resources
- Namespace deletion removes everything (PVCs, Secrets, Services)
- No orphaned resources (verified via kubectl)

The system was designed to prioritize correctness, isolation, and clean lifecycle management over advanced optimizations.




## 9. Troubleshooting

**Store stuck in "Provisioning":**
```bash
kubectl get pods -n store-{id}  # Check pod status
kubectl logs -n store-{id} <pod-name>  # Check logs
```

**Connection timeout on store URL:**
```bash
minikube tunnel  # Ensure running on Windows/Mac
```

**Dashboard not showing stores:**
```bash
curl http://localhost:3000/stores  # Check backend
node server.js  # Restart backend if needed
```

