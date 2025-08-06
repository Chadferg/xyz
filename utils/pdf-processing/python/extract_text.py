import sys
import json
import os
from pathlib import Path

def parse_pdf(pdf_path: str):
    """Parse PDF and return text content"""
    print(f"Processing file: {pdf_path}", file=sys.stderr)
    
    # For testing, return dummy data
    result = {
        'success': True,
        'text': 'Test content',
        'metadata': {
            'total_segments': 1,
            'image_count': 0,
            'file_metadata': {},
            'has_images': False
        }
    }
    
    # Save result to JSON file
    output_dir = Path('parsed_results')
    output_dir.mkdir(exist_ok=True)
    output_path = output_dir / f"{Path(pdf_path).name}.json"
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(result, f, indent=2, ensure_ascii=False)
    
    print(f"Saved parsed results to: {output_path}", file=sys.stderr)
    return result

if __name__ == '__main__':
    if len(sys.argv) > 2:
        print(json.dumps({'success': False, 'error': 'Too many arguments'}))
        sys.exit(1)
        
    if len(sys.argv) == 2:
        # Process single file
        pdf_path = sys.argv[1]
        if not Path(pdf_path).exists():
            print(json.dumps({'success': False, 'error': f'File not found: {pdf_path}'}))
            sys.exit(1)
        
        result = parse_pdf(pdf_path)
        print(json.dumps(result))
    else:
        print(json.dumps({'success': False, 'error': 'No PDF file specified'}))
        sys.exit(1)
