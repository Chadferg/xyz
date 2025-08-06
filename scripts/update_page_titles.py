import os
import re

def get_page_details_from_app_js(app_js_content):
    """
    Extracts page names and their corresponding titles from App.js content.
    """
    page_details = {}
    # Regex to find Route components with pageName prop
    # This covers both <Route path="pages/:pageName/*" element={<DynamicLoaderWithOrgId />} />
    # and <Route path="administration" element={<DynamicLoaderWithOrgId pageName="00102-administration" />} />
    
    # Pattern for dynamic route: pages/:pageName/*
    dynamic_route_match = re.search(r'path="pages/:pageName/\*"', app_js_content)
    if dynamic_route_match:
        # For dynamic routes, we can't get specific page names from App.js directly.
        # We'll need to infer them from the file system later or rely on the explicit routes.
        print("Found dynamic route 'pages/:pageName/*', will rely on explicit routes for titles.")

    # Pattern for explicit routes with pageName prop
    # Captures the path (e.g., "administration") and the pageName prop value (e.g., "00102-administration")
    explicit_routes = re.findall(r'<Route\s+path="([^"]+)"\s+element={<DynamicLoaderWithOrgId\s+pageName="([^"]+)"\s*/>}', app_js_content)
    
    for route_path, page_name_prop in explicit_routes:
        # Convert page_name_prop (e.g., "00102-administration") to a human-readable title
        # "00102-administration" -> "Administration"
        # "00884-1-director-finance" -> "Director Finance"
        parts = page_name_prop.split('-')
        if len(parts[0]) == 5 and parts[0].isdigit(): # Check for 5-digit prefix
            title_parts = parts[1:]
            if parts[0] == '00884' and parts[1] == '1': # Special case for 00884-1
                title_parts = parts[2:] # Remove '1' as well
                title = 'Director Finance' # Hardcode for this specific case
            else:
                title = ' '.join(title_parts).replace('-', ' ').strip()
                title = ' '.join([word.capitalize() for word in title.split(' ')])
        else: # Fallback for other formats, though all should ideally be 5-digit prefixed
            title = ' '.join(parts).replace('-', ' ').strip()
            title = ' '.join([word.capitalize() for word in title.split(' ')])
        
        # Add "Page" suffix if not already present and it makes sense
        if not title.lower().endswith('page'):
            title += ' Page'
        
        page_details[page_name_prop] = title
        print(f"Extracted: Route Path='{route_path}', Page Name Prop='{page_name_prop}', Title='{title}'")

    return page_details

def update_page_component(file_path, page_title):
    """
    Adds or updates the document.title in a React component file.
    """
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Check if useEffect is already imported
        if "useEffect" not in content and "React, { useState, useEffect" not in content:
            # Add useEffect to React import if not present
            content = re.sub(r"import React, { useState", "import React, { useState, useEffect", content)
            print(f"Added useEffect import to {file_path}")

        # Check if document.title useEffect is already present
        title_effect_pattern = r"useEffect\(\s*document\.title\s*=\s*\"[^\"]+\"\s*,\s*\[\]\s*\);"
        if re.search(title_effect_pattern, content):
            print(f"Document title useEffect already exists in {file_path}. Updating...")
            # Update existing title
            content = re.sub(r'(useEffect\(\s*\(\)\s*=>\s*{\s*document\.title\s*=\s*")[^"]+(";\s*},?\s*\[\]\s*\);)', r'\g<1>' + page_title + r'\g<2>', content)
        else:
            print(f"Adding new document title useEffect to {file_path}...")
            # Find a good place to insert the new useEffect, e.g., after other useState/useEffect hooks
            # This regex looks for the last `useState` or `useEffect` and inserts after it.
            # If none found, it will insert after the component function declaration.
            insert_point_match = re.search(r'(const\s+\w+Component\s*=\s*\(\)\s*=>\s*{[\s\S]*?)(const\s+\[\w+,\s*\w+\]\s*=\s*useState\(.*?\);|useEffect\(.*?\);)', content)
            if insert_point_match:
                insert_index = insert_point_match.end()
                new_effect = f"\n\n  // Effect to set page title\n  useEffect(() => {{\n    document.title = \"{page_title}\";\n  }}, []);\n"
                content = content[:insert_index] + new_effect + content[insert_index:]
            else:
                # Fallback: insert right after the component function declaration
                component_declaration_match = re.search(r'(const\s+\w+Component\s*=\s*\(\)\s*=>\s*{)', content)
                if component_declaration_match:
                    insert_index = component_declaration_match.end()
                    new_effect = f"\n  // Effect to set page title\n  useEffect(() => {{\n    document.title = \"{page_title}\";\n  }}, []);\n"
                    content = content[:insert_index] + new_effect + content[insert_index:]
                else:
                    print(f"Could not find a suitable insertion point in {file_path}. Skipping.")
                    return False

        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Successfully updated {file_path} with title: '{page_title}'")
        return True
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False

def main():
    app_js_path = 'client/src/App.js'
    base_pages_dir = 'client/src/pages'

    if not os.path.exists(app_js_path):
        print(f"Error: {app_js_path} not found.")
        return

    with open(app_js_path, 'r', encoding='utf-8') as f:
        app_js_content = f.read()

    page_details = get_page_details_from_app_js(app_js_content)

    for page_name_prop, page_title in page_details.items():
        # Construct the expected file path
        # Example: "00102-administration" -> "client/src/pages/00102-administration/components/00102-administration-page.js"
        page_number_match = re.match(r'^(\d{5})', page_name_prop)
        if not page_number_match:
            print(f"Skipping '{page_name_prop}': Does not start with a 5-digit number.")
            continue
        
        page_number = page_number_match[1]
        page_slug = page_name_prop[len(page_number) + 1:] # Remove number and hyphen

        # Handle special case for 00884-1-director-finance
        if page_name_prop == "00884-1-director-finance":
            component_dir = os.path.join(base_pages_dir, f"{page_number}-1-director-finance", "components")
            component_file_name = f"{page_number}-1-director-finance-page.js"
        else:
            component_dir = os.path.join(base_pages_dir, f"{page_number}-{page_slug}", "components")
            component_file_name = f"{page_number}-{page_slug}-page.js"
        
        file_path = os.path.join(component_dir, component_file_name)

        if os.path.exists(file_path):
            print(f"\nProcessing file: {file_path}")
            update_page_component(file_path, page_title)
        else:
            print(f"\nWarning: Component file not found for '{page_name_prop}' at '{file_path}'. Skipping.")

if __name__ == "__main__":
    main()
