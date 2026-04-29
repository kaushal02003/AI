"""
Purpose: Evaluates the live RAG pipeline using RAGAS metrics.
Inputs: eval/golden_testset.jsonl (containing question, ground_truth)
Outputs: eval/reports/ragas_report.json
Dependencies: ragas, langchain, requests, pandas
"""
import os
import json
import requests
import pandas as pd
from datasets import Dataset
from ragas import evaluate
from ragas.metrics import (
    faithfulness,
    answer_relevancy,
    context_precision,
    context_recall,
)
from langchain_openai import ChatOpenAI

RAG_API_URL = os.getenv("RAG_API_URL", "http://localhost:8000/v1/chat")

def query_rag_pipeline(question):
    # Simulates querying our LangGraph endpoint
    payload = {"query": question}
    try:
        response = requests.post(RAG_API_URL, json=payload, timeout=30)
        response.raise_for_status()
        data = response.json()
        return data.get("answer", ""), data.get("contexts", [])
    except Exception as e:
        print(f"Error querying pipeline: {e}")
        return "", []

def main():
    print("Loading golden test set...")
    with open("eval/golden_testset.jsonl", "r") as f:
        testset = [json.loads(line) for line in f]
    
    data = {
        "question": [],
        "answer": [],
        "contexts": [],
        "ground_truth": []
    }
    
    print("Executing queries against RAG pipeline...")
    for item in testset:
        question = item["question"]
        ground_truth = item["ground_truth"]
        
        answer, contexts = query_rag_pipeline(question)
        
        data["question"].append(question)
        data["answer"].append(answer)
        data["contexts"].append(contexts)
        data["ground_truth"].append(ground_truth)
        
    dataset = Dataset.from_dict(data)
    
    print("Running RAGAS evaluation...")
    # RAGAS uses an LLM as a judge (defaulting to OpenAI via Langchain if OPENAI_API_KEY is set)
    result = evaluate(
        dataset,
        metrics=[
            faithfulness,
            answer_relevancy,
            context_precision,
            context_recall,
        ],
    )
    
    df = result.to_pandas()
    os.makedirs("eval/reports", exist_ok=True)
    report_path = "eval/reports/ragas_report.json"
    
    summary = {
        "faithfulness": df["faithfulness"].mean(),
        "answer_relevancy": df["answer_relevancy"].mean(),
        "context_precision": df["context_precision"].mean(),
        "context_recall": df["context_recall"].mean()
    }
    
    with open(report_path, "w") as f:
        json.dump(summary, f, indent=4)
        
    print(f"Evaluation complete. Report saved to {report_path}")
    print(json.dumps(summary, indent=4))
    
    # Fail CI if thresholds aren't met
    if summary["faithfulness"] < 0.90 or summary["context_precision"] < 0.80:
        print("ERROR: Pipeline failed evaluation thresholds (Faithfulness >= 0.90, Context Precision >= 0.80)")
        exit(1)

if __name__ == "__main__":
    main()
