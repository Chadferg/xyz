#!/usr/bin/env python3
import sys
import requests
import json
import time

def query_deepseek(prompt, max_retries=3):
    url = "http://localhost:11434/api/generate"
    data = {
        "model": "deepseek-coder",
        "prompt": prompt,
        "stream": True
    }
    
    for attempt in range(max_retries):
        try:
            response = requests.post(url, json=data, stream=True)
            response.raise_for_status()
            
            full_response = ""
            for line in response.iter_lines():
                if line:
                    try:
                        json_response = json.loads(line)
                        if 'response' in json_response:
                            chunk = json_response['response']
                            print(chunk, end='', flush=True)
                            full_response += chunk
                        if json_response.get('done', False):
                            print("\n")
                            return full_response
                    except json.JSONDecodeError:
                        continue
            
            return full_response
            
        except requests.exceptions.RequestException as e:
            print(f"\nError on attempt {attempt + 1}: {str(e)}", file=sys.stderr)
            if attempt < max_retries - 1:
                wait_time = 2 ** attempt
                print(f"Retrying in {wait_time} seconds...", file=sys.stderr)
                time.sleep(wait_time)
            else:
                print("\nFailed to connect to Ollama server. Make sure it's running with 'ollama serve'", file=sys.stderr)
                sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 deepseek_cli.py 'your prompt here'")
        print("Example: python3 deepseek_cli.py 'Write a function to calculate fibonacci numbers'")
        sys.exit(1)
    
    prompt = ' '.join(sys.argv[1:])
    query_deepseek(prompt)
