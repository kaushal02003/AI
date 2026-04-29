#!/bin/bash
# What this script does: Automates the deployment of our Terraform GCP module and connects to the cluster.
# Why it's needed: Provides a single command to spin up the entire infrastructure.

set -e

# 1. Authenticate with GCP (Assumes gcloud CLI is installed)
echo "Authenticating with Google Cloud..."
# Uncomment this if running fresh: gcloud auth application-default login
export PROJECT_ID=$(gcloud config get-value project)

# 2. Navigate to the GCP Terraform directory
cd infra/terraform/gcp

# 3. Initialize and Apply Terraform
echo "Initializing Terraform..."
terraform init

echo "Applying Terraform (this takes ~10 minutes to provision GKE and Cloud SQL)..."
terraform apply -var="project_id=${PROJECT_ID}" -auto-approve

# 4. Connect kubectl to the new cluster
CLUSTER_NAME=$(terraform output -raw kubernetes_cluster_name)
REGION="us-central1"

echo "Fetching kubeconfig for cluster: ${CLUSTER_NAME}..."
gcloud container clusters get-credentials ${CLUSTER_NAME} --region ${REGION}

echo "✅ GCP Deployment Complete!"
echo "Run 'kubectl get pods --all-namespaces' to verify."
