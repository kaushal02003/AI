# Scalable RAG Pipeline: Enterprise Coding Assistant

![Python](https://img.shields.io/badge/Python-3.10-blue)
![LangGraph](https://img.shields.io/badge/LangGraph-Agentic-orange)
![Llama-3](https://img.shields.io/badge/Model-FineTuned_Llama_3-purple)
![Qdrant](https://img.shields.io/badge/Vector_DB-Qdrant-red)
![Neo4j](https://img.shields.io/badge/Graph_DB-Neo4j-blue)
![Ray](https://img.shields.io/badge/Serving-Ray_vLLM-blue)
![AWS](https://img.shields.io/badge/Cloud-AWS_EKS-yellow)
![GCP](https://img.shields.io/badge/Cloud-GCP_GKE-green)

An enterprise-grade, multi-cloud Retrieval-Augmented Generation (RAG) pipeline fine-tuned specifically for code generation and internal API discovery.

## 🚀 Overview

Generic RAG systems often fail in highly technical domains like software engineering. This project solves that by transforming a standard RAG pipeline into an **Agentic Coding Copilot**. 

It leverages a hybrid retrieval strategy (Semantic + Graph) and a custom fine-tuned LLM to accurately answer complex developer questions such as: *"How do I implement the AuthMiddleware for the billing service, and which downstream services will it affect?"*

### Key Upgrades over Standard RAG
- **Fine-Tuned Domain Model:** Instead of relying on a generic LLM, we fine-tuned `Llama-3-8B` using Unsloth (LoRA) on an 18k Python instruction dataset, specifically optimizing it for code generation.
- **Hybrid Retrieval (Vector + Graph):** Uses **Qdrant** for semantic search (finding code snippets) and **Neo4j** for structural queries (mapping microservice dependencies and call graphs).
- **Agentic Routing:** Built with **LangGraph** to handle cyclic workflows. If the agent detects the retrieved code has syntax errors or missing context, it loops back to retrieve more data before returning an answer.
- **Quantitative Evaluation:** Integrated **RAGAS** into GitHub Actions to rigorously measure *Faithfulness* and *Context Precision*. No more "vibes-based" testing.
- **Multi-Cloud Infrastructure:** Fully managed via Terraform with modules for both **AWS EKS** and **GCP GKE Autopilot**, ensuring zero vendor lock-in.

---

## 🏗️ Architecture Flow

1. **User Query:** Developer asks a technical question via the FastAPI endpoint.
2. **LangGraph Router:** The orchestrator decides if the query requires semantic retrieval, structural retrieval, or both.
3. **Retrieval:**
   - *Semantic:* Hits Qdrant to find exact code snippets.
   - *Structural:* Hits Neo4j to find relationship dependencies.
4. **Synthesis:** The fine-tuned Llama-3 model (served distributedly via Ray & vLLM) generates the final code output based on the merged context.
5. **Evaluation (CI/CD):** RAGAS validates that the output doesn't hallucinate non-existent API endpoints.

---

## 💻 Quickstart (Local Demo Mode)

Want to see it run without spinning up a Kubernetes cluster? Use the local Docker Compose setup.

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/scalable-rag-pipeline.git
cd scalable-rag-pipeline

# 2. Spin up Qdrant, Neo4j, and the FastAPI backend
docker-compose up -d

# 3. Serve the quantized GGUF model via Ollama
ollama run hf.co/yourusername/llama-3-8b-code-finetuned
```

## ☁️ Cloud Deployment (Production)

Deploy to either AWS or GCP using the provided Terraform modules.

**For GCP (GKE Autopilot):**
```bash
./scripts/deploy_gcp.sh
```

**For AWS (EKS):**
```bash
./scripts/deploy_aws.sh
```

---

## 🧪 Evaluation Pipeline

This repository treats RAG evaluation as a first-class citizen. 
We use an LLM-as-a-judge (RAGAS) triggered via GitHub actions. 

Our minimum CI/CD merge thresholds:
- **Faithfulness:** `> 0.90`
- **Context Precision:** `> 0.80`

Run locally:
```bash
python eval/ragas_eval.py
```
