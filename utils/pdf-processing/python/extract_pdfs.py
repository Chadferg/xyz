import os
import json
from llama_index import SimpleDirectoryReader, download_loader

def process_pdfs():
    # Initialize the PDF loader
    PDFReader = download_loader("PDFReader")
    loader = PDFReader()
    
    # Get list of PDF files
    uploads_dir = "uploads"
    pdf_files = [f for f in os.listdir(uploads_dir) if f.lower().endswith('.pdf')]
    
    results = []
    
    # Process each PDF
    for pdf_file in pdf_files:
        try:
            file_path = os.path.join(uploads_dir, pdf_file)
            print(f"Processing {pdf_file}...")
            
            # Extract text from PDF
            documents = loader.load_data(file=file_path)
            
            # Store the extracted text
            result = {
                "file_name": pdf_file,
                "text": documents[0].text if documents else "",
                "metadata": documents[0].metadata if documents else {}
            }
            
            results.append(result)
            print(f"Successfully processed {pdf_file}")
            
        except Exception as e:
            print(f"Error processing {pdf_file}: {str(e)}")
            continue
    
    # Save results to a JSON file
    with open('extracted_texts.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    print("Extraction complete. Results saved to extracted_texts.json")

if __name__ == "__main__":
    process_pdfs()
