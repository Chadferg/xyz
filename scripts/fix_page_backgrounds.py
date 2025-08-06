import os
import re

def get_page_info():
    """
    Extracts page prefixes and names from documentation files.
    """
    docs_dir = "docs"
    page_docs = []
    for filename in os.listdir(docs_dir):
        if filename.startswith("1300_") and filename.endswith(".md"):
            match = re.match(r"1300_(\d{4,5})_(.+)_PAGE\.md", filename)
            if match:
                prefix = match.group(1)
                page_name_slug = match.group(2).lower().replace('_', '-')
                if int(prefix) >= 200: # Filter for prefixes >= 00200
                    page_docs.append((prefix, page_name_slug))
    return sorted(list(set(page_docs))) # Remove duplicates and sort

def get_component_path(prefix, page_name_slug):
    """Constructs the expected path for the page component."""
    return f"client/src/pages/{prefix}-{page_name_slug}/components/{prefix}-{page_name_slug}-page.js"

def get_css_path(prefix, page_name_slug):
    """Constructs the expected path for the page-specific CSS file."""
    return f"client/src/common/css/pages/{prefix}-{page_name_slug}/{prefix}-pages-style.css"

def read_file_content(filepath):
    """Reads content of a file, returns None if not found."""
    if not os.path.exists(filepath):
        return None
    with open(filepath, 'r') as f:
        return f.read()

def write_file_content(filepath, content):
    """Writes content to a file, creating directories if necessary."""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'w') as f:
        f.write(content)

def update_component_file(filepath, content, prefix, page_name_slug):
    """Updates the component file to include page-background class and correct CSS import."""
    updated_content = content

    # 1. Ensure 'page-background' class is present on the main div
    # This is a heuristic, assuming the main div is the first div with 'page-container'
    if 'className="page-container"' in updated_content and 'page-background' not in updated_content:
        updated_content = updated_content.replace(
            'className="page-container"',
            'className="page-container page-background"'
        )
        print(f"  - Added 'page-background' class to {filepath}")

    # 2. Ensure correct CSS import path
    old_css_import_pattern = r'import "\.\.\/(?:[^\/]+\/)*(\d{4,5}-home\.css)";'
    new_css_import_path = f"../../../common/css/pages/{prefix}-{page_name_slug}/{prefix}-pages-style.css"
    
    # Check for existing incorrect relative import
    match_old_relative_import = re.search(r'import "\.\.\/(?:[^\/]+\/)*(\d{4,5}-pages-style\.css)";', updated_content)
    if match_old_relative_import:
        current_relative_path = match_old_relative_import.group(0)
        if current_relative_path != f'import "{new_css_import_path}";':
            updated_content = updated_content.replace(current_relative_path, f'import "{new_css_import_path}";')
            print(f"  - Updated CSS import path in {filepath}")
    else:
        # If no relative import found, check for alias import
        match_alias_import = re.search(r'import "@common-css/pages/\d{4,5}-.+?\.css";', updated_content)
        if match_alias_import:
            # Replace alias import with relative import if it's not the correct one
            updated_content = updated_content.replace(match_alias_import.group(0), f'import "{new_css_import_path}";')
            print(f"  - Replaced alias CSS import with relative path in {filepath}")
        else:
            # Fallback: if no specific page CSS import found, add it
            # Find a good place to insert, e.g., after other @common-css imports
            if '@common-css/components/00200-chatbot.css";' in updated_content:
                updated_content = updated_content.replace(
                    '@common-css/components/00200-chatbot.css";',
                    f'@common-css/components/00200-chatbot.css";\nimport "{new_css_import_path}";'
                )
                print(f"  - Added new CSS import to {filepath}")
            else:
                # As a last resort, add it at the end of imports
                print(f"  - WARNING: Could not find ideal place for CSS import in {filepath}. Appending.")
                updated_content = updated_content.replace(
                    'import { useLocation } from \'react-router-dom\'; // Import useLocation',
                    f'import {{ useLocation }} from \'react-router-dom\'; // Import useLocation\nimport "{new_css_import_path}";'
                )


    return updated_content

def update_css_file(filepath, content, prefix):
    """Ensures the CSS file contains the page-background rule."""
    background_rule = f"""
.page-background {{
  background-image: url('/assets/default/{prefix}.png'); /* Use direct public path for page background */
  background-size: cover;
  background-position: center bottom;
  background-repeat: no-repeat;
  z-index: -1; /* Ensure it's behind content */
  position: fixed; /* Ensure it covers the whole viewport */
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
}}
"""
    updated_content = content
    if ".page-background {" not in updated_content:
        updated_content += background_rule
        print(f"  - Added .page-background rule to {filepath}")
    else:
        # If .page-background exists, ensure the image URL is correct
        current_image_url_match = re.search(r"background-image:\s*url\(['\"]?\/assets\/default\/\d{4,5}\.png['\"]?\);", updated_content)
        expected_image_url = f"url('/assets/default/{prefix}.png')"
        if not current_image_url_match or current_image_url_match.group(0) != f"background-image: {expected_image_url};":
            updated_content = re.sub(
                r"background-image:\s*url\(['\"]?\/assets\/default\/\d{4,5}\.png['\"]?\);",
                f"background-image: {expected_image_url};",
                updated_content
            )
            print(f"  - Updated background-image URL in {filepath}")
    return updated_content

def main():
    pages = get_page_info()
    
    for prefix, page_name_slug in pages:
        print(f"Processing page: {prefix}-{page_name_slug}")
        
        component_filepath = get_component_path(prefix, page_name_slug)
        css_filepath = get_css_path(prefix, page_name_slug)

        # Process Component File
        component_content = read_file_content(component_filepath)
        if component_content is None:
            print(f"  - Component file not found: {component_filepath}. Skipping.")
        else:
            updated_component_content = update_component_file(component_filepath, component_content, prefix, page_name_slug)
            if updated_component_content != component_content:
                write_file_content(component_filepath, updated_component_content)
                print(f"  - Component file updated: {component_filepath}")
            else:
                print(f"  - No changes needed for component file: {component_filepath}")

        # Process CSS File
        css_content = read_file_content(css_filepath)
        if css_content is None:
            print(f"  - CSS file not found: {css_filepath}. Creating it.")
            css_content = "" # Start with empty content to add the rule
        
        updated_css_content = update_css_file(css_filepath, css_content, prefix)
        if updated_css_content != css_content:
            write_file_content(css_filepath, updated_css_content)
            print(f"  - CSS file updated: {css_filepath}")
        else:
            print(f"  - No changes needed for CSS file: {css_filepath}")

if __name__ == "__main__":
    main()
