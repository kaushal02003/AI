output "kubernetes_cluster_name" {
  value       = google_container_cluster.gke.name
  description = "GKE Cluster Name"
}

output "kubernetes_cluster_endpoint" {
  value       = google_container_cluster.gke.endpoint
  description = "GKE Cluster Endpoint"
}

output "database_public_ip" {
  value       = google_sql_database_instance.postgres.public_ip_address
  description = "Cloud SQL Public IP"
}

output "model_bucket_name" {
  value       = google_storage_bucket.model_bucket.name
  description = "GCS Bucket Name for Models"
}
