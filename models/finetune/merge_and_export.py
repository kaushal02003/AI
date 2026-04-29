"""
Purpose: Merges LoRA adapters into the base model and exports for serving.
Inputs: Base model name, adapter weights directory.
Outputs: Full HuggingFace weights (for vLLM) and GGUF file (for local llama.cpp demo).
Dependencies: unsloth
"""
import argparse
from unsloth import FastLanguageModel

def main(args):
    print(f"Loading model and adapters from {args.adapter_dir}...")
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=args.model,
        max_seq_length=2048,
        dtype=None,
        load_in_4bit=False,
    )
    
    # Load PEFT weights
    model.load_adapter(args.adapter_dir)
    
    if args.export_hf:
        print("Saving to HuggingFace format (16-bit) for vLLM serving...")
        model.save_pretrained_merged(args.output_dir + "_hf", tokenizer, save_method="merged_16bit")
        
    if args.export_gguf:
        print("Saving to GGUF format (q4_k_m) for local Ollama/llama.cpp serving...")
        model.save_pretrained_gguf(args.output_dir + "_gguf", tokenizer, quantization_method="q4_k_m")
        
    print("Export complete!")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", type=str, default="unsloth/llama-3-8b-Instruct-bnb-4bit")
    parser.add_argument("--adapter-dir", type=str, default="models/adapters")
    parser.add_argument("--output-dir", type=str, default="models/exported")
    parser.add_argument("--export-hf", action="store_true", default=True)
    parser.add_argument("--export-gguf", action="store_true", default=True)
    args = parser.parse_args()
    main(args)
