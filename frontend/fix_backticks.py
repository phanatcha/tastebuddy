import os

for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith('.jsx') or file.endswith('.js'):
            path = os.path.join(root, file)
            with open(path, 'r') as f:
                content = f.read()
            new_content = content.replace(r"\`", "`")
            if new_content != content:
                with open(path, 'w') as f:
                    f.write(new_content)
                print("Fixed " + path)
