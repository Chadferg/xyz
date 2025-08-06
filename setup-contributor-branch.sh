#!/bin/bash
set -e

# Automated branch setup for contributors
setup_contributor_branch() {
    local contributor=$1
    local page_id=$2  
    local agent_name=$3
    local repo_dir="${4:-$HOME/construct_ai}"

    # Generate branch name
    local prefix=$(printf "%05d" "$page_id")
    local branch_name="${contributor}/${prefix}-${agent_name}"

    echo "🔧 Setting up branch: $branch_name"

    # Check if repo directory exists
    if [ ! -d "$repo_dir" ]; then
        echo "📦 Cloning repository..."
        git clone https://github.com/Construct-AI-primary/construct_ai.git "$repo_dir"
        cd "$repo_dir"
    else
        cd "$repo_dir"
        git fetch origin
    fi

    # Create and checkout branch
    if git show-ref --quiet "refs/heads/$branch_name"; then
        echo "✅ Branch exists locally, checking it out..."
        git checkout "$branch_name"
        git pull origin "$branch_name"
    else
        echo "🔄 Creating new branch..."
        git checkout main
        git pull origin main
        git checkout -b "$branch_name"
        git push -u origin "$branch_name"
    fi

    echo "🎉 Branch setup complete!"
    echo "📁 Location: $repo_dir"
    echo "🌿 Current branch: $(git branch --show-current)"
}

# Usage example:
# setup_contributor_branch "chad" 435 "contracts-agent"
