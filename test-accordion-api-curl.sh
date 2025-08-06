#!/bin/bash

echo "🔄 Accordion API Test Script (CURL Version)"
echo "============================================"

# Function to test different ports
test_port() {
    local port=$1
    echo ""
    echo "📡 Testing port $port..."
    
    # Test if port is listening
    if lsof -i :$port > /dev/null 2>&1; then
        echo "✅ Port $port is active"
        
        # Test the API endpoint
        echo "🔍 Testing /api/accordion-sections on port $port..."
        
        response=$(curl -s -w "HTTPSTATUS:%{http_code}" "http://localhost:$port/api/accordion-sections" 2>/dev/null)
        
        if [ $? -eq 0 ]; then
            # Extract HTTP status and body
            http_status=$(echo "$response" | grep -o "HTTPSTATUS:[0-9]*" | cut -d: -f2)
            body=$(echo "$response" | sed 's/HTTPSTATUS:[0-9]*$//')
            
            echo "📊 HTTP Status: $http_status"
            
            if [ "$http_status" = "200" ]; then
                # Count sections in response
                section_count=$(echo "$body" | grep -o '"sections":\[' | wc -l)
                if [ $section_count -gt 0 ]; then
                    # Try to count actual sections (rough estimate)
                    sections=$(echo "$body" | grep -o '"id":' | wc -l)
                    echo "✅ API SUCCESS: Found approximately $sections sections"
                    
                    if [ $sections -eq 53 ]; then
                        echo "🎉 PERFECT: Exactly 53 sections found!"
                    elif [ $sections -gt 50 ]; then
                        echo "✅ GOOD: Close to expected 53 sections"
                    elif [ $sections -eq 4 ]; then
                        echo "⚠️ WARNING: Only 4 sections (fallback data)"
                    else
                        echo "⚠️ UNEXPECTED: $sections sections (expected 53)"
                    fi
                    
                    # Show first few characters of response
                    echo "📋 Response preview:"
                    echo "$body" | head -c 200
                    echo "..."
                else
                    echo "❌ ERROR: No sections found in response"
                    echo "📋 Response: $body"
                fi
            else
                echo "❌ ERROR: HTTP $http_status"
                echo "📋 Response: $body"
            fi
        else
            echo "❌ ERROR: Failed to connect to port $port"
        fi
    else
        echo "❌ Port $port is not active"
    fi
}

# Test common ports
echo "🔍 Testing common development ports..."
test_port 3060
test_port 3000
test_port 3001
test_port 5000
test_port 8000

echo ""
echo "📋 Summary:"
echo "- If you see '53 sections found', the API is working correctly"
echo "- If you see '4 sections found', it's returning fallback data"
echo "- If no ports are active, start your server first"
echo ""
echo "🚀 Next steps if API is working:"
echo "1. Hard refresh browser (Ctrl+F5 or Cmd+Shift+R)"
echo "2. Look for '[ACCORDION_API] 🚀 CACHE BUSTER' in browser console"
echo "3. Check that accordion shows 53 sections instead of 4"
