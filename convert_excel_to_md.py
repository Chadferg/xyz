import pandas as pd

df = pd.read_excel("Monthly_Lubricant_Requirements.xlsx")

with open("Monthly_Lubricant_Requirements.md", "w") as f:
    f.write(df.to_markdown(index=False))

print("Markdown file created successfully.")
