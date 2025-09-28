# PowerShell script to create test delivery orders and agents
$baseUrl = "http://localhost:5002"

Write-Host "🚀 Creating test data for Map and Live tracking pages..." -ForegroundColor Green

# Test Delivery Agents
$agents = @(
    @{
        agentId = "AG001"
        name = "John Delivery"
        email = "john@delivery.com"
        phone = "+94 77 111 2233"
        vehicleType = "Motorcycle"
        licenseNumber = "DL123456"
        currentLocation = @{ lat = 6.9271; lng = 79.8612 }
        status = "Active"
    },
    @{
        agentId = "AG002"
        name = "Mary Courier"
        email = "mary@delivery.com"
        phone = "+94 71 444 5566"
        vehicleType = "Van"
        licenseNumber = "DL789012"
        currentLocation = @{ lat = 7.2085; lng = 79.8358 }
        status = "Active"
    },
    @{
        agentId = "AG003"
        name = "David Express"
        email = "david@delivery.com"
        phone = "+94 76 777 8899"
        vehicleType = "Motorcycle"
        licenseNumber = "DL345678"
        currentLocation = @{ lat = 7.2936; lng = 80.6413 }
        status = "Active"
    }
)

# Test Delivery Orders
$orders = @(
    @{
        customerName = "Nimal Perera"
        customerAddress = "No. 123, Galle Road, Colombo 03"
        customerPhone = "+94 77 123 4567"
        orderItems = @(
            @{ name = "Fresh Carrots"; quantity = 2; price = 250 },
            @{ name = "Organic Tomatoes"; quantity = 3; price = 150 }
        )
        totalAmount = 950
        status = "Pending"
        deliveryLocation = @{
            lat = 6.9147
            lng = 79.8726
            address = "No. 123, Galle Road, Colombo 03"
        }
    },
    @{
        customerName = "Kamala Silva"
        customerAddress = "No. 45, Kandy Road, Kadawatha"
        customerPhone = "+94 71 987 6543"
        orderItems = @(
            @{ name = "Red Onions"; quantity = 5; price = 100 },
            @{ name = "Green Beans"; quantity = 2; price = 300 }
        )
        totalAmount = 800
        status = "Assigned"
        assignedAgentId = "AG001"
        deliveryLocation = @{
            lat = 7.0072
            lng = 79.9467
            address = "No. 45, Kandy Road, Kadawatha"
        }
    },
    @{
        customerName = "Sunil Fernando"
        customerAddress = "No. 78, Main Street, Negombo"
        customerPhone = "+94 31 567 8901"
        orderItems = @(
            @{ name = "Fresh Fish"; quantity = 1; price = 800 },
            @{ name = "Coconut"; quantity = 4; price = 200 }
        )
        totalAmount = 1200
        status = "Out for Delivery"
        assignedAgentId = "AG002"
        deliveryLocation = @{
            lat = 7.2085
            lng = 79.8358
            address = "No. 78, Main Street, Negombo"
        }
    },
    @{
        customerName = "Priya Wickramasinghe"
        customerAddress = "No. 156, Temple Road, Kandy"
        customerPhone = "+94 81 234 5678"
        orderItems = @(
            @{ name = "Ceylon Tea"; quantity = 2; price = 400 },
            @{ name = "Honey"; quantity = 1; price = 600 }
        )
        totalAmount = 1400
        status = "Assigned"
        assignedAgentId = "AG003"
        deliveryLocation = @{
            lat = 7.2936
            lng = 80.6413
            address = "No. 156, Temple Road, Kandy"
        }
    },
    @{
        customerName = "Ravi Gunasekara"
        customerAddress = "No. 89, Beach Road, Galle"
        customerPhone = "+94 91 345 6789"
        orderItems = @(
            @{ name = "Fresh Prawns"; quantity = 2; price = 1500 },
            @{ name = "Crab"; quantity = 1; price = 2000 }
        )
        totalAmount = 5000
        status = "Pending"
        deliveryLocation = @{
            lat = 6.0328
            lng = 80.2167
            address = "No. 89, Beach Road, Galle"
        }
    }
)

Write-Host "`n🧑‍💼 Creating test delivery agents..." -ForegroundColor Yellow

foreach ($agent in $agents) {
    try {
        $json = $agent | ConvertTo-Json -Depth 10
        $response = Invoke-RestMethod -Uri "$baseUrl/api/delivery-agents" -Method POST -Body $json -ContentType "application/json"
        Write-Host "✅ Created agent: $($agent.agentId) - $($agent.name)" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error creating agent $($agent.name): $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n📦 Creating test delivery orders..." -ForegroundColor Yellow

foreach ($order in $orders) {
    try {
        $json = $order | ConvertTo-Json -Depth 10
        $response = Invoke-RestMethod -Uri "$baseUrl/api/delivery-orders" -Method POST -Body $json -ContentType "application/json"
        Write-Host "✅ Created order for: $($order.customerName) (Status: $($order.status))" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error creating order for $($order.customerName): $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n🎉 Test data creation completed!" -ForegroundColor Green
Write-Host "`nYou can now:" -ForegroundColor Cyan
Write-Host "1. Go to http://localhost:5173/delivery/orders to see all orders" -ForegroundColor White
Write-Host "2. Click '📍 Map' to view order location on map" -ForegroundColor White
Write-Host "3. Click '🔴 Live Track' for assigned/out for delivery orders" -ForegroundColor White
Write-Host "4. Test the full delivery workflow from map view to live tracking" -ForegroundColor White
Write-Host "Note: Make sure both frontend (port 5173) and backend (port 5002) are running!" -ForegroundColor Yellow