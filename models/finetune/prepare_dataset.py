"""
Purpose: Downloads, formats, and splits the code instruction dataset for fine-tuning.
Inputs: HuggingFace dataset name (default: iamtarun/python_code_instructions_18k_alpaca)
Outputs: train.jsonl, val.jsonl, test.jsonl in the specified output directory.
Dependencies: datasets, pandas
"""
import argparse
import os
from datasets import load_dataset

def main(args):
    print(f"Loading dataset {args.dataset}...")
    dataset = load_dataset(args.dataset, split='train')
    
    # Shuffle and split 80/10/10
    dataset = dataset.shuffle(seed=42)
    train_testvalid = dataset.train_test_split(test_size=0.2)
    test_valid = train_testvalid['test'].train_test_split(test_size=0.5)
    
    train_ds = train_testvalid['train']
    val_ds = test_valid['train']
    test_ds = test_valid['test']
    
    os.makedirs(args.output_dir, exist_ok=True)
    
    train_ds.to_json(os.path.join(args.output_dir, "train.jsonl"))
    val_ds.to_json(os.path.join(args.output_dir, "val.jsonl"))
    test_ds.to_json(os.path.join(args.output_dir, "test.jsonl"))
    
    print(f"Dataset saved to {args.output_dir}")
    print(f"Train: {len(train_ds)}, Val: {len(val_ds)}, Test: {len(test_ds)}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", type=str, default="iamtarun/python_code_instructions_18k_alpaca")
    parser.add_argument("--output-dir", type=str, default="data/finetune")
    args = parser.parse_args()
    main(args)
