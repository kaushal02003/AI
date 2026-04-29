# What this file does: Provisions the Google Cloud infrastructure (GKE, Cloud SQL, GCS) for our RAG pipeline.
# Why it's needed: Allows us to deploy the exact same application on GCP as we do on AWS.
# How it connects to the rest: This sets up the base hardware. We pass the outputs of this to the k8s-bootstrap module.

provider "google" {
  project = var.project_id
  region  = var.region
}

# 1. VPC Network
resource "google_compute_network" "vpc" {
  name                    = "rag-vpc"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "subnet" {
  name          = "rag-subnet"
  ip_cidr_range = "10.0.0.0/16"
  region        = var.region
  network       = google_compute_network.vpc.id
}

# 2. GKE Autopilot Cluster
# Autopilot is chosen over Standard for zero-node-management and portfolio simplicity
resource "google_container_cluster" "gke" {
  name     = "rag-gke-cluster"
  location = var.region
  network  = google_compute_network.vpc.id
  subnetwork = google_compute_subnetwork.subnet.id

  # Enable Autopilot
  enable_autopilot = true

  # Workload Identity (Best practice for giving pods GCP permissions instead of Service Account Keys)
  workload_identity_config {
    workload_pool = "${var.project_id}.svc.id.goog"
  }
}

# 3. Cloud SQL (Postgres) - Equivalent to AWS RDS Aurora
resource "google_sql_database_instance" "postgres" {
  name             = "rag-postgres-db"
  database_version = "POSTGRES_15"
  region           = var.region

  settings {
    tier = "db-f1-micro" # Free tier eligible for portfolio
    ip_configuration {
      ipv4_enabled    = true
    }
  }
}

# 4. Google Cloud Storage (GCS) - Equivalent to AWS S3
resource "google_storage_bucket" "model_bucket" {
  name          = "rag-model-bucket-${var.project_id}"
  location      = var.region
  force_destroy = true
  
  uniform_bucket_level_access = true
}

# 5. Call the shared Kubernetes Bootstrap module
module "k8s_bootstrap" {
  source = "../modules/k8s-bootstrap"
  
  # Pass credentials so the module can talk to GKE
  cluster_endpoint       = google_container_cluster.gke.endpoint
  cluster_ca_certificate = google_container_cluster.gke.master_auth[0].cluster_ca_certificate
  
  # Pass infrastructure endpoints
  db_connection_string = google_sql_database_instance.postgres.public_ip_address
  bucket_name          = google_storage_bucket.model_bucket.name
}
