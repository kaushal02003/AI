"""
Purpose: Generates a golden test set of Q&A pairs from raw domain documents.
Inputs: raw_docs/ (folder containing code/markdown files)
Outputs: eval/golden_testset.jsonl
Dependencies: ragas, langchain, openai
"""
import os
import json
from ragas.testset.generator import TestsetGenerator
from ragas.testset.evolutions import simple, reasoning, multi_context
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_community.document_loaders import DirectoryLoader

def main():
    print("Loading documents from raw_docs/...")
    loader = DirectoryLoader("raw_docs/", glob="**/*.md")
    documents = loader.load()
    
    if not documents:
        print("No documents found. Please place markdown/code files in raw_docs/")
        return
        
    print(f"Loaded {len(documents)} documents. Initializing generator...")
    
    # We use a powerful model (e.g., GPT-4o) to generate the ground truth tests
    generator_llm = ChatOpenAI(model="gpt-4o")
    critic_llm = ChatOpenAI(model="gpt-4o")
    embeddings = OpenAIEmbeddings()
    
    generator = TestsetGenerator.from_langchain(
        generator_llm,
        critic_llm,
        embeddings
    )
    
    print("Generating 50 synthetic test cases...")
    # Generate tests with different complexity levels
    testset = generator.generate_with_langchain_docs(
        documents,
        test_size=50,
        distributions={simple: 0.5, reasoning: 0.25, multi_context: 0.25}
    )
    
    df = testset.to_pandas()
    
    os.makedirs("eval", exist_ok=True)
    with open("eval/golden_testset.jsonl", "w") as f:
        for _, row in df.iterrows():
            record = {
                "question": row["question"],
                "ground_truth": row["ground_truth"],
                "contexts": row["contexts"]
            }
            f.write(json.dumps(record) + "\n")
            
    print("Successfully generated eval/golden_testset.jsonl")

if __name__ == "__main__":
    main()
