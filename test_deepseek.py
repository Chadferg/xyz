import requests
import json
import time

def query_ollama(prompt, max_retries=3):
    url = "http://localhost:11434/api/generate"
    data = {
        "model": "deepseek-coder",
        "prompt": prompt,
        "stream": True
    }
    
    for attempt in range(max_retries):
        try:
            print(f"\nAttempt {attempt + 1} of {max_retries}")
            print(f"Sending request to {url}")
            
            response = requests.post(url, json=data, stream=True)
            response.raise_for_status()
            
            print("Connection established, waiting for response...")
            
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
                            print("\n\nResponse complete!")
                            return full_response
                    except json.JSONDecodeError as e:
                        print(f"\nError decoding JSON: {e}")
                        print(f"Problematic line: {line}")
            
            return full_response
            
        except requests.exceptions.RequestException as e:
            print(f"\nRequest error on attempt {attempt + 1}: {str(e)}")
            if attempt < max_retries - 1:
                wait_time = 2 ** attempt  # Exponential backoff
                print(f"Retrying in {wait_time} seconds...")
                time.sleep(wait_time)
            else:
                print("\nMax retries reached. Please check if Ollama server is running.")
                return f"Error: {str(e)}"

if __name__ == "__main__":
    test_prompt = "Write a simple function that adds two numbers and include a test case."
    print("Testing DeepSeek-Coder integration...")
    print(f"Using prompt: {test_prompt}")
    result = query_ollama(test_prompt)
    
    if result.startswith("Error:"):
        print("\nTest failed!")
        print(result)
    else:
        print("\nTest completed successfully!")
