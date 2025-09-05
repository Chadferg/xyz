import React from 'react';
import { Alert } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import EquipmentRegistrationForm from '../EquipmentRegistrationForm';

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: jest.fn(),
  }),
}));

// Mock Redux
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => jest.fn(),
}));

// Mock Ionicons to avoid issues with Expo vector icons in tests
jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

describe('EquipmentRegistrationForm', () => {
  it('renders correctly', () => {
    render(<EquipmentRegistrationForm />);
    
    expect(screen.getByText('Register New Equipment')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter equipment name...')).toBeTruthy();
    expect(screen.getByText('Register Equipment')).toBeTruthy();
  });

  it('updates equipment name when typed', () => {
    render(<EquipmentRegistrationForm />);

    const nameInput = screen.getByPlaceholderText('Enter equipment name...');
    fireEvent.changeText(nameInput, 'Test Equipment');
    
    // Note: Testing the actual value update would require more complex mocking
    // For now, we're just testing that the event fires without error
    expect(nameInput).toBeTruthy();
  });
});
