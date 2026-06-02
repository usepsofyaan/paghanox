import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { GeocodeResult, GeolocationError, getCachedLocation, reverseGeocode, saveCachedLocation } from "../../../lib/services/geolocationService";

interface UseUserLocationReturn {
  location: GeocodeResult | null;
  loading: boolean;
  error: GeolocationError | null;
  refetch: () => Promise<void>;
  isLocationPermissionGranted: boolean;
}

export function useUserLocation(): UseUserLocationReturn {
  const [location, setLocation] = useState<GeocodeResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<GeolocationError | null>(null);
  const [isLocationPermissionGranted, setIsLocationPermissionGranted] = useState(false);

  /**
   * Request location permission
   */
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === "granted";
    } catch (err) {
      console.error("[useUserLocation] Permission request error:", err);
      return false;
    }
  };

  /**
   * Get user's current location and geocode it
   */
  const fetchUserLocation = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check cache first
      const cachedLocation = await getCachedLocation();
      if (cachedLocation) {
        console.log("[useUserLocation] Using cached location");
        setLocation(cachedLocation);
        setLoading(false);
        return;
      }

      // Request permission if not granted
      const hasPermission = await requestLocationPermission();
      setIsLocationPermissionGranted(hasPermission);

      if (!hasPermission) {
        const permissionError: GeolocationError = {
          code: "PERMISSION_DENIED",
          message: "Izin lokasi ditolak. Silakan aktifkan akses lokasi di pengaturan aplikasi.",
        };
        setError(permissionError);
        setLoading(false);
        return;
      }

      // Get current location
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      if (!currentLocation) {
        throw new Error("Unable to get current location");
      }

      const { latitude, longitude } = currentLocation.coords;

      // Reverse geocode to get address
      const geocodeResult = await reverseGeocode(latitude, longitude);

      // Save to cache
      await saveCachedLocation(geocodeResult);

      setLocation(geocodeResult);
      setError(null);
    } catch (err: any) {
      console.error("[useUserLocation] Error fetching location:", err);

      let errorObj: GeolocationError;

      if (err.code === "PERMISSION_DENIED") {
        errorObj = {
          code: "PERMISSION_DENIED",
          message: "Izin lokasi ditolak",
        };
      } else if (err.message?.includes("OpenCage API")) {
        errorObj = {
          code: "API_ERROR",
          message: "Gagal terhubung ke layanan geocoding. Periksa API key Anda.",
        };
      } else if (err.message?.includes("not configured")) {
        errorObj = {
          code: "CONFIG_ERROR",
          message: "API OpenCage belum dikonfigurasi dengan baik.",
        };
      } else {
        errorObj = {
          code: "UNKNOWN_ERROR",
          message: err.message || "Gagal mendapatkan lokasi Anda",
        };
      }

      setError(errorObj);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Initial fetch on mount
   */
  useEffect(() => {
    fetchUserLocation();
  }, []);

  return {
    location,
    loading,
    error,
    refetch: fetchUserLocation,
    isLocationPermissionGranted,
  };
}
