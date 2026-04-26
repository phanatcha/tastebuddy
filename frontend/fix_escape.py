import os

def fix_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()
    
    # Replace \${ with ${
    new_content = content.replace(r"\${", "${")
    
    if new_content != content:
        with open(filepath, 'w') as f:
            f.write(new_content)
        print(f"Fixed {filepath}")

for root, _, files in os.walk('src'):
    for f in files:
        if f.endswith('.js') or f.endswith('.jsx'):
            fix_file(os.path.join(root, f))
