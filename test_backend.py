#!/usr/bin/env python3
"""
Simple test script to verify SafeGuardians backend API endpoints
"""

import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_backend():
    print("🧪 Testing SafeGuardians Backend API")
    print("=" * 50)
    
    # Test 1: Check if server is running
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        print(f"✅ Health check: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Health check failed: {e}")
        return False
    
    # Test 2: Test user registration
    print("\n📝 Testing User Registration...")
    register_data = {
        "email": "test@example.com",
        "password": "TestPassword123!"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=register_data)
        if response.status_code == 201:
            print("✅ User registration successful")
            user_data = response.json()
            print(f"   User ID: {user_data.get('user_id')}")
        else:
            print(f"❌ User registration failed: {response.status_code}")
            print(f"   Response: {response.text}")
    except Exception as e:
        print(f"❌ Registration test error: {e}")
    
    # Test 3: Test user login
    print("\n🔐 Testing User Login...")
    login_data = {
        "email": "test@example.com",
        "password": "TestPassword123!"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if response.status_code == 200:
            print("✅ User login successful")
            login_response = response.json()
            token = login_response.get('access_token')
            print(f"   Token received: {'Yes' if token else 'No'}")
            
            # Test 4: Test protected endpoint
            if token:
                print("\n🛡️ Testing Protected Endpoint...")
                headers = {"Authorization": f"Bearer {token}"}
                
                # Test reports endpoint
                response = requests.get(f"{BASE_URL}/reports", headers=headers)
                if response.status_code == 200:
                    print("✅ Reports endpoint accessible")
                    reports_data = response.json()
                    print(f"   Reports count: {reports_data.get('total', 0)}")
                else:
                    print(f"❌ Reports endpoint failed: {response.status_code}")
                    print(f"   Response: {response.text}")
                
                # Test 5: Test report creation
                print("\n📋 Testing Report Creation...")
                report_data = {
                    "guest_name": "Test Guest",
                    "incident_date": "2024-08-29",
                    "incident_location": "Test Hotel",
                    "incident_type": "other",
                    "incident_description": "Test incident for API testing",
                    "risk_level": "low"
                }
                
                response = requests.post(f"{BASE_URL}/reports", json=report_data, headers=headers)
                if response.status_code == 201:
                    print("✅ Report creation successful")
                    report_response = response.json()
                    print(f"   Report ID: {report_response.get('report_id')}")
                else:
                    print(f"❌ Report creation failed: {response.status_code}")
                    print(f"   Response: {response.text}")
            
        else:
            print(f"❌ User login failed: {response.status_code}")
            print(f"   Response: {response.text}")
    except Exception as e:
        print(f"❌ Login test error: {e}")
    
    print("\n" + "=" * 50)
    print("🎯 Backend Testing Complete!")
    return True

if __name__ == "__main__":
    test_backend()
