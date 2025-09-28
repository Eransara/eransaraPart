# PowerShell script to create test delivery orders and agents
$baseUrl = "http://localhost:5002"

Write-Host "Creating test data for Map and Live tracking pages..." -ForegroundColor Green

# Test Delivery Agents
Write-Host "Creating test delivery agents..." -ForegroundColor Yellow

$agentData1 = @{
    agentId = "AG001"
    name = "John Delivery"
    email = "john@delivery.com"
    phone = "+94 77 111 2233"
    vehicleType = "Motorcycle"
    licenseNumber = "DL123456"
    currentLocation = @{ lat = 6.9271; lng = 79.8612 }
    status = "Active"
} | ConvertTo-Json -Depth 10

try {
    Invoke-RestMethod -Uri "$baseUrl/api/delivery-agents" -Method POST -Body $agentData1 -ContentType "application/json"
    Write-Host "Created agent: AG001 - John Delivery" -ForegroundColor Green
}
catch {
    Write-Host "Error creating agent John Delivery" -ForegroundColor Red
}

$agentData2 = @{
    agentId = "AG002"
    name = "Mary Courier"
    email = "mary@delivery.com"
    phone = "+94 71 444 5566"
    vehicleType = "Van"
    licenseNumber = "DL789012"
    currentLocation = @{ lat = 7.2085; lng = 79.8358 }
    status = "Active"
} | ConvertTo-Json -Depth 10

try {
    Invoke-RestMethod -Uri "$baseUrl/api/delivery-agents" -Method POST -Body $agentData2 -ContentType "application/json"
    Write-Host "Created agent: AG002 - Mary Courier" -ForegroundColor Green
}
catch {
    Write-Host "Error creating agent Mary Courier" -ForegroundColor Red
}

# Test Delivery Orders
Write-Host "Creating test delivery orders..." -ForegroundColor Yellow

$orderData1 = @{
    customerName = "Nimal Perera"
    customerAddress = "Galle Road, Colombo 03, Sri Lanka"
    customerPhone = "+94 77 123 4567"
    orderItems = @(
        @{ name = "Fresh Carrots"; quantity = 2; price = 250 }
    )
    totalAmount = 950
    status = "Pending"
} | ConvertTo-Json -Depth 10

try {
    Invoke-RestMethod -Uri "$baseUrl/api/delivery-orders" -Method POST -Body $orderData1 -ContentType "application/json"
    Write-Host "Created order for: Nimal Perera (Status: Pending)" -ForegroundColor Green
}
catch {
    Write-Host "Error creating order for Nimal Perera" -ForegroundColor Red
}

$orderData2 = @{
    customerName = "Kamala Silva"
    customerAddress = "Kandy Road, Kadawatha, Sri Lanka"
    customerPhone = "+94 71 987 6543"
    orderItems = @(
        @{ name = "Red Onions"; quantity = 5; price = 100 }
    )
    totalAmount = 800
    status = "Assigned"
    assignedAgentId = "AG001"
} | ConvertTo-Json -Depth 10

try {
    Invoke-RestMethod -Uri "$baseUrl/api/delivery-orders" -Method POST -Body $orderData2 -ContentType "application/json"
    Write-Host "Created order for: Kamala Silva (Status: Assigned)" -ForegroundColor Green
}
catch {
    Write-Host "Error creating order for Kamala Silva" -ForegroundColor Red
}

$orderData3 = @{
    customerName = "Sunil Fernando"
    customerAddress = "Main Street, Negombo, Sri Lanka"
    customerPhone = "+94 31 567 8901"
    orderItems = @(
        @{ name = "Fresh Fish"; quantity = 1; price = 800 }
    )
    totalAmount = 1200
    status = "Out for Delivery"
    assignedAgentId = "AG002"
} | ConvertTo-Json -Depth 10

try {
    Invoke-RestMethod -Uri "$baseUrl/api/delivery-orders" -Method POST -Body $orderData3 -ContentType "application/json"
    Write-Host "Created order for: Sunil Fernando (Status: Out for Delivery)" -ForegroundColor Green
}
catch {
    Write-Host "Error creating order for Sunil Fernando" -ForegroundColor Red
}

$orderData4 = @{
    customerName = "Priya Wickramasinghe"
    customerAddress = "Temple Street, Kandy, Sri Lanka"
    customerPhone = "+94 81 234 5678"
    orderItems = @(
        @{ name = "Ceylon Tea"; quantity = 2; price = 400 }
    )
    totalAmount = 1400
    status = "Assigned"
    assignedAgentId = "AG001"
} | ConvertTo-Json -Depth 10

try {
    Invoke-RestMethod -Uri "$baseUrl/api/delivery-orders" -Method POST -Body $orderData4 -ContentType "application/json"
    Write-Host "Created order for: Priya Wickramasinghe in Kandy (Status: Assigned)" -ForegroundColor Green
}
catch {
    Write-Host "Error creating order for Priya Wickramasinghe" -ForegroundColor Red
}

$orderData5 = @{
    customerName = "Ravi Gunasekara"
    customerAddress = "Beach Road, Galle, Sri Lanka"
    customerPhone = "+94 91 345 6789"
    orderItems = @(
        @{ name = "Fresh Prawns"; quantity = 2; price = 1500 }
    )
    totalAmount = 3000
    status = "Out for Delivery"
    assignedAgentId = "AG002"
} | ConvertTo-Json -Depth 10

try {
    Invoke-RestMethod -Uri "$baseUrl/api/delivery-orders" -Method POST -Body $orderData5 -ContentType "application/json"
    Write-Host "Created order for: Ravi Gunasekara in Galle (Status: Out for Delivery)" -ForegroundColor Green
}
catch {
    Write-Host "Error creating order for Ravi Gunasekara" -ForegroundColor Red
}

Write-Host "Test data creation completed!" -ForegroundColor Green
Write-Host "Real Location Geocoding Features:" -ForegroundColor Cyan
Write-Host "- Addresses are now geocoded to actual coordinates" -ForegroundColor White
Write-Host "- Maps show real locations for Colombo, Kadawatha, Negombo, Kandy, Galle" -ForegroundColor White
Write-Host "- Live tracking shows realistic routes to destinations" -ForegroundColor White
Write-Host "" -ForegroundColor White
Write-Host "You can now:" -ForegroundColor Cyan
Write-Host "1. Go to http://localhost:5173/delivery/orders to see all orders" -ForegroundColor White
Write-Host "2. Click Map to view REAL order locations on map" -ForegroundColor White
Write-Host "3. Click Live Track to see routes to actual destinations" -ForegroundColor White
Write-Host "4. Test with different Sri Lankan addresses" -ForegroundColor White