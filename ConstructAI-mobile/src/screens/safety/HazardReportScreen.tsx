import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';

const HazardReportScreen: React.FC = () => {
  const navigation = useNavigation();

  const [formData, setFormData] = useState({
    hazardType: '',
    description: '',
    riskLevel: 'medium' as 'low' | 'medium' | 'high',
    mitigationPlan: '',
    locationDescription: '',
  });

  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
  } | null>(null);

  const [photos, setPhotos] = useState<Array<{
    uri: string;
    timestamp: string;
    location?: any;
  }>>([]);
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to get current location');
        return;
      }

      const locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newLocation = {
        latitude: locationResult.coords.latitude,
        longitude: locationResult.coords.longitude,
        accuracy: locationResult.coords.accuracy,
      };

      setLocation(newLocation);
      Alert.alert('Success', 'Location captured successfully');
    } catch (error) {
      Alert.alert('Error', 'Unable to get current location');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        aspect: [4, 3],
        quality: 0.8,
        exif: true,
      });

      if (!result.canceled && result.assets[0]) {
        const photo = {
          uri: result.assets[0].uri,
          timestamp: new Date().toISOString(),
          location: location || undefined,
        };

        setPhotos(prev => [...prev, photo]);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to take photo');
    }
  };

  const submitHazard = async () => {
    if (!formData.hazardType || !formData.description) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Here you would integrate with your backend API or local storage
      console.log('Hazard data:', { ...formData, location, photos });

      Alert.alert(
        'Success',
        'Hazard reported successfully',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit hazard report');
    } finally {
      setLoading(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Report Hazard</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.formContainer}>
          {/* Hazard Type */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Hazard Type <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.hazardType}
                onValueChange={(value) => setFormData(prev => ({ ...prev, hazardType: value }))}
                style={styles.picker}
              >
                <Picker.Item label="Select hazard type" value="" />
                <Picker.Item label="Slip/Trip Hazard" value="slip_trip" />
                <Picker.Item label="Chemical Spill" value="chemical_spill" />
                <Picker.Item label="Equipment Issue" value="equipment_issue" />
                <Picker.Item label="Electrical Hazard" value="electrical" />
                <Picker.Item label="Fire Safety" value="fire_safety" />
                <Picker.Item label="Confined Space" value="confined_space" />
                <Picker.Item label="Working at Heights" value="working_heights" />
                <Picker.Item label="Moving Machinery" value="moving_machinery" />
                <Picker.Item label="Noise Hazard" value="noise" />
                <Picker.Item label="Other" value="other" />
              </Picker>
            </View>
          </View>

          {/* Description */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Description <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="Describe the hazard in detail..."
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Risk Level */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Risk Level</Text>
            <View style={styles.riskContainer}>
              {[
                { key: 'low', label: 'Low', color: '#28a745', icon: '🟢' },
                { key: 'medium', label: 'Medium', color: '#ffc107', icon: '🟡' },
                { key: 'high', label: 'High', color: '#dc3545', icon: '🔴' },
              ].map(({ key, label, color, icon }) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.riskButton,
                    formData.riskLevel === key && { backgroundColor: color },
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, riskLevel: key as any }))}
                >
                  <Text style={styles.riskIcon}>{icon}</Text>
                  <Text style={[
                    styles.riskText,
                    formData.riskLevel === key && styles.riskTextActive,
                  ]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Location Description */}
          <View style={styles.formGroup}>
            <View style={styles.locationHeader}>
              <Text style={styles.label}>Location Description</Text>
              <TouchableOpacity style={styles.locationButton} onPress={getCurrentLocation}>
                <Ionicons name="location" size={20} color="#007AFF" />
                <Text style={styles.locationButtonText}>
                  {location ? 'GPS Set' : 'Get GPS'}
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.textInput}
              placeholder="Describe where the hazard is located..."
              value={formData.locationDescription}
              onChangeText={(text) => setFormData(prev => ({ ...prev, locationDescription: text }))}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
            />
            {location && (
              <Text style={styles.locationText}>
                📍 Lat: {location.latitude.toFixed(6)}, Lng: {location.longitude.toFixed(6)}
                {location.accuracy && `\nAccuracy: ±${Math.round(location.accuracy)}m`}
              </Text>
            )}
          </View>

          {/* Mitigation Plan */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Mitigation Plan</Text>
            <TextInput
              style={styles.textArea}
              placeholder="What steps should be taken to address this hazard?"
              value={formData.mitigationPlan}
              onChangeText={(text) => setFormData(prev => ({ ...prev, mitigationPlan: text }))}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Photos */}
          <View style={styles.formGroup}>
            <View style={styles.photoHeader}>
              <Text style={styles.label}>Evidence Photos ({photos.length})</Text>
              <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
                <Ionicons name="camera" size={20} color="#007AFF" />
                <Text style={styles.photoButtonText}>Take Photo</Text>
              </TouchableOpacity>
            </View>

            {photos.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosContainer}>
                {photos.map((photo, index) => (
                  <View key={index} style={styles.photoWrapper}>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removePhoto(index)}
                    >
                      <Ionicons name="close-circle" size={24} color="#dc3545" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.photo}>
                      <Ionicons name="image" size={40} color="#666" />
                    </TouchableOpacity>
                    <Text style={styles.photoTimestamp}>
                      {new Date(photo.timestamp).toLocaleTimeString()}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Submit Information */}
          <View style={styles.infoContainer}>
            <View style={styles.infoItem}>
              <Ionicons name="time" size={20} color="#007AFF" />
              <Text style={styles.infoText}>Assigned to: Safety Officer</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="flag" size={20} color="#007AFF" />
              <Text style={styles.infoText}>Priority: {formData.riskLevel.toUpperCase()}</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="notifications" size={20} color="#007AFF" />
              <Text style={styles.infoText}>Notifications enabled</Text>
            </View>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={submitHazard}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Submitting...' : 'Report Hazard'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingTop: 16,
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#dc3545',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  picker: {
    height: 50,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    textAlignVertical: 'top',
    minHeight: 80,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    textAlignVertical: 'top',
    marginTop: 8,
    minHeight: 50,
  },
  riskContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  riskButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
  },
  riskIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  riskText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  riskTextActive: {
    color: '#fff',
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#e3f2fd',
  },
  locationButtonText: {
    fontSize: 14,
    color: '#007AFF',
    marginLeft: 4,
    fontWeight: '600',
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginTop: 8,
  },
  photoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#e3f2fd',
  },
  photoButtonText: {
    fontSize: 14,
    color: '#007AFF',
    marginLeft: 4,
    fontWeight: '600',
  },
  photosContainer: {
    marginTop: 8,
  },
  photoWrapper: {
    marginRight: 12,
    alignItems: 'center',
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
    zIndex: 1,
  },
  photoTimestamp: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  infoContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#dc3545',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default HazardReportScreen;
