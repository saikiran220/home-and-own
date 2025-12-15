import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/onboarding/SplashScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import RoleSelection from '../screens/authentication/RoleSelection';
import LoginScreen from '../screens/authentication/LoginScreen';
import SignupScreen from '../screens/authentication/SignupScreen';
import SuccessScreen from '../screens/authentication/SuccessScreen';
import BuyerHomeScreen from '../screens/mainScreens/buyerScreens/BuyerHomeScreen';
import PropertyListingScreen from '../screens/mainScreens/buyerScreens/PropertyListingScreen';
import PropertyDetailScreen from '../screens/mainScreens/buyerScreens/PropertyDetailScreen';
import PropertyDetailsFullScreen from '../screens/mainScreens/buyerScreens/PropertyDetailsFullScreen';
import AmenitiesFullScreen from '../screens/mainScreens/buyerScreens/AmenitiesFullScreen';
import PhotosVideosScreen from '../screens/mainScreens/buyerScreens/PhotosVideosScreen';
import ScheduleVisitScreen from '../screens/mainScreens/buyerScreens/ScheduleVisitScreen';
import ScheduleSummaryScreen from '../screens/mainScreens/buyerScreens/ScheduleSummaryScreen';
import VisitRequestSentScreen from '../screens/mainScreens/buyerScreens/VisitRequestSentScreen';
import RequestsScreen from '../screens/mainScreens/buyerScreens/RequestsScreen';
import RequestDetailScreen from '../screens/mainScreens/buyerScreens/RequestDetailScreen';
import BuyerProfileScreen from '../screens/mainScreens/buyerScreens/BuyerProfileScreen';
import MyVisitsScreen from '../screens/mainScreens/buyerScreens/MyVisitsScreen';
import MyBookingsScreen from '../screens/mainScreens/buyerScreens/MyBookingsScreen';
import MyEnquiriesScreen from '../screens/mainScreens/buyerScreens/MyEnquiriesScreen';
import SavedPropertiesScreen from '../screens/mainScreens/buyerScreens/SavedPropertiesScreen';
import FavoritesScreen from '../screens/mainScreens/buyerScreens/FavoritesScreen';
import JoinAsAgentScreen from '../screens/mainScreens/buyerScreens/JoinAsAgentScreen';
import PreferencesScreen from '../screens/mainScreens/buyerScreens/PreferencesScreen';
import SearchHistoryScreen from '../screens/mainScreens/buyerScreens/SearchHistoryScreen';
import EditProfileScreen from '../screens/mainScreens/buyerScreens/EditProfileScreen';
import MyDocumentsScreen from '../screens/mainScreens/buyerScreens/MyDocumentsScreen';
import ChangePasswordScreen from '../screens/mainScreens/buyerScreens/ChangePasswordScreen';
import PrivacyPolicyScreen from '../screens/mainScreens/buyerScreens/PrivacyPolicyScreen';
import TermsConditionsScreen from '../screens/mainScreens/buyerScreens/TermsConditionsScreen';
import HelpSupportScreen from '../screens/mainScreens/buyerScreens/HelpSupportScreen';
import PropertyUploadScreen from '../screens/mainScreens/sellerScreens/PropertyUploadScreen';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Welcome: undefined;
  RoleSelection: undefined;
  EmailVerification: { user_type: string };
  Login: { user_type?: 'buyer' | 'seller' | 'agent' };
  Signup: { user_type?: 'buyer' | 'seller' | 'agent' };
  Success: { role?: 'buyer' | 'seller' | 'agent'; action?: 'login' | 'signup' };
  BuyerHome: undefined;
  PropertyUpload: undefined;
  AgentHome: undefined;
  PropertyListing: { listingType?: 'SALE' | 'RENT' };
  PropertyDetail: { propertyId: string };
  PropertyDetailsFull: { propertyId: string };
  AmenitiesFull: { propertyId: string };
  PhotosVideos: { propertyId: string };
  ScheduleVisit: { propertyId: string };
  ScheduleSummary: { propertyId: string; visitDate: string; visitTime: string; note?: string };
  VisitRequestSent: undefined;
  RequestScreen: undefined;
  RequestDetail: { requestId: string };
  BuyerProfile: undefined;
  MyVisits: undefined;
  MyBookings: undefined;
  MyEnquiries: undefined;
  SavedProperties: undefined;
  Favorites: undefined;
  JoinAsAgent: undefined;
  Preferences: undefined;
  SearchHistory: undefined;
  EditProfile: undefined;
  MyDocuments: undefined;
  ChangePassword: undefined;
  PrivacyPolicy: undefined;
  TermsConditions: undefined;
  HelpSupport: undefined;
  PropertyUpload: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="RoleSelection" component={RoleSelection} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Success" component={SuccessScreen} />
        <Stack.Screen name="BuyerHome" component={BuyerHomeScreen} />
        <Stack.Screen name="PropertyListing" component={PropertyListingScreen} />
        <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
        <Stack.Screen name="PropertyDetailsFull" component={PropertyDetailsFullScreen} />
        <Stack.Screen name="AmenitiesFull" component={AmenitiesFullScreen} />
        <Stack.Screen name="PhotosVideos" component={PhotosVideosScreen} />
        <Stack.Screen name="ScheduleVisit" component={ScheduleVisitScreen} />
        <Stack.Screen name="ScheduleSummary" component={ScheduleSummaryScreen} />
        <Stack.Screen name="VisitRequestSent" component={VisitRequestSentScreen} />
        <Stack.Screen name="RequestScreen" component={RequestsScreen} />
        <Stack.Screen name="RequestDetail" component={RequestDetailScreen} />
        <Stack.Screen name="BuyerProfile" component={BuyerProfileScreen} />
        <Stack.Screen name="MyVisits" component={MyVisitsScreen} />
        <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
        <Stack.Screen name="MyEnquiries" component={MyEnquiriesScreen} />
        <Stack.Screen name="SavedProperties" component={SavedPropertiesScreen} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
        <Stack.Screen name="JoinAsAgent" component={JoinAsAgentScreen} />
        <Stack.Screen name="Preferences" component={PreferencesScreen} />
        <Stack.Screen name="SearchHistory" component={SearchHistoryScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="MyDocuments" component={MyDocumentsScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
        <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
        <Stack.Screen name="PropertyUpload" component={PropertyUploadScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

