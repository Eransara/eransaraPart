import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';

// Fix Leaflet marker icon issue
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function MapPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [coordinates, setCoordinates] = useState([6.9271, 79.8612]); // default: Colombo
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  // Function to geocode address to coordinates
  const geocodeAddress = async (address) => {
    try {
      console.log('Geocoding address:', address);
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`);
      const data = await response.json();
      
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        console.log('Geocoded coordinates:', { lat, lng });
        return [lat, lng];
      } else {
        console.log('No geocoding results, using default coordinates');
        return null;
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const fetchOrder = async () => {
    try {
      console.log('Fetching order with ID:', orderId);
      const response = await axios.get(`/api/delivery-orders/${orderId}`);
      console.log('✅ Fetched order data successfully:', response.data);
      
      let orderData;
      // Handle different response formats
      if (response.data.success && response.data.data) {
        orderData = response.data.data;
      } else if (response.data.data) {
        orderData = response.data.data;
      } else {
        orderData = response.data;
      }
      
      // Ensure we have the real order data
      if (orderData && orderData._id && orderData.customerName && orderData.customerAddress) {
        console.log('✅ Real order data found:', {
          id: orderData._id,
          customer: orderData.customerName,
          address: orderData.customerAddress,
          phone: orderData.customerPhone,
          status: orderData.status
        });
        
        setOrder(orderData);
        
        // Get the delivery address
        const deliveryAddr = orderData.customerAddress || orderData.deliveryAddress || orderData.address;
        console.log('📍 Using delivery address:', deliveryAddr);
        
        // If order has coordinates, use them; otherwise geocode the address
        if (orderData.deliveryLocation?.lat && orderData.deliveryLocation?.lng) {
          console.log('📍 Using stored coordinates');
          setCoordinates([orderData.deliveryLocation.lat, orderData.deliveryLocation.lng]);
        } else if (deliveryAddr) {
          console.log('🌍 Geocoding address:', deliveryAddr);
          const geocodedCoords = await geocodeAddress(deliveryAddr);
          if (geocodedCoords) {
            console.log('✅ Geocoded to coordinates:', geocodedCoords);
            setCoordinates(geocodedCoords);
          }
        }
      } else {
        throw new Error('Invalid order data received');
      }
      
    } catch (error) {
      console.error('❌ Error fetching delivery order:', error);
      console.error('❌ Error details:', error.response?.data || error.message);
      
      // Try to get order from the list of all delivery orders
      try {
        console.log('🔄 Trying to fetch from all delivery orders...');
        const allOrdersResponse = await axios.get(`/api/delivery-orders`);
        console.log('📝 All orders response:', allOrdersResponse.data);
        
        // Find the specific order
        const orders = allOrdersResponse.data.data || allOrdersResponse.data || [];
        const foundOrder = orders.find(order => 
          order._id === orderId || 
          order.orderId === orderId ||
          order.id === orderId
        );
        
        if (foundOrder && foundOrder.customerName && foundOrder.customerAddress) {
          console.log('✅ Found real order in list:', {
            id: foundOrder._id,
            customer: foundOrder.customerName,
            address: foundOrder.customerAddress,
            phone: foundOrder.customerPhone
          });
          
          setOrder(foundOrder);
          
          const deliveryAddr = foundOrder.customerAddress || foundOrder.deliveryAddress || foundOrder.address;
          if (deliveryAddr) {
            console.log('🌍 Geocoding found order address:', deliveryAddr);
            const geocodedCoords = await geocodeAddress(deliveryAddr);
            if (geocodedCoords) {
              console.log('✅ Geocoded coordinates:', geocodedCoords);
              setCoordinates(geocodedCoords);
            }
          }
        } else {
          throw new Error('Order not found in delivery orders list');
        }
        
      } catch (fallbackError) {
        console.error('❌ Fallback also failed:', fallbackError);
        
        // Last resort: Try regular orders endpoint
        try {
          console.log('🔄 Final fallback: trying regular orders...');
          const regularOrdersResponse = await axios.get(`/api/orders`);
          const regularOrders = regularOrdersResponse.data.list || regularOrdersResponse.data.data || [];
          const foundRegularOrder = regularOrders.find(order => 
            order._id === orderId || 
            order.orderId === orderId ||
            order.id === orderId
          );
          
          if (foundRegularOrder) {
            console.log('✅ Found in regular orders:', foundRegularOrder);
            setOrder(foundRegularOrder);
            
            const deliveryAddr = foundRegularOrder.address || foundRegularOrder.customerAddress || foundRegularOrder.customerName;
            if (deliveryAddr) {
              const geocodedCoords = await geocodeAddress(deliveryAddr);
              if (geocodedCoords) {
                setCoordinates(geocodedCoords);
              }
            }
          } else {
            throw new Error('Order not found anywhere');
          }
        } catch (finalError) {
          console.error('❌ All attempts failed, using minimal sample data');
          // Create sample with the orderId but make it clear it's sample data
          const sampleOrder = {
            _id: orderId,
            customerName: 'Order Not Found',
            customerAddress: 'Unable to load address',
            status: 'Unknown',
            items: ['Data unavailable'],
            totalAmount: 0
          };
          setOrder(sampleOrder);
          // Set default Colombo coordinates
          setCoordinates([6.9271, 79.8612]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartDelivery = async () => {
    if (order) {
      try {
        // Update order status to "Out for Delivery"
        await axios.put(`/api/delivery-orders/${order._id}`, {
          status: 'Out for Delivery'
        });
        navigate(`/delivery/live/${order._id}`);
      } catch (error) {
        console.error('Error updating order status:', error);
        // Navigate anyway for demo purposes
        navigate(`/delivery/live/${order._id}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Order not found</h2>
          <button 
            onClick={() => navigate('/delivery')} 
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => navigate('/delivery')}
                className="flex items-center text-gray-600 hover:text-gray-800 mb-2"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Orders
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Delivery Map</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Order Info Card */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Order ID</p>
              <p className="font-semibold text-gray-800">{order._id}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Customer</p>
              <p className="font-semibold text-gray-800">{order.customerName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                order.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-800' :
                order.status === 'Assigned' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {order.status}
              </span>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">Delivery Address</p>
            <p className="font-semibold text-gray-800">{order.customerAddress || order.deliveryAddress || order.address || 'Address not available'}</p>
          </div>
        </div>

        {/* Map Container */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="h-96 md:h-[500px]">
            {coordinates && (
              <MapContainer 
                center={coordinates} 
                zoom={13} 
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                <Marker position={coordinates} icon={defaultIcon}>
                  <Popup>
                    <div className="text-center">
                      <strong className="block text-green-700">{order.customerName}</strong>
                      <p className="text-sm text-gray-600 mt-1">{order.customerAddress || order.deliveryAddress}</p>
                      <p className="text-sm font-medium text-gray-800 mt-2">Order: {order._id}</p>
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button 
            onClick={handleStartDelivery}
            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Start Live Tracking
          </button>
          <button 
            onClick={() => navigate('/delivery')}
            className="bg-gray-500 text-white px-8 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
          >
            Back to Orders
          </button>
        </div>
      </div>
    </div>
  );
}

export default MapPage;